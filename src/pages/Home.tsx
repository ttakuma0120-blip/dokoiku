import { useState, useEffect } from 'react';
import Header from '../components/Header';
import FacilityCard from '../components/FacilityCard';
import FacilityCardSkeleton from '../components/FacilityCardSkeleton';
import ChildProfileBanner from '../components/ChildProfileBanner';
import AIPlannerModal from '../components/AIPlannerModal';
import type { FacilityCategory, AgeGroup } from '../types';
import { INDOOR_CATEGORIES } from '../types';
import { useFacilities, useGeolocation, useFavorites } from '../lib/store';
import {
  IconSearch, IconHeart, IconTrees, IconHome, IconShoppingBag,
  IconUtensils, IconPalette, IconCloudRain, IconMapPin,
} from '../components/Icons';

const ALL = 'all' as const;
const FAVS = 'favs' as const;
type Filter = FacilityCategory | typeof ALL | typeof FAVS;

const FILTERS: { value: Filter; label: string; Icon: typeof IconSearch }[] = [
  { value: ALL,              label: 'すべて',   Icon: IconSearch      },
  { value: FAVS,             label: 'お気に入り', Icon: IconHeart     },
  { value: 'park',           label: '公園',     Icon: IconTrees       },
  { value: 'childrenCenter', label: '児童館',   Icon: IconHome        },
  { value: 'mall',           label: '商業施設', Icon: IconShoppingBag },
  { value: 'restaurant',     label: 'グルメ',   Icon: IconUtensils    },
  { value: 'museum',         label: '体験施設', Icon: IconPalette     },
];

