import { useState } from 'react';
import type { FacilityAmenities } from '../types';
import { IconNursing, IconBaby, IconStroller, IconSeat, IconWifi, IconParking, IconCheck } from './Icons';

interface Props {
  amenities: FacilityAmenities | null;
  onSave: (values: Omit<FacilityAmenities, 'id' | 'facility_id'>) => Promise<void>;
}

type AmenityKey = keyof Omit<FacilityAmenities, 'id' | 'facility_id'>;

const AMENITY_ITEMS: { key: AmenityKey; label: string; Icon: typeof IconNursing }[] = [
  { key: 'nursing_room',    label: '授乳室',       Icon: IconNursing  },
  { key: 'diaper_changing', label: 'おむつ替え台', Icon: IconBaby     },
  { key: 'stroller_ok',    label: 'ベビーカーOK', Icon: IconStroller },
  { key: 'kids_chair',     label: 'キッズ椅子',   Icon: IconSeat     },
  { key: 'free_wifi',      label: '無料Wi-Fi',    Icon: IconWifi     },
  { key: 'parking',        label: '駐車場あり',   Icon: IconParking  },
];

const EMPTY_DRAFT: Omit<FacilityAmenities, 'id' | 'facility_id'> = {
  nursing_room: false, diaper_changing: false, stroller_ok: false,
  kids_chair: false, free_wifi: false, parking: false,
};

export default function AmenitiesSection({ amenities, onSave }: Props) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Omit<FacilityAmenities, 'id' | 'facility_id'>>(EMPTY_DRAFT);

  const startEdit = () => {
    setDraft({
      nursing_room:    amenities?.nursing_room    ?? false,
      diaper_changing: amenities?.diaper_changing ?? false,
      stroller_ok:     amenities?.stroller_ok     ?? false,
      kids_chair:      amenities?.kids_chair      ?? false,
      free_wifi:       amenities?.free_wifi       ?? false,
      parking:         amenities?.parking         ?? false,
    });
    setEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    await onSave(draft);
    setSaving(false);
    setEditing(false);
  };

  const confirmedItems = AMENITY_ITEMS.filter(a => amenities?.[a.key]);

  return (
    <div
      style={{
        background: '#FDFAF6',
        borderRadius: '20px',
        border: '1px solid #EDE6DA',
        padding: '18px 20px',
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-base" style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", serif' }}>
          子連れ設備
        </h3>
        {!editing && (
          <button
            onClick={startEdit}
            className="text-xs font-semibold px-3 py-1.5 rounded-full"
            style={{ background: '#EEF4F0', color: '#2D6A42' }}
          >
            {amenities !== null ? '編集する' : '情報を追加'}
          </button>
        )}
      </div>

      {!editing && (
        confirmedItems.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {confirmedItems.map(a => (
              <span
                key={a.key}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full"
                style={{ background: '#EEF4F0', color: '#2D6A42' }}
              >
                <a.Icon size={13} color="#2D6A42" sw={2} />
                {a.label}
              </span>
            ))}
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-sm" style={{ color: '#A89880' }}>まだ情報がありません</p>
            <p className="text-xs mt-1" style={{ color: '#C8BAA5' }}>最初の投稿者になりませんか？</p>
          </div>
        )
      )}

      {editing && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            {AMENITY_ITEMS.map(a => (
              <button
                key={a.key}
                onClick={() => setDraft(d => ({ ...d, [a.key]: !d[a.key] }))}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all"
                style={{
                  background: draft[a.key] ? '#EEF4F0' : '#F6F2EC',
                  border: `2px solid ${draft[a.key] ? '#4A8C5C' : '#DDD4C4'}`,
                  color: draft[a.key] ? '#2D6A42' : '#A89880',
                }}
              >
                <a.Icon size={15} color={draft[a.key] ? '#2D6A42' : '#A89880'} sw={2} />
                {a.label}
                {draft[a.key] && <IconCheck size={13} color="#2D6A42" sw={2.5} className="ml-auto" />}
              </button>
            ))}
          </div>
          <div className="flex gap-2 mt-1">
            <button
              onClick={() => setEditing(false)}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
              style={{ border: '1.5px solid #DDD4C4', color: '#7A6E60', background: 'transparent' }}
            >
              キャンセル
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold"
              style={{ background: '#1B3828', color: '#F6F2EC' }}
            >
              {saving ? '保存中...' : '保存する'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
