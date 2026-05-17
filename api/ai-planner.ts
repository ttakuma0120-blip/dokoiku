import type { VercelRequest, VercelResponse } from '@vercel/node';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (!getApps().length) {
  const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
  initializeApp(sa ? { credential: cert(JSON.parse(sa)) } : undefined);
}

const adminDb = getFirestore();

const DAY_JA = ['日曜', '月曜', '火曜', '水曜', '木曜', '金曜', '土曜'];
const CAT_JA: Record<string, string> = {
  park: '公園', mall: '商業施設', childrenCenter: '児童館',
  restaurant: 'レストラン', museum: '体験施設',
};
const CROWD_JA: Record<number, string> = {
  1: '空いてる', 2: 'やや空き', 3: '普通', 4: 'やや混雑', 5: '激混み',
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (!anthropicKey) return res.status(500).json({ error: 'ANTHROPIC_API_KEY not set' });

  const { facilities, childAgeMonths, hour, dayOfWeek, userRequest } = req.body as {
    facilities: { id: string; name: string; category: string; description: string; age_groups: string[]; distance: number | null }[];
    childAgeMonths: number | null;
    hour: number;
    dayOfWeek: number;
    userRequest: string;
  };

  const ids = facilities.map(f => f.id).slice(0, 30);

  const [crowdSnap, amSnap, reviewSnap] = await Promise.all([
    adminDb.collection('crowding_reports').where('facility_id', 'in', ids).orderBy('created_at', 'desc').get(),
    adminDb.collection('facility_amenities').where('facility_id', 'in', ids).get(),
    adminDb.collection('parent_reviews').where('facility_id', 'in', ids).get(),
  ]);

  const crowd: Record<string, number> = {};
  for (const d of crowdSnap.docs) {
    const data = d.data();
    if (!crowd[data.facility_id]) crowd[data.facility_id] = data.level;
  }

  const am: Record<string, Record<string, boolean>> = {};
  for (const d of amSnap.docs) {
    const data = d.data();
    am[data.facility_id] = data as Record<string, boolean>;
  }

  const tags: Record<string, Record<string, number>> = {};
  for (const d of reviewSnap.docs) {
    const data = d.data();
    if (!tags[data.facility_id]) tags[data.facility_id] = {};
    for (const t of (data.tags ?? [])) {
      tags[data.facility_id][t] = (tags[data.facility_id][t] ?? 0) + 1;
    }
  }

  const ageStr = childAgeMonths == null ? '不明'
    : childAgeMonths < 12  ? `${childAgeMonths}ヶ月（乳児）`
    : childAgeMonths < 36  ? `${Math.floor(childAgeMonths / 12)}歳${childAgeMonths % 12}ヶ月（幼児）`
    : childAgeMonths < 72  ? `${Math.floor(childAgeMonths / 12)}歳（未就学児）`
    : `${Math.floor(childAgeMonths / 12)}歳（小学生）`;

  const facilityLines = facilities.slice(0, 15).map((f, i) => {
    const feats: string[] = [];
    if (crowd[f.id]) feats.push(`混雑:${CROWD_JA[crowd[f.id]]}`);
    const a = am[f.id];
    if (a?.nursing_room)    feats.push('授乳室○');
    if (a?.diaper_changing) feats.push('おむつ台○');
    if (a?.stroller_ok)     feats.push('ベビーカー○');
    if (f.distance != null) feats.push(f.distance < 1 ? `${Math.round(f.distance * 1000)}m` : `${f.distance.toFixed(1)}km`);
    const topTag = Object.entries(tags[f.id] ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (topTag === 'kids_loved') feats.push('子ども大喜び(口コミ)');
    if (topTag === 'safe')       feats.push('安全(口コミ)');
    const ageGroups = (f.age_groups ?? []).join(',');
    return `${i + 1}.[${f.id}] ${f.name}（${CAT_JA[f.category] ?? f.category}）${feats.length ? ' | ' + feats.join(' | ') : ''}${ageGroups ? ' | 対象年齢:' + ageGroups : ''}`;
  }).join('\n');

  const userRequestSection = userRequest
    ? `\n【ユーザーからのリクエスト】\n${userRequest}\n※このリクエストを最優先で考慮してください。\n`
    : '';

  const prompt = `あなたは子連れファミリーの外出アドバイザーです。以下の情報から今すぐ行くのに最適な施設を3つ選んでください。

【現在の状況】
時刻: ${hour}時（${DAY_JA[dayOfWeek]}）
子どもの年齢: ${ageStr}
${userRequestSection}
【施設リスト】
${facilityLines}

【選定の優先順位】
${userRequest ? '0. ユーザーのリクエスト内容を最優先で反映する\n' : ''}1. 子どもの年齢（age_groups）に適した施設
2. 混雑が少ない施設
3. 必要な設備（授乳室・おむつ台など）がある施設
4. 距離が近い施設
5. 時間帯・曜日に合った施設

以下のJSON形式のみで返してください（余分なテキスト不要）:
{"recommendations":[{"facility_id":"角括弧内のUUID","reason":"選んだ理由（40字以内）","point":"今日のポイント（20字以内）"}],"message":"全体へのひとこと（35字以内）"}`;

  const aiRes = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': anthropicKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 600,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  const aiData = await aiRes.json();
  const raw = aiData.content?.[0]?.text ?? '';

  let parsed: { recommendations: { facility_id: string; reason: string; point: string }[]; message: string };
  try {
    const match = raw.match(/\{[\s\S]*\}/);
    parsed = JSON.parse(match ? match[0] : raw);
  } catch {
    return res.status(500).json({ error: 'parse error', raw });
  }

  const fMap: Record<string, unknown> = {};
  for (const f of facilities) fMap[f.id] = f;

  const enriched = (parsed.recommendations ?? [])
    .map(r => ({
      ...r,
      facility: fMap[r.facility_id] ?? null,
      crowdLevel: crowd[r.facility_id] ?? null,
      amenities: am[r.facility_id] ?? null,
    }))
    .filter(r => r.facility !== null)
    .slice(0, 3);

  return res.status(200).json({ recommendations: enriched, message: parsed.message ?? '' });
}