export default function Home() {
  const [filter, setFilter] = useState<Filter>(ALL);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [indoorOnly, setIndoorOnly] = useState(false);
  const [activeAgeGroup, setActiveAgeGroup] = useState<AgeGroup | null>(null);
  const [showPlanner, setShowPlanner] = useState(false);

  useEffect(() => {
    const handler = () => { console.log('[Home] event received'); setShowPlanner(true); };
    console.log('[Home] adding listener');
    window.addEventListener('open-ai-planner', handler);
    return () => { console.log('[Home] removing listener'); window.removeEventListener('open-ai-planner', handler); };
  }, []);

  const geo = useGeolocation();
  const { favorites, isFavorite } = useFavorites();

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 600);
    return () => clearTimeout(t);
  }, [search]);

  const { facilities, loading } = useFacilities(geo.lat, geo.lng, debouncedSearch);

  const filtered = facilities.filter(f => {
    if (filter === FAVS && !isFavorite(f.id)) return false;
    if (filter !== ALL && filter !== FAVS && f.category !== filter) return false;
    if (indoorOnly && !INDOOR_CATEGORIES.includes(f.category)) return false;
    if (activeAgeGroup) {
      const groups = f.age_groups ?? [];
      if (groups.length > 0 && !groups.includes(activeAgeGroup)) return false;
    }
    return true;
  });

  return (
    <div className="page-enter" style={{ minHeight: '100svh', background: '#F6F2EC' }}>
      <Header />

      <div className="px-4 pt-5 pb-52 flex flex-col gap-4">

        {/* 検索バー */}
        <div className="relative">
          <IconSearch
            size={15}
            color="#A89880"
            className="absolute left-3.5 top-1/2 -translate-y-1/2"
          />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="施設名・地域名で検索"
            className="w-full pl-10 pr-4 py-3 text-sm focus:outline-none"
            style={{
              background: '#FDFAF6',
              border: '1.5px solid #DDD4C4',
              borderRadius: '14px',
              color: '#1B3828',
              fontFamily: 'inherit',
              boxShadow: '0 1px 4px rgba(27,56,40,0.05)',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = '#4A8C5C'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(74,140,92,0.12)'; }}
            onBlur={e => { e.currentTarget.style.borderColor = '#DDD4C4'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(27,56,40,0.05)'; }}
          />
        </div>

        {/* 子どもプロフィール */}
        <ChildProfileBanner activeAgeGroup={activeAgeGroup} onAgeGroupChange={setActiveAgeGroup} />

        {/* 位置情報バナー */}
        {!geo.lat && !geo.loading && !geo.error && (
          <button
            onClick={geo.requestLocation}
            className="w-full rounded-2xl px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2"
            style={{ background: '#1B3828', color: '#F6F2EC' }}
          >
            <IconMapPin size={14} color="#4A8C5C" sw={2} />
            現在地周辺の施設を探す
          </button>
        )}
        {geo.loading && (
          <div
            className="w-full rounded-2xl px-4 py-3 text-sm text-center font-semibold"
            style={{ background: '#EEF4F0', color: '#2D6A42', border: '1px solid #D4E6D8' }}
          >
            位置情報を取得中...
          </div>
        )}
        {geo.lat && (
          <div
            className="w-full rounded-2xl px-4 py-2.5 text-sm text-center font-medium flex items-center justify-center gap-1.5"
            style={{ background: '#EEF4F0', color: '#2D6A42', border: '1px solid #D4E6D8' }}
          >
            <IconMapPin size={13} color="#2D6A42" sw={2} />
            現在地周辺・距離順で表示中
          </div>
        )}
        {geo.error && (
          <div
            className="w-full rounded-2xl px-4 py-2.5 text-sm text-center"
            style={{ background: '#FEF0EC', color: '#C94A28', border: '1px solid #FDE3D8' }}
          >
            {geo.error}
          </div>
        )}

        {/* フィルタ行 */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {/* 雨の日フィルター */}
          <button
            onClick={() => setIndoorOnly(v => !v)}
            className="filter-chip flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold"
            style={indoorOnly
              ? { background: '#1B3828', color: '#F6F2EC', border: '1.5px solid #1B3828' }
              : { background: '#FDFAF6', color: '#7A6E60', border: '1.5px solid #DDD4C4' }
            }
          >
            <IconCloudRain size={13} color={indoorOnly ? '#4A8C5C' : '#7A6E60'} sw={2} />
            雨の日
          </button>
          <div style={{ width: '1px', background: '#DDD4C4', margin: '4px 0', flexShrink: 0 }} />

          {FILTERS.map(({ value, label, Icon }) => {
            const active = filter === value;
            const isFav = value === FAVS;
            return (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className="filter-chip flex-shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold"
                style={active
                  ? { background: isFav ? '#E85D3A' : '#1B3828', color: '#FDFAF6', border: `1.5px solid ${isFav ? '#E85D3A' : '#1B3828'}` }
                  : { background: '#FDFAF6', color: '#7A6E60', border: '1.5px solid #DDD4C4' }
                }
              >
                {isFav
                  ? <IconHeart size={13} color={active ? 'white' : '#7A6E60'} filled={active} sw={active ? 2.5 : 2} />
                  : <Icon size={13} color={active ? '#4A8C5C' : '#7A6E60'} sw={active ? 2.5 : 2} />
                }
                {label}
                {isFav && favorites.length > 0 && (
                  <span
                    className="font-bold px-1.5 py-0.5 rounded-full ml-0.5"
                    style={{
                      background: active ? 'rgba(255,255,255,0.25)' : '#FEF0EC',
                      color: active ? 'white' : '#E85D3A',
                      fontSize: '10px',
                    }}
                  >
                    {favorites.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* アクティブフィルター表示 */}
        {activeAgeGroup && (
          <div
            className="flex items-center justify-between px-3 py-2 rounded-xl"
            style={{ background: '#FEF4F0', border: '1px solid #FDE3D8' }}
          >
            <span className="text-xs font-semibold" style={{ color: '#C94A28' }}>年齢フィルター適用中</span>
            <button onClick={() => setActiveAgeGroup(null)} className="text-xs font-semibold" style={{ color: '#E85D3A' }}>解除</button>
          </div>
        )}

        {/* 施設リスト / スケルトン */}
        {loading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3, 4].map(i => <FacilityCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3" style={{ color: '#A89880' }}>
            <IconSearch size={36} color="#DDD4C4" sw={1.5} />
            <p className="text-sm">
              {filter === FAVS ? 'お気に入りがまだありません' : '該当する施設が見つかりません'}
            </p>
            {filter === FAVS && (
              <p className="text-xs" style={{ color: '#C8BAA5' }}>施設カードのハートをタップして追加しよう</p>
            )}
            {activeAgeGroup && filter !== FAVS && (
              <button onClick={() => setActiveAgeGroup(null)} className="text-sm font-semibold underline" style={{ color: '#E85D3A' }}>
                年齢フィルターを解除する
              </button>
            )}
            {!geo.lat && filter !== FAVS && (
              <button onClick={geo.requestLocation} className="text-sm font-semibold underline" style={{ color: '#E85D3A' }}>
                現在地を使って周辺施設を探す
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3 card-stagger">
            {filtered.map(f => (
              <FacilityCard key={f.id} facility={f} userLat={geo.lat} userLng={geo.lng} />
            ))}
          </div>
        )}
      </div>

      {showPlanner && (
        <AIPlannerModal facilities={facilities} onClose={() => setShowPlanner(false)} />
      )}
    </div>
  );
}
