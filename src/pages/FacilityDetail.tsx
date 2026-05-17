import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import CrowdBadge from '../components/CrowdBadge';
import CrowdingForm from '../components/CrowdingForm';
import ReportItem from '../components/ReportItem';
import { CATEGORY_LABELS, type Facility, type FacilityCategory } from '../types';
import { useReports, useAmenities, useFavorites } from '../lib/store';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import AmenitiesSection from '../components/AmenitiesSection';
import ParentReviewSection from '../components/ParentReviewSection';
import Toast from '../components/Toast';
import DiaryEntryModal from '../components/DiaryEntryModal';
import {
  IconHeart, IconShare, IconPhone, IconGlobe, IconNavigation,
  IconStar, IconClock, IconChevronLeft, IconChevronRight,
  IconBookOpen, IconMessage, IconMapPin,
} from '../components/Icons';
import { haptic } from '../lib/haptic';

interface Review {
  authorName: string;
  rating: number;
  text: string;
  relativeTime: string;
  photoUrl: string | null;
}

interface PlaceDetails {
  photoUrls: string[];
  openingHours: string[] | null;
  isOpenNow: boolean | null;
  rating: number | null;
  userRatingsTotal: number | null;
  priceLevel: number | null;
  phone: string | null;
  website: string | null;
  reviews: Review[];
  crowdLevel?: number | null;
}

const EDGE_URL = '/api/places-proxy';
const PRICE_LABELS = ['無料', '¥', '¥¥', '¥¥¥', '¥¥¥¥'];

function StarRating({ rating }: { rating: number }) {
  return (
    <span style={{ color: '#E85D3A', letterSpacing: '1px' }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i}>
          <IconStar size={14} color="#E85D3A" sw={2}
            style={{ display: 'inline', opacity: i <= Math.round(rating) ? 1 : 0.25 }}
          />
        </span>
      ))}
    </span>
  );
}

const sectionStyle: React.CSSProperties = {
  background: '#FDFAF6',
  borderRadius: '20px',
  border: '1px solid #EDE6DA',
  padding: '18px 20px',
};

