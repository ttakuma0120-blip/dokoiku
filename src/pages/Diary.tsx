import { useState } from 'react';
import Header from '../components/Header';
import DiaryEntryModal from '../components/DiaryEntryModal';
import DiaryHeatmap from '../components/DiaryHeatmap';
import { useDiary } from '../lib/store';
import { DIARY_REACTIONS, CATEGORY_LABELS } from '../types';
import type { DiaryEntry } from '../types';
import { FaceFrown, FaceMeh, FaceNeutral, FaceSmile, FaceGrin, IconBookOpen, IconPlus, IconTrash } from '../components/Icons';

const FACE_COMPONENTS = [FaceFrown, FaceMeh, FaceNeutral, FaceSmile, FaceGrin];

const CAT_ICONS: Record<string, typeof IconBookOpen> = {};

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' });
}

function formatMonth(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long' });
}

function groupByMonth(entries: DiaryEntry[]): { month: string; entries: DiaryEntry[] }[] {
  const map = new Map<string, DiaryEntry[]>();
  for (const e of entries) {
    const key = e.date.slice(0, 7);
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(e);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([, entries]) => ({
      month: formatMonth(entries[0].date),
      entries: entries.sort((a, b) => b.date.localeCompare(a.date)),
    }));
}

void CAT_ICONS;

export default function Diary() {
  const { entries, deleteEntry } = useDiary();
  const [showModal, setShowModal] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const grouped = groupByMonth(entries);

  const thisMonth = new Date().toISOString().slice(0, 7);
  const totalCount = entries.length;

  return (
    <div className="page-enter" style={{ minHeight: '100svh', background: '#F6F2EC' }}>
      <Header title="おでかけ日記" />

      <div className="max-w-lg mx-auto px-4 pt-5 pb-32 flex flex-col gap-5">

        {/* 統計カード */}
        <div
          className="rounded-2xl px-5 py-4 flex items-center justify-between"
          style={{ background: 'linear-gradient(135deg, #1B3828 0%, #2D6A42 100%)' }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: '#4A8C5C' }}>今月のおでかけ</p>
            <p className="text-3xl font-black mt-0.5" style={{ color: '#F6F2EC', fontFamily: '"Shippori Mincho", serif' }}>
              {entries.filter(e => e.date.startsWith(thisMonth)).length}
              <span className="text-base font-semibold ml-1">か所</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium" style={{ color: '#4A8C5C' }}>合計記録数</p>
            <p className="text-3xl font-black mt-0.5" style={{ color: '#F6F2EC', fontFamily: '"Shippori Mincho", serif' }}>
              {totalCount}
              <span className="text-base font-semibold ml-1">件</span>
            </p>
          </div>
        </div>

        {/* カレンダーヒートマップ */}
        {entries.length > 0 && <DiaryHeatmap entries={entries} />}

        {/* エントリーなし */}
        {entries.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-4" style={{ color: '#A89880' }}>
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center"
              style={{ background: '#EEF4F0' }}
            >
              <IconBookOpen size={36} color="#4A8C5C" sw={1.5} />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold" style={{ color: '#7A6E60' }}>まだ記録がありません</p>
              <p className="text-xs mt-1" style={{ color: '#C8BAA5' }}>おでかけの思い出を残してみましょう</p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2"
              style={{ background: '#1B3828', color: '#F6F2EC' }}
            >
              <IconPlus size={15} color="#4A8C5C" sw={2.5} />
              最初の記録を追加
            </button>
          </div>
        )}

        {/* タイムライン */}
        {grouped.map(({ month, entries: monthEntries }) => (
          <div key={month} className="flex flex-col gap-3">
            {/* 月ヘッダー */}
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold" style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", serif' }}>{month}</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: '#EEF4F0', color: '#2D6A42' }}>
                {monthEntries.length}件
              </span>
              <div className="flex-1 h-px" style={{ background: '#DDD4C4' }} />
            </div>

            {monthEntries.map(entry => {
              const reactionInfo = DIARY_REACTIONS.find(r => r.level === entry.reaction)!;
              const FaceIcon = FACE_COMPONENTS[entry.reaction - 1];
              const catLabel = entry.facilityCategory ? CATEGORY_LABELS[entry.facilityCategory] : '';

              return (
                <div
                  key={entry.id}
                  className="flex flex-col gap-2.5"
                  style={{
                    background: '#FDFAF6',
                    borderRadius: '18px',
                    border: '1px solid #EDE6DA',
                    padding: '16px',
                    boxShadow: '0 2px 8px rgba(27,56,40,0.05)',
                  }}
                >
                  {/* 上段：日付 + リアクション */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold" style={{ color: '#A89880' }}>
                      {formatDate(entry.date)}
                    </span>
                    <div
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
                      style={{ background: reactionInfo.bgColor, border: `1px solid ${reactionInfo.color}22` }}
                    >
                      <FaceIcon size={20} color={reactionInfo.color} bgColor={reactionInfo.bgColor} />
                      <span className="text-xs font-semibold" style={{ color: reactionInfo.color }}>
                        {reactionInfo.label}
                      </span>
                    </div>
                  </div>

                  {/* 施設名 */}
                  <p className="text-base font-bold" style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", serif' }}>
                    {entry.facilityName}
                  </p>

                  {/* カテゴリ */}
                  {catLabel && (
                    <span
                      className="self-start text-xs font-semibold px-2.5 py-0.5 rounded-full"
                      style={{ background: '#EEF4F0', color: '#2D6A42' }}
                    >
                      {catLabel}
                    </span>
                  )}

                  {/* メモ */}
                  {entry.memo && (
                    <p
                      className="text-sm leading-relaxed rounded-xl px-3 py-2.5"
                      style={{ background: '#F6F2EC', color: '#5A5048', borderLeft: '3px solid #DDD4C4' }}
                    >
                      {entry.memo}
                    </p>
                  )}

                  {/* 削除ボタン */}
                  {deletingId === entry.id ? (
                    <div className="flex gap-2 mt-1">
                      <button
                        onClick={() => { deleteEntry(entry.id); setDeletingId(null); }}
                        className="flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                        style={{ background: '#C94A28', color: 'white' }}
                      >
                        <IconTrash size={13} color="white" sw={2} />
                        削除する
                      </button>
                      <button
                        onClick={() => setDeletingId(null)}
                        className="flex-1 py-2 rounded-xl text-xs font-semibold"
                        style={{ background: '#EDE6DA', color: '#7A6E60' }}
                      >
                        キャンセル
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeletingId(entry.id)}
                      className="self-end"
                      aria-label="削除"
                    >
                      <IconTrash size={15} color="#C8BAA5" sw={1.8} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* 記録追加FAB */}
      {entries.length > 0 && (
        <button
          onClick={() => setShowModal(true)}
          className="fixed bottom-20 right-4 flex items-center gap-2 px-5 py-3.5 rounded-2xl font-bold text-sm z-30"
          style={{
            background: 'linear-gradient(135deg, #1B3828 0%, #2D6A42 100%)',
            color: '#F6F2EC',
            boxShadow: '0 4px 20px rgba(27,56,40,0.4)',
            maxWidth: 'calc(480px - 32px)',
          }}
        >
          <IconPlus size={15} color="#4A8C5C" sw={2.5} />
          記録する
        </button>
      )}

      {showModal && (
        <DiaryEntryModal onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}
