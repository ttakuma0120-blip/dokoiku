-- 施設テーブル
create table if not exists facilities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  address text not null,
  description text,
  lat double precision,
  lng double precision,
  google_place_id text,
  created_at timestamptz default now()
);

-- 混雑投稿テーブル
create table if not exists crowding_reports (
  id uuid primary key default gen_random_uuid(),
  facility_id uuid references facilities(id) on delete cascade,
  level integer not null check (level between 1 and 5),
  comment text default '',
  created_at timestamptz default now()
);

-- 誰でも読み書きできるようにRLSを設定（プロトタイプ用）
alter table facilities enable row level security;
alter table crowding_reports enable row level security;

create policy "誰でも施設を読める" on facilities for select using (true);
create policy "誰でも投稿を読める" on crowding_reports for select using (true);
create policy "誰でも投稿できる" on crowding_reports for insert with check (true);

-- 初期施設データ
insert into facilities (name, category, address, description, lat, lng) values
  ('中央公園',         'park',           '東京都渋谷区神南1-1-1',     '広い芝生広場と遊具あり。ベビーカーOK。授乳室完備。',    35.6684, 139.6992),
  ('キッズプラザ渋谷', 'childrenCenter', '東京都渋谷区道玄坂2-2-2',   '0〜6歳向け室内遊び場。雨の日も安心。',                  35.6580, 139.6994),
  ('ファミリーモール', 'mall',           '東京都新宿区西新宿3-3-3',   'キッズスペース・授乳室・おむつ替え台あり。',             35.6901, 139.6995),
  ('こどもの森公園',   'park',           '東京都目黒区中目黒4-4-4',   '水遊びエリアあり（夏季）。砂場・ブランコ完備。',         35.6438, 139.6993),
  ('科学体験館',       'museum',         '東京都港区六本木5-5-5',     '0歳から楽しめる体験型展示。週末は混みやすい。',           35.6628, 139.7315),
  ('サクラキッチン',   'restaurant',     '東京都世田谷区三軒茶屋6-6-6','子ども椅子・離乳食対応。個室あり。',                    35.6430, 139.6697);
