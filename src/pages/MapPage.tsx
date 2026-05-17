import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useFacilities, useGeolocation } from '../lib/store';
import { CATEGORY_LABELS } from '../types';
import { IconMapPin } from '../components/Icons';

const CATEGORY_COLORS: Record<string, string> = {
  park:           '#2D6A42',
  childrenCenter: '#1B5E7A',
  mall:           '#B84A1A',
  restaurant:     '#8B5C1A',
  museum:         '#3B4FAB',
};

const CATEGORY_DOT_COLORS: Record<string, string> = {
  park:           '#EEF4F0',
  childrenCenter: '#EAF4F8',
  mall:           '#FEF4F0',
  restaurant:     '#FEF4E8',
  museum:         '#EFF3FE',
};

function makeIcon(category: string) {
  const bg = CATEGORY_COLORS[category] ?? '#1B3828';
  return L.divIcon({
    html: `
      <div style="width:36px;height:44px;display:flex;align-items:flex-start;justify-content:center">
        <div style="
          width:36px;height:36px;
          border-radius:50% 50% 50% 0;
          transform:rotate(-45deg);
          background:${bg};
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 3px 10px rgba(0,0,0,0.28);">
          <div style="transform:rotate(45deg)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
              <circle cx="12" cy="10" r="3" fill="rgba(255,255,255,0.35)"/>
            </svg>
          </div>
        </div>
      </div>`,
    className: '',
    iconSize: [36, 44],
    iconAnchor: [18, 44],
    popupAnchor: [0, -48],
  });
}

function RecenterMap({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => { map.setView([lat, lng], 14); }, [lat, lng, map]);
  return null;
}

function LocateButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        position: 'absolute',
        bottom: 'calc(env(safe-area-inset-bottom) + 84px)',
        right: '16px',
        zIndex: 800,
        width: '48px',
        height: '48px',
        borderRadius: '50%',
        background: '#FDFAF6',
        boxShadow: '0 3px 14px rgba(27,56,40,0.2)',
        border: '1px solid #EDE6DA',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
      }}
    >
      <IconMapPin size={20} color="#1B3828" sw={2} />
    </button>
  );
}

