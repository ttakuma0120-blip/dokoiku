import { useState, useEffect } from 'react';
import type { FacilityCategory, DiaryEntry } from '../types';
import { DIARY_REACTIONS } from '../types';
import { useDiary } from '../lib/store';
import { IconBookOpen, IconX, FaceFrown, FaceMeh, FaceNeutral, FaceSmile, FaceGrin } from './Icons';

interface Props {
  prefillFacilityId?: string;
  prefillFacilityName?: string;
  prefillFacilityCategory?: FacilityCategory;
  onClose: () => void;
  onSaved?: () => void;
}

const FACE_COMPONENTS = [FaceFrown, FaceMeh, FaceNeutral, FaceSmile, FaceGrin];

const today = () => new Date().toISOString().slice(0, 10);

export default function DiaryEntryModal({
  prefillFacilityId,
  prefillFacilityName,
  prefillFacilityCategory,
  onClose,
  onSaved,
}: Props) {
  const { addEntry } = useDiary();
  const [facilityName, setFacilityName] = useState(prefillFacilityName ?? '');
  const [date, setDate] = useState(today());
  const [reaction, setReaction] = useState<DiaryEntry['reaction']>(4);
  const [memo, setMemo] = useState('');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleSave = () => {
    if (!facilityName.trim()) return;
    addEntry({
      facilityId: prefillFacilityId ?? null,
      facilityName: facilityName.trim(),
      facilityCategory: prefillFacilityCategory ?? null,
      date,
      reaction,
      memo: memo.trim(),
    });
    onSaved?.();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgba(18,42,28,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-lg flex flex-col modal-slide-up"
        style={{ background: '#F6F2EC', borderRadius: '28px 28px 0 0', maxHeight: '90svh' }}
      >
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div style={{ width: '36px', height: '4px', borderRadius: '2px', background: '#DDD4C4' }} />
        </div>

        <div
          className="px-5 py-4 shrink-0"
          style={{
            background: 'linear-gradient(135deg, #1B3828 0%, #2D6A42 100%)',
            borderRadius: '20px 20px 0 0',
            margin: '0 4px',
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <IconBookOpen size={18} color="#4A8C5C" sw={2} />
                <h2 className="text-lg font-bold" style={{ color: '#F6F2EC', fontFamily: '"Shippori Mincho", serif' }}>
                  おでかけを記録する
                </h2>
              </div>
              <p className="text-xs mt-0.5" style={{ color: '#4A8C5C' }}>
                今日の思い出を残しましょう
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full"
              style={{ background: 'rgba(255,255,255,0.1)' }}
            >
              <IconX size={15} color="#EDE6DA" sw={2.5} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 px-4 py-5 flex flex-col gap-5">
          {/* 施設名 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold" style={{ color: '#7A6E60' }}>どこに行った？</label>
            <input
              type="text"
              value={facilityName}
              onChange={e => setFacilityName(e.target.value)}
              placeholder="施設名を入力"
              readOnly={!!prefillFacilityName}
              className="w-full px-4 py-3 text-sm focus:outline-none"
              style={{
                background: prefillFacilityName ? '#EEF4F0' : '#FDFAF6',
                border: `1.5px solid ${prefillFacilityName ? '#D4E6D8' : '#DDD4C4'}`,
                borderRadius: '14px',
                color: '#1B3828',
                fontFamily: 'inherit',
              }}
              onFocus={e => { if (!prefillFacilityName) e.currentTarget.style.borderColor = '#4A8C5C'; }}
              onBlur={e => { if (!prefillFacilityName) e.currentTarget.style.borderColor = '#DDD4C4'; }}
            />
          </div>

          {/* 日付 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold" style={{ color: '#7A6E60' }}>いつ行った？</label>
            <input
              type="date"
              value={date}
              max={today()}
              onChange={e => setDate(e.target.value)}
              className="w-full px-4 py-3 text-sm focus:outline-none"
              style={{
                background: '#FDFAF6',
                border: '1.5px solid #DDD4C4',
                borderRadius: '14px',
                color: '#1B3828',
                fontFamily: 'inherit',
              }}
              onFocus={e => { e.currentTarget.style.borderColor = '#4A8C5C'; }}
              onBlur={e => { e.currentTarget.style.borderColor = '#DDD4C4'; }}
            />
          </div>

          {/* 子どもの反応 */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold" style={{ color: '#7A6E60' }}>子どもの反応は？</label>
            <div className="grid grid-cols-5 gap-2">
              {DIARY_REACTIONS.map((r, idx) => {
                const FaceIcon = FACE_COMPONENTS[idx];
                const active = reaction === r.level;
                return (
                  <button
                    key={r.level}
                    onClick={() => setReaction(r.level)}
                    className="flex flex-col items-center gap-1.5 py-3 rounded-2xl transition-all"
                    style={{
                      background: active ? r.bgColor : '#FDFAF6',
                      border: `1.5px solid ${active ? r.color : '#DDD4C4'}`,
                      transform: active ? 'scale(1.06)' : 'scale(1)',
                      transition: 'all 0.15s cubic-bezier(0.34,1.56,0.64,1)',
                    }}
                  >
                    <FaceIcon size={32} color={r.color} bgColor={active ? r.bgColor : '#F0EBE3'} />
                    <span
                      className="text-center font-semibold"
                      style={{ fontSize: '9px', color: active ? r.color : '#A89880', lineHeight: '1.2' }}
                    >
                      {r.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* メモ */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold" style={{ color: '#7A6E60' }}>メモ（任意）</label>
            <textarea
              value={memo}
              onChange={e => setMemo(e.target.value)}
              placeholder="子どもの様子、気づいたこと、次回のメモなど"
              rows={3}
              className="w-full text-sm resize-none focus:outline-none"
              style={{
                background: '#FDFAF6',
                border: '1.5px solid #DDD4C4',
                borderRadius: '14px',
                padding: '12px 14px',
                color: '#1B3828',
                fontFamily: 'inherit',
                lineHeight: '1.6',
              }}
              onFocus={e => { e.currentTarget.style.borderColor = '#4A8C5C'; }}
              onBlur={e => { e.currentTarget.style.borderColor = '#DDD4C4'; }}
            />
          </div>

          {/* 保存ボタン */}
          <button
            onClick={handleSave}
            disabled={!facilityName.trim()}
            className="w-full py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2"
            style={{
              background: facilityName.trim()
                ? 'linear-gradient(135deg, #1B3828 0%, #2D6A42 100%)'
                : '#DDD4C4',
              color: facilityName.trim() ? '#F6F2EC' : '#A89880',
              transition: 'all 0.2s',
            }}
          >
            <IconBookOpen size={16} color={facilityName.trim() ? '#4A8C5C' : '#A89880'} sw={2} />
            記録を保存する
          </button>

          <div style={{ height: '8px' }} />
        </div>
      </div>
    </div>
  );
}
