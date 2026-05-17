import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Facility } from '../types';
import { CATEGORY_LABELS } from '../types';
import CrowdBadge from './CrowdBadge';
import { useLatestLevel, distanceKm, useFavorites } from '../lib/store';
import { IconHeart, CategoryIllustration, CATEGORY_BG } from './Icons';
import { haptic } from '../lib/haptic';

interface Props {
  facility: Facility;
  userLat?: number | null;
  userLng?: number | null;
}

export default function FacilityCard({ facility, userLat, userLng }: Props) {
  const navigate = useNavigate();
  const latestLevel = useLatestLevel(facility.id);
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(facility.id);
  const [heartAnim, setHeartAnim] = useState(false);
  const [imgError, setImgError] = useState(false);

  const dist =
    userLat && userLng && facility.lat && facility.lng
      ? distanceKm(userLat, userLng, facility.lat, facility.lng)
      : null;

  const handleFav = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    toggle(facility.id);
    haptic(10);
    setHeartAnim(true);
    setTimeout(() => setHeartAnim(false), 400);
  }, [facility.id, toggle]);

  const catBg = CATEGORY_BG[facility.category] ?? CATEGORY_BG.park;
  const showPhoto = !!facility.photo_url && !imgError;

  return (
    <div
      onClick={() => navigate(`/facility/${facility.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') navigate(`/facility/${facility.id}`); }}
      className="w-full text-left animate-fade-in-up"
      style={{
        background: '#FDFAF6',
        borderRadius: '16px',
        border: '1px solid #EDE6DA',
        padding: 0,
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(27,56,40,0.06)',
        transition: 'box-shadow 0.2s ease, transform 0.15s ease',
        cursor: 'pointer',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 6px 20px rgba(27,56,40,0.12)';
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(27,56,40,0.06)';
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
      }}
    >
      {/* ── ヘッダー：写真 or カテゴリイラスト ── */}
      <div
        style={{
          height: '120px',
          position: 'relative',
          overflow: 'hidden',
          background: showPhoto ? '#EDE6DA' : catBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {showPhoto ? (
          <>
            <img
              src={facility.photo_url!}
              alt={facility.name}
              onError={() => setImgError(true)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
            {/* 下グラデーション（テキスト可読性） */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to bottom, transparent 40%, rgba(10,28,18,0.45) 100%)',
              }}
            />
          </>
        ) : (
          <CategoryIllustration category={facility.category} size={52} />
        )}

        {/* お気に入りボタン */}
        <button
          onClick={handleFav}
          aria-label={fav ? 'お気に入り解除' : 'お気に入り追加'}
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.88)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            backdropFilter: 'blur(4px)',
            zIndex: 2,
          }}
          className={heartAnim ? 'heart-burst' : ''}
        >
          <IconHeart size={16} color={fav ? '#E85D3A' : '#C8BAA5'} filled={fav} sw={2} />
        </button>

        {/* 混雑バッジ */}
        {latestLevel && (
          <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 2 }}>
            <CrowdBadge level={latestLevel} />
          </div>
        )}
      </div>

      {/* ── コンテンツ ── */}
      <div className="p-4 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h2
            className="text-base font-bold leading-tight flex-1"
            style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", Georgia, serif' }}
          >
            {facility.name}
          </h2>
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
            style={{ background: '#EEF4F0', color: '#2D6A42' }}
          >
            {CATEGORY_LABELS[facility.category]}
          </span>
        </div>

        <p className="text-xs" style={{ color: '#A89880' }}>
          {facility.address}
          {dist !== null && (
            <span className="ml-2 font-semibold" style={{ color: '#E85D3A' }}>
              {dist < 1 ? `${Math.round(dist * 1000)}m` : `${dist.toFixed(1)}km`}
            </span>
          )}
        </p>

        <p className="text-sm leading-relaxed line-clamp-2" style={{ color: '#7A6E60' }}>
          {facility.description}
        </p>
      </div>
    </div>
  );
}