export default function MapPage() {
  const navigate = useNavigate();
  const geo = useGeolocation();
  const { facilities, loading } = useFacilities(geo.lat, geo.lng);

  const defaultCenter: [number, number] = [35.6812, 139.7671];
  const center: [number, number] = geo.lat && geo.lng ? [geo.lat, geo.lng] : defaultCenter;

  // カテゴリ凡例
  const LEGEND = [
    { label: '公園',     color: CATEGORY_COLORS.park },
    { label: '児童館',   color: CATEGORY_COLORS.childrenCenter },
    { label: '商業施設', color: CATEGORY_COLORS.mall },
    { label: 'グルメ',   color: CATEGORY_COLORS.restaurant },
    { label: '体験施設', color: CATEGORY_COLORS.museum },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
      }}
    >
      {/* ── マップ（全画面） ── */}
      <MapContainer
        center={center}
        zoom={13}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {geo.lat && geo.lng && <RecenterMap lat={geo.lat} lng={geo.lng} />}

        {/* 現在地ドット */}
        {geo.lat && geo.lng && (
          <Marker
            position={[geo.lat, geo.lng]}
            icon={L.divIcon({
              html: `
                <div style="position:relative;width:20px;height:20px">
                  <div style="position:absolute;inset:0;border-radius:50%;background:rgba(232,93,58,0.25);animation:pulseDot 1.5s ease-in-out infinite"></div>
                  <div style="position:absolute;inset:3px;border-radius:50%;background:#E85D3A;border:2.5px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.25)"></div>
                </div>`,
              className: '',
              iconSize: [20, 20],
              iconAnchor: [10, 10],
            })}
          />
        )}

        {/* 施設マーカー */}
        {!loading && facilities.map(f => {
          if (!f.lat || !f.lng) return null;
          const dotColor = CATEGORY_DOT_COLORS[f.category] ?? '#F6F2EC';
          return (
            <Marker
              key={f.id}
              position={[f.lat, f.lng]}
              icon={makeIcon(f.category)}
            >
              <Popup>
                <div style={{ padding: '14px 16px', minWidth: '210px', fontFamily: '"Noto Sans JP", sans-serif' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '2px 10px',
                      borderRadius: '20px',
                      background: dotColor,
                      color: CATEGORY_COLORS[f.category],
                    }}
                  >
                    {CATEGORY_LABELS[f.category]}
                  </span>
                  <p style={{ margin: '8px 0 2px', fontSize: '15px', fontWeight: 700, color: '#1B3828', fontFamily: '"Shippori Mincho", serif', lineHeight: 1.3 }}>
                    {f.name}
                  </p>
                  <p style={{ fontSize: '11px', color: '#A89880', margin: '0 0 10px' }}>{f.address}</p>
                  <button
                    onClick={() => navigate(`/facility/${f.id}`)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '12px',
                      background: '#1B3828',
                      color: '#F6F2EC',
                      fontSize: '12px',
                      fontWeight: 700,
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: '"Noto Sans JP", sans-serif',
                    }}
                  >
                    詳しく見る
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* ── フローティング：タイトル（左上） ── */}
      <div
        style={{
          position: 'absolute',
          top: 'calc(env(safe-area-inset-top) + 12px)',
          left: '16px',
          zIndex: 800,
          background: 'rgba(253,250,246,0.92)',
          backdropFilter: 'blur(8px)',
          borderRadius: '14px',
          padding: '8px 14px',
          boxShadow: '0 2px 12px rgba(27,56,40,0.12)',
          border: '1px solid #EDE6DA',
        }}
      >
        <p style={{ fontSize: '15px', fontWeight: 700, color: '#1B3828', fontFamily: '"Shippori Mincho", serif', margin: 0 }}>
          マップ
        </p>
        <p style={{ fontSize: '10px', color: '#A89880', margin: '1px 0 0', fontWeight: 500 }}>
          {loading ? '読み込み中...' : `${facilities.filter(f => f.lat && f.lng).length} か所`}
        </p>
      </div>

      {/* ── フローティング：位置情報ボタン（右上） ── */}
      {!geo.lat && !geo.loading && (
        <button
          onClick={geo.requestLocation}
          style={{
            position: 'absolute',
            top: 'calc(env(safe-area-inset-top) + 12px)',
            right: '16px',
            zIndex: 800,
            background: '#1B3828',
            color: '#F6F2EC',
            border: 'none',
            borderRadius: '14px',
            padding: '8px 14px',
            fontSize: '12px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            boxShadow: '0 2px 12px rgba(27,56,40,0.3)',
            fontFamily: '"Noto Sans JP", sans-serif',
          }}
        >
          <IconMapPin size={14} color="#4A8C5C" sw={2} />
          現在地を取得
        </button>
      )}

      {/* ── フローティング：ローディング ── */}
      {loading && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(env(safe-area-inset-top) + 72px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 800,
            background: 'rgba(27,56,40,0.9)',
            backdropFilter: 'blur(4px)',
            color: '#F6F2EC',
            borderRadius: '20px',
            padding: '6px 16px',
            fontSize: '12px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: '"Noto Sans JP", sans-serif',
          }}
        >
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#4A8C5C', animation: 'spin 0.8s linear infinite' }} />
          施設を読み込み中
        </div>
      )}

      {/* ── フローティング：現在地ボタン FAB（右下） ── */}
      {geo.lat && (
        <LocateButton onClick={() => geo.requestLocation()} />
      )}

      {/* ── フローティング：凡例（左下） ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 'calc(env(safe-area-inset-bottom) + 84px)',
          left: '16px',
          zIndex: 800,
          background: 'rgba(253,250,246,0.92)',
          backdropFilter: 'blur(8px)',
          borderRadius: '14px',
          padding: '10px 12px',
          boxShadow: '0 2px 12px rgba(27,56,40,0.12)',
          border: '1px solid #EDE6DA',
          display: 'flex',
          flexDirection: 'column',
          gap: '5px',
        }}
      >
        {LEGEND.map(({ label, color }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: color, flexShrink: 0 }} />
            <span style={{ fontSize: '10px', fontWeight: 600, color: '#5A5048' }}>{label}</span>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
