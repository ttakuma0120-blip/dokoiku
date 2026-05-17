import { CROWD_LEVELS } from '../types';

interface Props {
  level: 1 | 2 | 3 | 4 | 5;
  size?: 'sm' | 'lg';
}

const LEVEL_STYLES: Record<number, { bg: string; text: string; dot: string }> = {
  1: { bg: '#EEF4F0', text: '#2D6A42', dot: '#4A8C5C' },
  2: { bg: '#E8F3EC', text: '#2D6A42', dot: '#4A8C5C' },
  3: { bg: '#FEF4E8', text: '#8B5C1A', dot: '#D97706' },
  4: { bg: '#FEF0EC', text: '#C94A28', dot: '#E85D3A' },
  5: { bg: '#FDECEA', text: '#B91C1C', dot: '#DC2626' },
};

export default function CrowdBadge({ level, size = 'sm' }: Props) {
  const info = CROWD_LEVELS.find((c) => c.level === level)!;
  const style = LEVEL_STYLES[level] ?? LEVEL_STYLES[3];
  const padding = size === 'lg' ? 'px-4 py-2 text-sm' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${padding}`}
      style={{ background: style.bg, color: style.text }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ background: style.dot }}
      />
      {info.label}
    </span>
  );
}
