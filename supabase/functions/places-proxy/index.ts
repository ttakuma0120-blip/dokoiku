import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type FacilityCategory = 'park' | 'mall' | 'childrenCenter' | 'restaurant' | 'museum';

const CATEGORY_AGE_GROUPS: Record<FacilityCategory, string[]> = {
  park:           ['baby', 'toddler', 'preschool', 'school'],
  childrenCenter: ['baby', 'toddler', 'preschool'],
  mall:           ['baby', 'toddler', 'preschool', 'school'],
  restaurant:     ['baby', 'toddler', 'preschool', 'school'],
  museum:         ['toddler', 'preschool', 'school'],
};

interface GooglePlace {
  place_id: string;
  name: string;
  vicinity?: string;
  formatted_address?: string;
  types: string[];
  geometry: { location: { lat: number; lng: number } };
  photos?: Array<{ photo_reference: string }>;
}

function guessCategory(types: string[], name = ''): FacilityCategory {
  const t = new Set(types);
  const n = name;

  if (t.has('park') || t.has('natural_feature') || t.has('campground')) return 'park';
  if (/公園|児童遊園|広場|緑地/.test(n) && !t.has('restaurant')) return 'park';
  if (t.has('restaurant') || t.has('cafe') || t.has('bar') || t.has('bakery') || t.has('food')) return 'restaurant';
  if (/レストラン|食堂|カフェ|ダイニング|キッチン|ビュッフェ/.test(n)) return 'restaurant';
  if (t.has('museum') || t.has('art_gallery') || t.has('aquarium') || t.has('zoo')) return 'museum';
  if (/博物館|美術館|水族館|動物園|科学館|プラネタリウム|体験館/.test(n)) return 'museum';
  if (
    t.has('shopping_mall') || t.has('department_store') || t.has('store') ||
    t.has('amusement_park') || t.has('bowling_alley') || t.has('stadium') ||
    t.has('movie_theater') || t.has('amusement_center') || t.has('gym')
  ) return 'mall';
  if (/モール|ショッピング|イオン|アリオ|ラウンドワン|ラウンド1|ボウリング|スポーツクラブ|スポーツセンター|アミューズメント|遊園地|テーマパーク/.test(n)) return 'mall';
  if (t.has('child_care_agency') || t.has('school')) return 'childrenCenter';
  if (/児童館|子育て|子ども支援|プレイルーム|キッズスペース|こどもの城|キッズパーク/.test(n)) return 'childrenCenter';
  return 'mall';
}

const CATEGORY_DESCRIPTIONS: Record<FacilityCategory, string> = {
  park:           '子連れで楽しめる公園です。遊具や芝生広場があります。',
  mall:           'キッズスペースや授乳室を備えた商業施設です。',
  childrenCenter: '子どもが安心して遊べる室内施設です。',
  restaurant:     '子ども椅子や離乳食対応など、家族向けの飲食店です。',
  museum:         '子どもと一緒に楽しめる体験・展示施設です。',
};

function mapPlace(place: GooglePlace) {
  const category = guessCategory(place.types, place.name);
  return {
    google_place_id: place.place_id,
    name: place.name,
    category,
    address: place.vicinity || place.formatted_address || '',
    description: CATEGORY_DESCRIPTIONS[category],
    lat: place.geometry.location.lat,
    lng: place.geometry.location.lng,
    age_groups: CATEGORY_AGE_GROUPS[category],
    // photo_reference は DB保存せず、URL解決後に photo_url として渡す
    _photo_reference: place.photos?.[0]?.photo_reference ?? null,
  };
}

