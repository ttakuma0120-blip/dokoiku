import { useState } from 'react';
import { PARENT_REVIEW_TAGS, AGE_GROUPS } from '../types';
import type { AgeGroup } from '../types';
import { useChildProfile } from '../lib/store';
import { IconCheck } from './Icons';

interface Props {
  onSubmit: (childAgeMonths: number, tags: string[], comment: string) => Promise<void>;
  onClose: () => void;
}

function ageGroupToDefaultMonths(g: AgeGroup): number {
  return g === 'baby' ? 6 : g === 'toddler' ? 24 : g === 'preschool' ? 48 : 84;
}

const TAG_CATEGORIES = ['反応', '安全', '設備', 'スタッフ', '混雑', '天気'];

export default function ParentReviewForm({ onSubmit, onClose }: Props) {
  const { ageGroup: profileAgeGroup, ageMonths: profileAgeMonths } = useChildProfile();
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<AgeGroup>(profileAgeGroup ?? 'toddler');
  const [customMonths, setCustomMonths] = useState<number | null>(profileAgeMonths);
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const toggleTag = (key: string) => {
    setSelectedTags(prev => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const ageMonthsToSubmit = customMonths ?? ageGroupToDefaultMonths(selectedAgeGroup);

  const handleSubmit = async () => {
    if (selectedTags.size === 0) return;
    setSubmitting(true);
    await onSubmit(ageMonthsToSubmit, Array.from(selectedTags), comment.trim());
    setSubmitting(false);
    setDone(true);
    setTimeout(() => { setDone(false); onClose(); }, 1800);
  };

  if (done) {
    return (
      <div className="flex flex-col items-center gap-3 py-10">
        <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: '#EEF4F0' }}>
          <IconCheck size={26} color="#2D6A42" sw={2.5} />
        </div>
        <div className="text-center">
          <p className="font-bold text-base" style={{ color: '#1B3828' }}>投稿しました</p>
          <p className="text-sm mt-0.5" style={{ color: '#4A8C5C' }}>ありがとうございます</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* 年齢 */}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-bold" style={{ color: '#1B3828' }}>訪問時のお子さんの年齢</p>
        <div className="grid grid-cols-4 gap-1.5">
          {AGE_GROUPS.map(g => (
            <button
              key={g.value}
              onClick={() => { setSelectedAgeGroup(g.value); setCustomMonths(null); }}
              className="py-2.5 rounded-xl text-xs font-semibold transition-all"
              style={selectedAgeGroup === g.value
                ? { background: '#1B3828', color: '#F6F2EC' }
                : { background: '#F6F2EC', border: '1.5px solid #DDD4C4', color: '#7A6E60' }
              }
            >
              {g.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs" style={{ color: '#A89880' }}>より細かく：</span>
          <input
            type="number"
            min={0}
            max={144}
            placeholder="例: 14"
            value={customMonths ?? ''}
            onChange={e => {
              const v = parseInt(e.target.value);
              if (!isNaN(v) && v >= 0 && v <= 144) {
                setCustomMonths(v);
                const g: AgeGroup = v < 12 ? 'baby' : v < 36 ? 'toddler' : v < 72 ? 'preschool' : 'school';
                setSelectedAgeGroup(g);
              } else if (e.target.value === '') {
                setCustomMonths(null);
              }
            }}
            className="w-24 px-3 py-1.5 text-sm text-center focus:outline-none"
            style={{ background: '#F6F2EC', border: '1.5px solid #DDD4C4', borderRadius: '10px', color: '#1B3828' }}
          />
          <span className="text-xs" style={{ color: '#A89880' }}>ヶ月</span>
          {customMonths !== null && (
            <span className="text-xs font-semibold" style={{ color: '#4A8C5C' }}>
              ({Math.floor(customMonths / 12) > 0 ? `${Math.floor(customMonths / 12)}歳` : ''}{customMonths % 12 > 0 ? `${customMonths % 12}ヶ月` : ''})
            </span>
          )}
        </div>
      </div>

      {/* タグ */}
      <div className="flex flex-col gap-3">
        <p className="text-sm font-bold" style={{ color: '#1B3828' }}>
          当てはまるものをすべて選択
          <span className="ml-2 text-xs font-normal" style={{ color: '#A89880' }}>（1つ以上必須）</span>
        </p>
        {TAG_CATEGORIES.map(cat => {
          const tags = PARENT_REVIEW_TAGS.filter(t => t.cat === cat);
          return (
            <div key={cat} className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold tracking-wider" style={{ color: '#A89880' }}>{cat}</span>
              <div className="flex flex-wrap gap-1.5">
                {tags.map(tag => {
                  const active = selectedTags.has(tag.key);
                  return (
                    <button
                      key={tag.key}
                      onClick={() => toggleTag(tag.key)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
                      style={active
                        ? { background: '#1B3828', color: '#F6F2EC' }
                        : { background: '#F6F2EC', border: '1.5px solid #DDD4C4', color: '#5A5048' }
                      }
                    >
                      {active && <IconCheck size={11} color="#4A8C5C" sw={3} />}
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* コメント */}
      <div className="flex flex-col gap-1.5">
        <p className="text-sm font-bold" style={{ color: '#1B3828' }}>
          コメント <span className="text-xs font-normal" style={{ color: '#A89880' }}>（任意）</span>
        </p>
        <textarea
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="例：ハイハイができるスペースがあって助かりました。授乳室も広くて清潔でした。"
          rows={3}
          maxLength={300}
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
        <p className="text-xs text-right" style={{ color: '#C8BAA5' }}>{comment.length}/300</p>
      </div>

      {/* ボタン */}
      <div className="flex gap-3">
        <button
          onClick={onClose}
          className="flex-1 py-3.5 rounded-xl text-sm font-semibold"
          style={{ border: '1.5px solid #DDD4C4', color: '#7A6E60', background: 'transparent' }}
        >
          キャンセル
        </button>
        <button
          onClick={handleSubmit}
          disabled={selectedTags.size === 0 || submitting}
          className="flex-[2] py-3.5 rounded-xl text-sm font-bold transition-all"
          style={selectedTags.size > 0
            ? { background: '#1B3828', color: '#F6F2EC' }
            : { background: '#EDE6DA', color: '#A89880', cursor: 'not-allowed' }
          }
        >
          {submitting ? '投稿中...' : `投稿する（${selectedTags.size}個選択中）`}
        </button>
      </div>
    </div>
  );
}
