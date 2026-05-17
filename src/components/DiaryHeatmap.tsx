import type { DiaryEntry } from '../types';

interface Props {
  entries: DiaryEntry[];
}

export default function DiaryHeatmap({ entries }: Props) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDow = new Date(year, month, 1).getDay(); // 0=Sun

  const countByDay: Record<number, number> = {};
  entries.forEach(e => {
    const d = new Date(e.date + 'T00:00:00');
    if (d.getFullYear() === year && d.getMonth() === month) {
      const day = d.getDate();
      countByDay[day] = (countByDay[day] ?? 0) + 1;
    }
  });

  const maxCount = Math.max(1, ...Object.values(countByDay));

  const DOW_LABELS = ['日', '月', '火', '水', '木', '金', '土'];

  const cells: (number | null)[] = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const totalRows = Math.ceil(cells.length / 7);
  const paddedCells = [...cells, ...Array(totalRows * 7 - cells.length).fill(null)];

  const getColor = (day: number) => {
    const count = countByDay[day] ?? 0;
    if (count === 0) return '#EDE6DA';
    const intensity = count / maxCount;
    if (intensity < 0.4) return '#C8DFC0';
    if (intensity < 0.7) return '#4A8C5C';
    return '#1B3828';
  };

  const monthLabel = now.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long' });
  const thisMonthCount = Object.values(countByDay).reduce((a, b) => a + b, 0);

  return (
    <div
      style={{
        background: '#FDFAF6',
        borderRadius: '20px',
        border: '1px solid #EDE6DA',
        padding: '18px 20px',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-base" style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", serif' }}>
            {monthLabel}
          </h3>
          <p className="text-xs mt-0.5" style={{ color: '#A89880' }}>
            今月 {thisMonthCount} 回のおでかけ
          </p>
        </div>
        <div
          className="text-3xl font-black"
          style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", serif', lineHeight: 1 }}
        >
          {thisMonthCount}
          <span className="text-sm font-semibold ml-1">回</span>
        </div>
      </div>

      {/* Day of week headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {DOW_LABELS.map((d, i) => (
          <div
            key={d}
            className="text-center text-xs font-semibold"
            style={{ color: i === 0 ? '#E85D3A' : i === 6 ? '#4A8C5C' : '#A89880', fontSize: '9px' }}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {paddedCells.map((day, i) => (
          <div
            key={i}
            style={{
              aspectRatio: '1',
              borderRadius: '6px',
              background: day ? getColor(day) : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              border: day === now.getDate() ? '2px solid #E85D3A' : 'none',
            }}
          >
            {day && (
              <span
                style={{
                  fontSize: '9px',
                  fontWeight: 600,
                  color: (countByDay[day] ?? 0) > 0
                    ? (countByDay[day] / maxCount >= 0.4 ? 'white' : '#1B3828')
                    : '#A89880',
                }}
              >
                {day}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-1.5 mt-3">
        <span className="text-xs" style={{ color: '#A89880', fontSize: '9px' }}>少</span>
        {['#EDE6DA', '#C8DFC0', '#4A8C5C', '#1B3828'].map(c => (
          <div key={c} style={{ width: '10px', height: '10px', borderRadius: '3px', background: c }} />
        ))}
        <span className="text-xs" style={{ color: '#A89880', fontSize: '9px' }}>多</span>
      </div>
    </div>
  );
}