/** photo_reference → 実際の画像 URL に解決する */
async function resolvePhotoRef(ref: string, apiKey: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${ref}&key=${apiKey}`,
      { redirect: 'follow' }
    );
    return res.url ?? null;
  } catch {
    return null;
  }
}

/** facilities 配列に photo_url を付与して返す（_photo_reference は削除） */
async function withPhotoUrls(
  facilities: Array<ReturnType<typeof mapPlace>>,
  apiKey: string
): Promise<Array<Record<string, unknown>>> {
  return Promise.all(
    facilities.map(async ({ _photo_reference, ...facility }) => {
      const photo_url = _photo_reference
        ? await resolvePhotoRef(_photo_reference, apiKey)
        : null;
      return { ...facility, photo_url };
    })
  );
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS });
  }

  const body = await req.json();
  const { action } = body;
  const apiKey = Deno.env.get('GOOGLE_PLACES_API_KEY');

  // ─── nearby ──────────────────────────────────────────────────────────
  if (action === 'nearby') {
    const { lat, lng, radius = 5000 } = body;
    const base = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&language=ja&key=${apiKey}`;

    const [parkRes, kidRes, restaurantRes, mallRes, museumRes] = await Promise.all([
      fetch(`${base}&type=park`),
      fetch(`${base}&keyword=子供+キッズ+児童館+子育て支援`),
      fetch(`${base}&keyword=子連れ+ファミリーレストラン+キッズメニュー&type=restaurant`),
      fetch(`${base}&keyword=ショッピングモール+イオン+アリオ+キッズスペース`),
      fetch(`${base}&keyword=子供+体験+博物館+科学館+水族館+動物園`),
    ]);

    const [parkData, kidData, restaurantData, mallData, museumData] = await Promise.all([
      parkRes.json(), kidRes.json(), restaurantRes.json(), mallRes.json(), museumRes.json(),
    ]);

    const seen = new Set<string>();
    const rawFacilities = [
      ...(parkData.results || []),
      ...(kidData.results || []),
      ...(restaurantData.results || []),
      ...(mallData.results || []),
      ...(museumData.results || []),
    ]
      .filter((p: GooglePlace) => {
        if (seen.has(p.place_id)) return false;
        seen.add(p.place_id);
        return true;
      })
      .map(mapPlace);

    const facilities = await withPhotoUrls(rawFacilities, apiKey!);

    return new Response(JSON.stringify({ facilities }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  // ─── textsearch ──────────────────────────────────────────────────────
  if (action === 'textsearch') {
    const { query, lat, lng } = body;
    if (!query) {
      return new Response(JSON.stringify({ error: 'query required' }), {
        status: 400, headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }
    let url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&language=ja&key=${apiKey}`;
    if (lat && lng) url += `&location=${lat},${lng}`;
    const res = await fetch(url);
    const data = await res.json();
    const rawFacilities = (data.results || []).map(mapPlace);
    const facilities = await withPhotoUrls(rawFacilities, apiKey!);

    return new Response(JSON.stringify({ facilities }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  // ─── details ─────────────────────────────────────────────────────────
  if (action === 'details') {
    const { placeId } = body;
    if (!placeId) {
      return new Response(JSON.stringify({ error: 'placeId required' }), {
        status: 400, headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    const fields = 'current_opening_hours,opening_hours,photos,rating,reviews,formatted_phone_number,website,price_level,user_ratings_total';
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=${fields}&language=ja&key=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    const result = data?.result;

    const periods = result?.current_opening_hours?.periods ?? null;
    const crowdLevel = estimateCrowdLevel(periods);
    const openingHours = result?.current_opening_hours?.weekday_text ?? result?.opening_hours?.weekday_text ?? null;
    const isOpenNow = result?.current_opening_hours?.open_now ?? result?.opening_hours?.open_now ?? null;

    // 写真URL（最大5枚）
    const photoUrls: string[] = [];
    const photos = result?.photos?.slice(0, 5) ?? [];
    for (const photo of photos) {
      const url = await resolvePhotoRef(photo.photo_reference, apiKey!);
      if (url) photoUrls.push(url);
    }

    const reviews = (result?.reviews ?? []).map((r: {
      author_name: string;
      rating: number;
      text: string;
      relative_time_description: string;
      profile_photo_url?: string;
    }) => ({
      authorName: r.author_name,
      rating: r.rating,
      text: r.text,
      relativeTime: r.relative_time_description,
      photoUrl: r.profile_photo_url ?? null,
    }));

    return new Response(JSON.stringify({
      crowdLevel,
      openingHours,
      isOpenNow,
      rating: result?.rating ?? null,
      userRatingsTotal: result?.user_ratings_total ?? null,
      priceLevel: result?.price_level ?? null,
      phone: result?.formatted_phone_number ?? null,
      website: result?.website ?? null,
      photoUrls,
      reviews,
    }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ error: 'unknown action' }), {
    status: 400, headers: { ...CORS, 'Content-Type': 'application/json' },
  });
});

function estimateCrowdLevel(periods: unknown): number | null {
  if (!periods) return null;
  const now = new Date();
  const hour = now.getHours();
  const day = now.getDay();
  const todayPeriod = (periods as Array<{ open: { day: number; hour: number }; close: { hour: number } }>)
    .find((p) => p.open?.day === day);
  if (!todayPeriod) return null;
  const openHour = todayPeriod.open?.hour ?? 9;
  const closeHour = todayPeriod.close?.hour ?? 21;
  const totalHours = closeHour - openHour;
  const elapsed = hour - openHour;
  const ratio = elapsed / totalHours;
  if (ratio < 0.2 || ratio > 0.9) return 1;
  if (ratio < 0.4 || ratio > 0.8) return 2;
  if (ratio < 0.5) return 3;
  if (ratio < 0.7) return 4;
  return 3;
}
