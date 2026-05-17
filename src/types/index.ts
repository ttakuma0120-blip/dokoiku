export type FacilityCategory = 'park' | 'mall' | 'childrenCenter' | 'restaurant' | 'museum';
export type AgeGroup = 'baby' | 'toddler' | 'preschool' | 'school';

export interface Facility {
  id: string;
  name: string;
  category: FacilityCategory;
  address: string;
  description: string;
  lat?: number;
  lng?: number;
  age_groups?: AgeGroup[];
  google_place_id?: string;
  photo_url?: string | null;
}

export interface ChildProfile {
  name: string;
  birthday: string; // YYYY-MM-DD
}

export interface ParentReview {
  id: string;
  facility_id: string;
  child_age_months: number;
  tags: string[];
  comment: string;
  created_at: string;
}

export const AGE_GROUPS: { value: AgeGroup; label: string; sub: string; months: [number, number] }[] = [
  { value: 'baby',      label: '0〜1歳',  sub: '0〜11ヶ月',  months: [0, 11]   },
  { value: 'toddler',   label: '1〜3歳',  sub: '12〜35ヶ月', months: [12, 35]  },
  { value: 'preschool', label: '3〜6歳',  sub: '36〜71ヶ月', months: [36, 71]  },
  { value: 'school',    label: '小学生',  sub: '6歳以上',    months: [72, 999] },
];

export const PARENT_REVIEW_TAGS: { key: string; label: string; cat: string }[] = [
  { key: 'kids_loved',       label: '子どもが大喜び',         cat: '反応' },
  { key: 'educational',      label: '学びになった',           cat: '反応' },
  { key: 'safe',             label: '安全で安心',             cat: '安全' },
  { key: 'clean',            label: '施設全体が清潔',         cat: '安全' },
  { key: 'nursing_clean',    label: '授乳室が清潔',           cat: '設備' },
  { key: 'nursing_private',  label: '授乳室が個室',           cat: '設備' },
  { key: 'stroller_full',    label: 'ベビーカーで全域OK',     cat: '設備' },
  { key: 'diaper_easy',      label: 'おむつ台が使いやすい',   cat: '設備' },
  { key: 'staff_friendly',   label: 'スタッフが親切',         cat: 'スタッフ' },
  { key: 'not_crowded',      label: '子連れでも混みすぎない', cat: '混雑' },
  { key: 'long_stay_ok',     label: '長時間滞在OK',           cat: '混雑' },
  { key: 'rainy_ok',         label: '雨の日でも快適',         cat: '天気' },
];

export const INDOOR_CATEGORIES: FacilityCategory[] = ['childrenCenter', 'mall', 'restaurant', 'museum'];
export const OUTDOOR_CATEGORIES: FacilityCategory[] = ['park'];

export interface FacilityAmenities {
  id: string;
  facility_id: string;
  nursing_room: boolean;
  diaper_changing: boolean;
  stroller_ok: boolean;
  kids_chair: boolean;
  free_wifi: boolean;
  parking: boolean;
}

export interface CrowdingReport {
  id: string;
  facility_id: string;
  level: 1 | 2 | 3 | 4 | 5;
  comment: string;
  created_at: string;
}

export const CATEGORY_LABELS: Record<FacilityCategory, string> = {
  park:           '公園',
  mall:           '商業施設',
  childrenCenter: '児童館',
  restaurant:     'レストラン',
  museum:         '博物館・科学館',
};

export interface DiaryEntry {
  id: string;
  facilityId: string | null;
  facilityName: string;
  facilityCategory: FacilityCategory | null;
  date: string; // YYYY-MM-DD
  reaction: 1 | 2 | 3 | 4 | 5;
  memo: string;
  createdAt: string;
}

export const DIARY_REACTIONS: {
  level: DiaryEntry['reaction'];
  label: string;
  color: string;
  bgColor: string;
}[] = [
  { level: 1, label: 'ぐずった',   color: '#C94A28', bgColor: '#FDECEA' },
  { level: 2, label: 'いまいち',   color: '#A89880', bgColor: '#F0EBE3' },
  { level: 3, label: 'まあまあ',   color: '#8B5C1A', bgColor: '#FEF4E8' },
  { level: 4, label: '楽しかった', color: '#2D6A42', bgColor: '#EEF4F0' },
  { level: 5, label: '大喜び',     color: '#E85D3A', bgColor: '#FEF0EC' },
];

export const CROWD_LEVELS = [
  { level: 1, label: '空いてる',  color: 'bg-green-100 text-green-700 border-green-300',    dot: 'bg-green-500'  },
  { level: 2, label: 'やや空き',  color: 'bg-lime-100 text-lime-700 border-lime-300',       dot: 'bg-lime-500'   },
  { level: 3, label: '普通',      color: 'bg-yellow-100 text-yellow-700 border-yellow-300', dot: 'bg-yellow-500' },
  { level: 4, label: 'やや混雑',  color: 'bg-orange-100 text-orange-700 border-orange-300', dot: 'bg-orange-500' },
  { level: 5, label: '激混み',    color: 'bg-red-100 text-red-700 border-red-300',           dot: 'bg-red-500'    },
] as const;