export default function FacilityDetail() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [facility, setFacility] = useState<Facility | null>(
    (location.state as { facility?: Facility } | null)?.facility ?? null
  );
  const [notFound, setNotFound] = useState(false);
  const [details, setDetails] = useState<PlaceDetails | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const { reports, addReport } = useReports(id ?? '');
  const { amenities, saveAmenities } = useAmenities(id ?? '');
  const { isFavorite, toggle } = useFavorites();
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showDiaryModal, setShowDiaryModal] = useState(false);

  const handleShare = async () => {
    if (!facility) return;
    const url = window.location.href;
    const title = `${facility.name} - dokoiku`;
    const text = `子連れで行ける「${facility.name}」の混雑・設備情報をチェック！`;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
      } else {
        await navigator.clipboard.writeText(url);
        setToastMsg('URLをコピーしました');
      }
    } catch { /* キャンセル時は何もしない */ }
  };

  const fetchPlaceDetails = (f: Facility & { google_place_id?: string }) => {
    if (!f.google_place_id) return;
    fetch(EDGE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'details', placeId: f.google_place_id }),
    })
      .then(r => r.json())
      .then(d => setDetails(d))
      .catch(() => {});
  };

  useEffect(() => {
    if (!id) return;

    // navigation state から施設データが渡された場合はそれを優先
    const stateF = (location.state as { facility?: Facility } | null)?.facility;
    if (stateF) {
      setFacility(stateF);
      fetchPlaceDetails(stateF as Facility & { google_place_id?: string });
      return;
    }

    if (id === 'undefined' || id === 'unknown') { setNotFound(true); return; }

    // Firestore から取得
    getDoc(doc(db, 'facilities', id)).then((snap) => {
      if (snap.exists()) {
        const data = { id: snap.id, ...snap.data() } as Facility;
        setFacility(data);
        fetchPlaceDetails(data as Facility & { google_place_id?: string });
      } else {
        setNotFound(true);
      }
    });
  }, [id]);

  if (notFound) {
    return (
      <div style={{ minHeight: '100svh', background: '#F6F2EC' }}>
        <Header showBack title="施設が見つかりません" />
        <div className="flex flex-col items-center justify-center py-20 gap-5" style={{ color: '#A89880' }}>
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: '#EDE6DA' }}>
            <IconMapPin size={28} color="#C8BAA5" sw={1.5} />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold" style={{ color: '#7A6E60' }}>施設情報が見つかりませんでした</p>
            <p className="text-xs mt-1" style={{ color: '#C8BAA5' }}>URLをご確認ください</p>
          </div>
        </div>
      </div>
    );
  }

  if (!facility) {
    return (
      <div style={{ minHeight: '100svh', background: '#F6F2EC' }}>
        <Header showBack title="読み込み中..." />
        <div className="flex flex-col items-center justify-center py-20 gap-5">
          <div className="relative">
            <svg width="56" height="56" viewBox="0 0 56 56" fill="none" style={{ animation: 'pinFloat 1.8s ease-in-out infinite' }}>
              <path d="M28 4C18.059 4 10 12.059 10 22c0 15.167 18 36 18 36s18-20.833 18-36c0-9.941-8.059-18-18-18z" fill="#1B3828"/>
              <circle cx="28" cy="22" r="7" fill="#F6F2EC"/>
              <circle cx="28" cy="22" r="3.5" fill="#E85D3A"/>
            </svg>
            <div
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full"
              style={{ width: '24px', height: '6px', background: 'rgba(27,56,40,0.12)', animation: 'pinShadow 1.8s ease-in-out infinite' }}
            />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold" style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", serif' }}>情報を取得しています</p>
            <p className="text-xs mt-1" style={{ color: '#A89880' }}>少々お待ちください</p>
          </div>
        </div>
      </div>
    );
  }

  const latestReport = reports[0];
  const hasLocation = facility.lat && facility.lng;
  const mapsUrl = hasLocation
    ? `https://www.google.com/maps/search/?api=1&query=${facility.lat},${facility.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(facility.name + ' ' + facility.address)}`;
  const osmEmbed = hasLocation
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${facility.lng! - 0.01},${facility.lat! - 0.01},${facility.lng! + 0.01},${facility.lat! + 0.01}&layer=mapnik&marker=${facility.lat},${facility.lng}`
    : null;

  return (
    <div className="page-enter" style={{ minHeight: '100svh', background: '#F6F2EC' }}>
      <Header showBack title={facility.name} />
      {toastMsg && <Toast message={toastMsg} onClose={() => setToastMsg(null)} />}

      <div className="max-w-lg mx-auto px-4 py-5 flex flex-col gap-4">

        {/* 写真カルーセル */}
        {details?.photoUrls && details.photoUrls.length > 0 && (
          <div className="relative overflow-hidden" style={{ borderRadius: '20px' }}>
            <img
              src={details.photoUrls[photoIndex]}
              alt={facility.name}
              className="w-full object-cover"
              style={{ height: '220px' }}
            />
            <div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(to bottom, transparent 50%, rgba(27,56,40,0.5) 100%)' }}
            />
            {details.photoUrls.length > 1 && (
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
                {details.photoUrls.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPhotoIndex(i)}
                    className="rounded-full transition-all"
                    style={{
                      width: i === photoIndex ? '20px' : '6px',
                      height: '6px',
                      background: i === photoIndex ? 'white' : 'rgba(255,255,255,0.5)',
                    }}
                  />
                ))}
              </div>
            )}
            {photoIndex > 0 && (
              <button
                onClick={() => setPhotoIndex(i => i - 1)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full"
                style={{ background: 'rgba(0,0,0,0.35)', color: 'white' }}
              >
                <IconChevronLeft size={18} color="white" sw={2.5} />
              </button>
            )}
            {photoIndex < details.photoUrls.length - 1 && (
              <button
                onClick={() => setPhotoIndex(i => i + 1)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full"
                style={{ background: 'rgba(0,0,0,0.35)', color: 'white' }}
              >
                <IconChevronRight size={18} color="white" sw={2.5} />
              </button>
            )}
          </div>
        )}

        {/* 施設情報カード */}
        <div style={sectionStyle} className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: '#EEF4F0', color: '#2D6A42' }}>
              {CATEGORY_LABELS[facility.category]}
            </span>
            <div className="flex items-center gap-2">
              {details?.priceLevel != null && (
                <span className="text-xs font-medium" style={{ color: '#7A6E60' }}>
                  {PRICE_LABELS[details.priceLevel]}
                </span>
              )}
              {details?.isOpenNow != null && (
                <span
                  className="text-xs font-bold px-2.5 py-1 rounded-full"
                  style={details.isOpenNow
                    ? { background: '#EEF4F0', color: '#2D6A42' }
                    : { background: '#FEF0EC', color: '#C94A28' }
                  }
                >
                  {details.isOpenNow ? '営業中' : '営業時間外'}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-start justify-between gap-2">
            <h2
              className="text-2xl font-bold leading-tight flex-1"
              style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", Georgia, serif' }}
            >
              {facility.name}
            </h2>
            <div className="flex items-center gap-2 shrink-0 mt-0.5">
              <button
                onClick={() => {
                  toggle(id ?? '');
                  haptic(10);
                  setToastMsg(isFavorite(id ?? '') ? 'お気に入りを解除しました' : 'お気に入りに追加しました');
                }}
                className="w-9 h-9 flex items-center justify-center rounded-full transition-all"
                style={{ background: isFavorite(id ?? '') ? '#FEF0EC' : '#F6F2EC' }}
                aria-label="お気に入り"
              >
                <IconHeart size={17} color={isFavorite(id ?? '') ? '#E85D3A' : '#A89880'} filled={isFavorite(id ?? '')} sw={2} />
              </button>
              <button
                onClick={handleShare}
                className="w-9 h-9 flex items-center justify-center rounded-full transition-all"
                style={{ background: '#EEF4F0', color: '#2D6A42' }}
                aria-label="シェア"
              >
                <IconShare size={16} color="#2D6A42" sw={2} />
              </button>
            </div>
          </div>

          {details?.rating && (
            <div className="flex items-center gap-2">
              <StarRating rating={details.rating} />
              <span className="text-sm font-bold" style={{ color: '#1B3828' }}>{details.rating.toFixed(1)}</span>
              {details.userRatingsTotal && (
                <span className="text-xs" style={{ color: '#A89880' }}>（{details.userRatingsTotal.toLocaleString()}件）</span>
              )}
            </div>
          )}

          <p className="text-sm" style={{ color: '#7A6E60' }}>{facility.address}</p>
          <p className="text-sm leading-relaxed" style={{ color: '#5A5048' }}>{facility.description}</p>

          <div className="flex gap-2 mt-1 flex-wrap">
            {details?.phone && (
              <a
                href={`tel:${details.phone}`}
                className="flex items-center gap-1.5 text-sm font-semibold px-3.5 py-2 rounded-xl"
                style={{ background: '#EEF4F0', color: '#2D6A42' }}
              >
                <IconPhone size={14} color="#2D6A42" sw={2} />
                {details.phone}
              </a>
            )}
            {details?.website && (
              <a
                href={details.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm font-semibold px-3.5 py-2 rounded-xl"
                style={{ background: '#EEF4F0', color: '#2D6A42' }}
              >
                <IconGlobe size={14} color="#2D6A42" sw={2} />
                ウェブサイト
              </a>
            )}
          </div>
        </div>

        {/* 営業時間 */}
        {details?.openingHours && (
          <div style={sectionStyle} className="flex flex-col gap-2">
            <h3
              className="font-bold text-base flex items-center gap-2"
              style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", Georgia, serif' }}
            >
              <IconClock size={16} color="#A89880" sw={2} />
              営業時間
            </h3>
            {details.openingHours.map((line, i) => (
              <p key={i} className="text-sm" style={{ color: '#5A5048' }}>{line}</p>
            ))}
          </div>
        )}

        {/* 地図 */}
        <div style={{ background: '#FDFAF6', borderRadius: '20px', border: '1px solid #EDE6DA', overflow: 'hidden' }}>
          {osmEmbed && (
            <iframe src={osmEmbed} width="100%" height="200" className="block border-0" title="地図" />
          )}
          <div className="p-3">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 font-semibold rounded-xl py-3 text-sm transition-all"
              style={{ background: '#1B3828', color: '#F6F2EC' }}
            >
              <IconNavigation size={15} color="#4A8C5C" sw={2} />
              Google Mapsで開く
            </a>
          </div>
        </div>

        {/* 子連れ設備 */}
        <AmenitiesSection amenities={amenities} onSave={saveAmenities} />

        {/* 混雑状況 */}
        <div style={sectionStyle} className="flex flex-col gap-3">
          <h3
            className="font-bold text-base"
            style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", Georgia, serif' }}
          >
            現在の混雑状況
          </h3>
          {latestReport ? (
            <div className="flex flex-col gap-2">
              <CrowdBadge level={latestReport.level} size="lg" />
              {latestReport.comment && (
                <p
                  className="text-sm leading-relaxed rounded-xl p-3 flex items-start gap-2"
                  style={{ background: '#F6F2EC', color: '#5A5048' }}
                >
                  <IconMessage size={14} color="#A89880" sw={2} className="shrink-0 mt-0.5" />
                  {latestReport.comment}
                </p>
              )}
            </div>
          ) : details?.crowdLevel ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <CrowdBadge level={details.crowdLevel as 1|2|3|4|5} size="lg" />
                <span className="text-xs font-medium px-2 py-1 rounded-full" style={{ background: '#F6F2EC', color: '#A89880' }}>
                  時間帯から推定
                </span>
              </div>
              <p className="text-xs" style={{ color: '#A89880' }}>
                まだ投稿がありません。実際に行った方の投稿が優先表示されます。
              </p>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-sm" style={{ color: '#A89880' }}>まだ情報がありません</p>
              <p className="text-xs mt-1" style={{ color: '#C8BAA5' }}>最初の投稿者になりませんか？</p>
            </div>
          )}
        </div>

        {/* 今日行った！ボタン */}
        <button
          onClick={() => setShowDiaryModal(true)}
          className="w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2"
          style={{
            background: 'linear-gradient(135deg, #E85D3A 0%, #EF8060 100%)',
            color: 'white',
            boxShadow: '0 4px 16px rgba(232,93,58,0.3)',
          }}
        >
          <IconBookOpen size={16} color="rgba(255,255,255,0.7)" sw={2} />
          今日ここに行った！記録する
        </button>

        {showDiaryModal && (
          <DiaryEntryModal
            prefillFacilityId={id}
            prefillFacilityName={facility.name}
            prefillFacilityCategory={facility.category as FacilityCategory}
            onClose={() => setShowDiaryModal(false)}
            onSaved={() => setToastMsg('おでかけを記録しました')}
          />
        )}

        {/* 投稿フォーム */}
        <CrowdingForm onSubmit={addReport} />

        {/* 最近の投稿 */}
        {reports.length > 0 && (
          <div className="flex flex-col gap-3">
            <h3
              className="font-bold text-lg"
              style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", Georgia, serif' }}
            >
              最近の投稿
            </h3>
            {reports.map(r => (
              <ReportItem key={r.id} report={r} />
            ))}
          </div>
        )}

        {/* パパ・ママの口コミ */}
        <ParentReviewSection facilityId={id ?? ''} />

        {/* Googleの口コミ */}
        {details?.reviews && details.reviews.length > 0 && (
          <div className="flex flex-col gap-3">
            <h3
              className="font-bold text-lg"
              style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", Georgia, serif' }}
            >
              Googleの口コミ
            </h3>
            {details.reviews.map((review, i) => (
              <div key={i} style={sectionStyle} className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  {review.photoUrl && (
                    <img src={review.photoUrl} alt={review.authorName} className="w-8 h-8 rounded-full object-cover shrink-0" />
                  )}
                  <div>
                    <p className="text-sm font-bold" style={{ color: '#1B3828' }}>{review.authorName}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <StarRating rating={review.rating} />
                      <span className="text-xs" style={{ color: '#A89880' }}>{review.relativeTime}</span>
                    </div>
                  </div>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: '#5A5048' }}>{review.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
