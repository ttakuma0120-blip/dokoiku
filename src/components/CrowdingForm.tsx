import { useState } from 'react';
import { CROWD_LEVELS } from '../types';
import type { CrowdingReport } from '../types';

interface Props {
  onSubmit: (level: CrowdingReport['level'], comment: string) => void;
}

const LEVEL_STYLES: Record<number, { bg: string; border: string; text: string; dot: string; activeBg: string }> = {
  1: { bg: '#F6F2EC', border: '#DDD4C4', text: '#7A6E60', dot: '#4A8C5C', activeBg: '#EEF4F0' },
  2: { bg: '#F6F2EC', border: '#DDD4C4', text: '#7A6E60', dot: '#4A8C5C', activeBg: '#E8F3EC' },
  3: { bg: '#F6F2EC', border: '#DDD4C4', text: '#7A6E60', dot: '#D97706', activeBg: '#FEF4E8' },
  4: { bg: '#F6F2EC', border: '#DDD4C4', text: '#7A6E60', dot: '#E85D3A', activeBg: '#FEF0EC' },
  5: { bg: '#F6F2EC', border: '#DDD4C4', text: '#7A6E60', dot: '#DC2626', activeBg: '#FDECEA' },
};

export default function CrowdingForm({ onSubmit }: Props) {
  const [selected, setSelected] = useState<CrowdingReport['level'] | null>(null);
  const [comment, setComment] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = () => {
    if (!selected) return;
    onSubmit(selected, comment.trim());
    setDone(true);
    setTimeout(() => {
      setDone(false);
      setSelected(null);
      setComment('');
    }, 2000);
  };

  if (done) {
    return (
      <div
        className="flex flex-col items-center gap-3 py-8"
        style={{ background: '#EEF4F0', borderRadius: '20px', border: '1px solid #D4E6D8' }}
      >
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center"
          style={{ background: '#2D6A42' }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <div className="text-center">
          <p className="font-bold text-base" style={{ color: '#1B3828' }}>投稿しました</p>
          <p className="text-sm mt-0.5" style={{ color: '#4A8C5C' }}>ありがとうございます</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col gap-4"
      style={{
        background: '#FDFAF6',
        borderRadius: '20px',
        border: '1px solid #EDE6DA',
        padding: '20px',
      }}
    >
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-base" style={{ color: '#1B3828' }}>今の混雑度を投稿</h3>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full" style={{ background: '#FEF4F0', color: '#E85D3A' }}>
          匿名投稿
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {CROWD_LEVELS.map((item) => {
          const s = LEVEL_STYLES[item.level] ?? LEVEL_STYLES[3];
          const isSelected = selected === item.level;
          return (
            <button
              key={item.level}
              onClick={() => setSelected(item.level as CrowdingReport['level'])}
              className="flex flex-col items-center gap-1.5 py-3 rounded-xl text-xs font-semibold transition-all"
              style={{
                background: isSelected ? s.activeBg : s.bg,
                border: `2px solid ${isSelected ? s.dot : s.border}`,
                color: isSelected ? s.dot : s.text,
                transform: isSelected ? 'scale(1.04)' : 'scale(1)',
              }}
            >
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: s.dot, opacity: isSelected ? 1 : 0.5 }}
              />
              <span className="leading-tight text-center">{item.label}</span>
            </button>
          );
        })}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder={"コメント（任意）\n例：ベビーカーOK、授乳室すいてる"}
        rows={3}
        className="w-full text-sm resize-none focus:outline-none"
        style={{
          background: '#F6F2EC',
          border: '1.5px solid #DDD4C4',
          borderRadius: '12px',
          padding: '12px',
          color: '#1B3828',
          lineHeight: '1.6',
          fontFamily: 'inherit',
        }}
        onFocus={e => { e.currentTarget.style.borderColor = '#4A8C5C'; }}
        onBlur={e => { e.currentTarget.style.borderColor = '#DDD4C4'; }}
      />

      <button
        onClick={handleSubmit}
        disabled={!selected}
        className="w-full py-3.5 rounded-xl text-sm font-bold transition-all"
        style={selected
          ? { background: '#1B3828', color: '#F6F2EC', cursor: 'pointer' }
          : { background: '#EDE6DA', color: '#A89880', cursor: 'not-allowed' }
        }
      >
        投稿する
      </button>
    </div>
  );
}
