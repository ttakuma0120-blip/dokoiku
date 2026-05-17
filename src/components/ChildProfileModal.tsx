import { useState, useEffect } from 'react';
import type { ChildProfile } from '../types';

interface Props {
  initial: ChildProfile | null;
  onSave: (p: ChildProfile) => void;
  onClose: () => void;
}

export default function ChildProfileModal({ initial, onSave, onClose }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [birthday, setBirthday] = useState(initial?.birthday ?? '');
  const [error, setError] = useState('');

  // Prevent body scroll while modal open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleSave = () => {
    if (!birthday) { setError('生年月日を入力してください'); return; }
    const born = new Date(birthday);
    if (isNaN(born.getTime())) { setError('正しい日付を入力してください'); return; }
    if (born > new Date()) { setError('未来の日付は入力できません'); return; }
    onSave({ name: name.trim() || 'お子さん', birthday });
    onClose();
  };

  const today = new Date().toISOString().split('T')[0];
  const minDate = new Date();
  minDate.setFullYear(minDate.getFullYear() - 12);
  const minDateStr = minDate.toISOString().split('T')[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgba(27,56,40,0.5)', backdropFilter: 'blur(2px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-lg flex flex-col gap-5"
        style={{
          background: '#FDFAF6',
          borderRadius: '24px 24px 0 0',
          padding: '28px 24px 40px',
          animation: 'slideUp 0.25s ease-out',
        }}
      >
        {/* ハンドル */}
        <div className="flex justify-center -mt-2 mb-1">
          <div style={{ width: '36px', height: '4px', borderRadius: '2px', background: '#DDD4C4' }} />
        </div>

        <div>
          <h2 className="text-xl font-bold" style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", serif' }}>
            お子さんのプロフィール
          </h2>
          <p className="text-sm mt-1" style={{ color: '#7A6E60' }}>
            月齢に合った施設を優先表示します
          </p>
        </div>

        {/* 名前 */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold" style={{ color: '#5A5048' }}>
            お名前（任意）
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="はなちゃん"
            maxLength={20}
            className="w-full px-4 py-3 text-sm focus:outline-none"
            style={{
              background: '#F6F2EC',
              border: '1.5px solid #DDD4C4',
              borderRadius: '12px',
              color: '#1B3828',
              fontFamily: 'inherit',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = '#4A8C5C'; }}
            onBlur={e => { e.currentTarget.style.borderColor = '#DDD4C4'; }}
          />
        </div>

        {/* 生年月日 */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold" style={{ color: '#5A5048' }}>
            生年月日 <span style={{ color: '#E85D3A' }}>*</span>
          </label>
          <input
            type="date"
            value={birthday}
            onChange={e => { setBirthday(e.target.value); setError(''); }}
            min={minDateStr}
            max={today}
            className="w-full px-4 py-3 text-sm focus:outline-none"
            style={{
              background: '#F6F2EC',
              border: `1.5px solid ${error ? '#E85D3A' : '#DDD4C4'}`,
              borderRadius: '12px',
              color: birthday ? '#1B3828' : '#A89880',
              fontFamily: 'inherit',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = '#4A8C5C'; }}
            onBlur={e => { e.currentTarget.style.borderColor = error ? '#E85D3A' : '#DDD4C4'; }}
          />
          {error && <p className="text-xs" style={{ color: '#E85D3A' }}>{error}</p>}
        </div>

        {/* ボタン */}
        <div className="flex gap-3 mt-1">
          <button
            onClick={onClose}
            className="flex-1 py-3.5 rounded-xl text-sm font-semibold"
            style={{ border: '1.5px solid #DDD4C4', color: '#7A6E60', background: 'transparent' }}
          >
            キャンセル
          </button>
          <button
            onClick={handleSave}
            className="flex-[2] py-3.5 rounded-xl text-sm font-bold"
            style={{ background: '#1B3828', color: '#F6F2EC' }}
          >
            保存する
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
      `}</style>
    </div>
  );
}
