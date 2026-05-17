import type { CrowdingReport } from '../types';
import CrowdBadge from './CrowdBadge';

interface Props {
  report: CrowdingReport;
}

function timeAgo(isoString: string): string {
  const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 60000);
  if (diff < 1) return 'たった今';
  if (diff < 60) return `${diff}分前`;
  const h = Math.floor(diff / 60);
  if (h < 24) return `${h}時間前`;
  return `${Math.floor(h / 24)}日前`;
}

export default function ReportItem({ report }: Props) {
  return (
    <div
      className="flex flex-col gap-2"
      style={{
        background: '#FDFAF6',
        borderRadius: '14px',
        border: '1px solid #EDE6DA',
        padding: '14px 16px',
      }}
    >
      <div className="flex items-center justify-between">
        <CrowdBadge level={report.level} />
        <span className="text-xs" style={{ color: '#A89880' }}>{timeAgo(report.created_at)}</span>
      </div>
      {report.comment && (
        <p className="text-sm leading-relaxed" style={{ color: '#5A5048' }}>
          {report.comment}
        </p>
      )}
    </div>
  );
}
