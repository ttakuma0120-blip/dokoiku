import type { Facility, CrowdingReport } from '../types';

export const FACILITIES: Facility[] = [
  {
    id: '1',
    name: '中央公園',
    category: 'park',
    address: '東京都渋谷区神南1-1-1',
    description: '広い芝生広場と遊具あり。ベビーカーOK。授乳室完備。',
    lat: 35.6684,
    lng: 139.6992,
  },
  {
    id: '2',
    name: 'キッズプラザ渋谷',
    category: 'childrenCenter',
    address: '東京都渋谷区道玄坂2-2-2',
    description: '0〜6歳向け室内遊び場。雨の日も安心。',
    lat: 35.6580,
    lng: 139.6994,
  },
  {
    id: '3',
    name: 'ファミリーモール',
    category: 'mall',
    address: '東京都新宿区西新宿3-3-3',
    description: 'キッズスペース・授乳室・おむつ替え台あり。',
    lat: 35.6901,
    lng: 139.6995,
  },
  {
    id: '4',
    name: 'こどもの森公園',
    category: 'park',
    address: '東京都目黒区中目黒4-4-4',
    description: '水遊びエリアあり（夏季）。砂場・ブランコ完備。',
    lat: 35.6438,
    lng: 139.6993,
  },
  {
    id: '5',
    name: '科学体験館',
    category: 'museum',
    address: '東京都港区六本木5-5-5',
    description: '0歳から楽しめる体験型展示。週末は混みやすい。',
    lat: 35.6628,
    lng: 139.7315,
  },
  {
    id: '6',
    name: 'サクラキッチン',
    category: 'restaurant',
    address: '東京都世田谷区三軒茶屋6-6-6',
    description: '子ども椅子・離乳食対応。個室あり。',
    lat: 35.6430,
    lng: 139.6697,
  },
];

const now = new Date();
const ago = (minutes: number) => new Date(now.getTime() - minutes * 60000).toISOString();

export const INITIAL_REPORTS: CrowdingReport[] = [
  { id: 'r1', facility_id: '1', level: 2, comment: 'ベビーカーで余裕で入れます！', created_at: ago(10) },
  { id: 'r2', facility_id: '1', level: 1, comment: '今ガラガラです。おすすめ！', created_at: ago(45) },
  { id: 'r3', facility_id: '2', level: 4, comment: '入口に行列あり。30分待ちました', created_at: ago(5) },
  { id: 'r4', facility_id: '2', level: 5, comment: '激混みです！授乳室も混んでる', created_at: ago(20) },
  { id: 'r5', facility_id: '3', level: 3, comment: 'キッズスペースは普通の込み具合', created_at: ago(15) },
  { id: 'r6', facility_id: '4', level: 1, comment: '今日は空いてて最高！', created_at: ago(30) },
  { id: 'r7', facility_id: '5', level: 4, comment: '団体客が来てて混雑中', created_at: ago(8) },
  { id: 'r8', facility_id: '6', level: 2, comment: '子連れ席すぐ案内してもらえた', created_at: ago(55) },
];
