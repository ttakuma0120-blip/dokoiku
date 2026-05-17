import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const DAY_JA = ['日曜', '月曜', '火曜', '水曜', '木曜', '金曜', '土曜'];
const CAT_JA: Record<string, string> = {
  park: '公園', mall: '商業施設', childrenCenter: '児童館',
  restaurant: 'レストラン', museum: '体験施設',
};
const CROWD_JA: Record<number, string> = {
  1: '空いてる', 2: 'やや空き', 3: '普通', 4: 'やや混雑', 5: '激混み',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  try {
    const { facilities, childAgeMonths, hour, dayOfWeek, userRequest } = await req.json();

    const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY');
    if (!anthropicKey) {
      return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY not set' }), {
        status: 500, headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const ids = (facilities as { id: string }[]).map(f => f.id);

    // 最新混雑・設備・口コミタグを一括取得
    const [{ data: crowdRows }, { data: amRows }, { data: reviewRows }] = await Promise.all([
      supabase.from('crowding_reports').select('facility_id,level,created_at').in('facility_id', ids).order('created_at', { ascending: false }),
      supabase.from('facility_amenities').select('*').in('facility_id', ids),
      supabase.from('parent_reviews').select('facility_id,tags').in('facility_id', ids),
    ]);

    // 最新混雑レベル（施設ごとに1件）
    const crowd: Record<string, number> = {};
    for (const r of (crowdRows ?? [])) {
      if (!crowd[r.facility_id]) crowd[r.facility_id] = r.level;
    }

    // 設備マップ
    const am: Record<string, Record<string, boolean>> = {};
    for (const r of (amRows ?? [])) am[r.facility_id] = r;

    // タグ集計
    const tags: Record<string, Record<string, number>> = {};
    for (const r of (reviewRows ?? [])) {
      if (!tags[r.facility_id]) tags[r.facility_id] = {};
      for (const t of (r.tags ?? [])) tags[r.facility_id][t] = (tags[r.facility_id][t] ?? 0) + 1;
    }

    // 子どもの年齢表現
    const ageStr = childAgeMonths == null ? '不明'
      : childAgeMonths < 12  ? `${childAgeMonths}ヶ月（乳児）`
      : childAgeMonths < 36  ? `${Math.floor(childAgeMonths / 12)}歳${childAgeMonths % 12}ヶ月（幼児）`
      : childAgeMonths < 72  ? `${Math.floor(childAgeMonths / 12)}歳（未就学児）`
      : `${Math.floor(childAgeMonths / 12)}歳（小学生）`;

    // 施設リスト文字列を生成（上位15件）
    const facilityLines = (facilities as any[]).slice(0, 15).map((f, i) => {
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
      return new Response(JSON.stringify({ error: 'parse error', raw }), {
        status: 500, headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    const fMap: Record<string, unknown> = {};
    for (const f of (facilities as any[])) fMap[f.id] = f;

    const enriched = (parsed.recommendations ?? [])
      .map(r => ({
        ...r,
        facility: fMap[r.facility_id] ?? null,
        crowdLevel: crowd[r.facility_id] ?? null,
        amenities: am[r.facility_id] ?? null,
      }))
      .filter(r => r.facility !== null)
      .slice(0, 3);

    return new Response(JSON.stringify({ recommendations: enriched, message: parsed.message ?? '' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }
});
