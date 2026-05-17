import { useEffect, useState } from 'react';
import { IconCheck } from './Icons';

interface Props {
  message: string;
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, onClose, duration = 2400 }: Props) {
  const [progress, setProgress] = useState(100);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const step = 50;
    const decrement = (step / duration) * 100;
    const interval = setInterval(() => {
      setProgress(p => {
        const next = p - decrement;
        if (next <= 0) {
          clearInterval(interval);
          setVisible(false);
          setTimeout(onClose, 300);
        }
        return Math.max(next, 0);
      });
    }, step);
    return () => clearInterval(interval);
  }, [duration, onClose]);

  return (
    <div
      className="fixed top-4 left-0 right-0 z-50 flex justify-center pointer-events-none px-4"
      style={{
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s ease',
        maxWidth: '480px',
        margin: '0 auto',
      }}
    >
      <div
        className="toast-enter overflow-hidden"
        style={{
          background: '#1B3828',
          borderRadius: '16px',
          boxShadow: '0 4px 24px rgba(27,56,40,0.35)',
          minWidth: '220px',
          maxWidth: '360px',
        }}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
            style={{ background: 'rgba(74,140,92,0.3)' }}
          >
            <IconCheck size={13} color="#4A8C5C" sw={3} />
          </div>
          <span className="text-sm font-semibold" style={{ color: '#F6F2EC' }}>{message}</span>
        </div>
        <div style={{ height: '3px', background: 'rgba(255,255,255,0.1)' }}>
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background: '#4A8C5C',
              transition: 'width 0.05s linear',
              borderRadius: '0 0 16px 16px',
            }}
          />
        </div>
      </div>
    </div>
  );
}
