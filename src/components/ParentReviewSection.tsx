import { useState } from 'react';
import { PARENT_REVIEW_TAGS, AGE_GROUPS } from '../types';
import { useParentReviews } from '../lib/store';
import ParentReviewForm from './ParentReviewForm';
import { IconPlus, IconPencil } from './Icons';

interface Props {
  facilityId: string;
}

function monthsToLabel(m: number): string {
  if (m < 12) return `${m}ヶ月`;
  const y = Math.floor(m / 12);
  const rem = m % 12;
  return rem > 0 ? `${y}歳${rem}ヶ月` : `${y}歳`;
}

const sectionStyle: React.CSSProperties = {
  background: '#FDFAF6',
  borderRadius: '20px',
  border: '1px solid #EDE6DA',
  padding: '18px 20px',
};

export default function ParentReviewSection({ facilityId }: Props) {
  const { reviews, loading, addReview, tagCounts, ageDistribution } = useParentReviews(facilityId);
  const [showForm, setShowForm] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const totalReviews = reviews.length;
  const totalAgeVisits = Object.values(ageDistribution).reduce((a, b) => a + b, 0);

  const sortedTags = PARENT_REVIEW_TAGS
    .filter(t => tagCounts[t.key] > 0)
    .sort((a, b) => (tagCounts[b.key] ?? 0) - (tagCounts[a.key] ?? 0));

  const visibleReviews = expanded ? reviews : reviews.slice(0, 3);

  if (loading) return null;

  return (
    <div className="flex flex-col gap-3">
      <div style={sectionStyle} className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h3
              className="font-bold text-base"
              style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", Georgia, serif' }}
            >
              パパ・ママの口コミ
            </h3>
            <p className="text-xs mt-0.5" style={{ color: '#A89880' }}>
              {totalReviews > 0 ? `${totalReviews}件の投稿` : '投稿がまだありません'}
            </p>
          </div>
          <button
            onClick={() => setShowForm(v => !v)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold"
            style={{ background: '#1B3828', color: '#F6F2EC' }}
          >
            <IconPlus size={13} color="#4A8C5C" sw={2.5} />
            投稿する
          </button>
        </div>

        {sortedTags.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold tracking-wider" style={{ color: '#A89880' }}>よく挙がるポイント</p>
            <div className="flex flex-wrap gap-1.5">
              {sortedTags.map(tag => (
                <span
                  key={tag.key}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold"
                  style={{ background: '#EEF4F0', color: '#2D6A42' }}
                >
                  {tag.label}
                  <span className="font-bold ml-0.5" style={{ color: '#4A8C5C', fontSize: '11px' }}>
                    {tagCounts[tag.key]}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        {totalAgeVisits > 0 && (
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-semibold tracking-wider" style={{ color: '#A89880' }}>訪問時の年齢分布</p>
            <div className="flex gap-1.5">
              {AGE_GROUPS.map(g => {
                const count = ageDistribution[g.value];
                const pct = totalAgeVisits > 0 ? Math.round((count / totalAgeVisits) * 100) : 0;
                if (count === 0) return null;
                return (
                  <div key={g.value} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full rounded-full" style={{ height: '6px', background: '#EDE6DA', overflow: 'hidden' }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: '#4A8C5C', transition: 'width 0.6s ease' }} />
                    </div>
                    <span className="text-xs font-semibold" style={{ color: '#5A5048' }}>{g.label}</span>
                    <span className="text-xs" style={{ color: '#A89880' }}>{count}件</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <div style={sectionStyle}>
          <ParentReviewForm onSubmit={addReview} onClose={() => setShowForm(false)} />
        </div>
      )}

      {!showForm && reviews.length === 0 && (
        <div className="text-center py-8 flex flex-col items-center gap-2" style={sectionStyle}>
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: '#EEF4F0' }}
          >
            <IconPencil size={20} color="#4A8C5C" sw={2} />
          </div>
          <p className="text-sm" style={{ color: '#7A6E60' }}>最初の口コミを書いてみましょう</p>
          <p className="text-xs" style={{ color: '#A89880' }}>他の家族に役立つ情報をシェアしよう</p>
        </div>
      )}

      {reviews.length > 0 && (
        <div className="flex flex-col gap-2.5">
          {visibleReviews.map(r => (
            <div key={r.id} className="flex flex-col gap-2.5" style={sectionStyle}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: '#EEF4F0', color: '#2D6A42' }}>
                    {monthsToLabel(r.child_age_months)}
                  </span>
                  <span className="text-xs" style={{ color: '#A89880' }}>
                    {(() => {
                      const diff = Math.floor((Date.now() - new Date(r.created_at).getTime()) / 60000);
                      if (diff < 60) return `${diff}分前`;
                      const h = Math.floor(diff / 60);
                      if (h < 24) return `${h}時間前`;
                      return `${Math.floor(h / 24)}日前`;
                    })()}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {r.tags.map(key => {
                  const tag = PARENT_REVIEW_TAGS.find(t => t.key === key);
                  return tag ? (
                    <span key={key} className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ background: '#F6F2EC', border: '1px solid #DDD4C4', color: '#5A5048' }}>
                      {tag.label}
                    </span>
                  ) : null;
                })}
              </div>
              {r.comment && <p className="text-sm leading-relaxed" style={{ color: '#5A5048' }}>{r.comment}</p>}
            </div>
          ))}

          {reviews.length > 3 && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="w-full py-3 rounded-xl text-sm font-semibold"
              style={{ background: '#F6F2EC', border: '1.5px solid #DDD4C4', color: '#5A5048' }}
            >
              {expanded ? '折りたたむ' : `他${reviews.length - 3}件を見る`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
