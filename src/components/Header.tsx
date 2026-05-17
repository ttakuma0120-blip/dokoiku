import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  showBack?: boolean;
  title?: string;
}

export default function Header({ showBack, title }: HeaderProps) {
  const navigate = useNavigate();

  return (
    <header
      className="sticky top-0 z-20 px-4 flex items-center gap-3"
      style={{
        background: 'linear-gradient(180deg, #1B3828 0%, #1B3828 92%, #F6F2EC 100%)',
        paddingTop: '14px',
        paddingBottom: '16px',
      }}
    >
      {showBack ? (
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 flex items-center justify-center rounded-full transition-all shrink-0"
          style={{ background: 'rgba(255,255,255,0.12)', color: '#EDE6DA' }}
          aria-label="戻る"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      ) : (
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
          style={{ background: '#E85D3A' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
        </div>
      )}

      {showBack ? (
        <h1 className="text-sm font-medium tracking-wide truncate" style={{ color: '#EDE6DA' }}>
          {title}
        </h1>
      ) : (
        <div className="flex flex-col leading-none">
          <span
            style={{ fontSize: '22px', color: '#F6F2EC', letterSpacing: '0.06em', fontWeight: 700, fontFamily: '"Noto Sans JP", sans-serif' }}
          >
            dokoiku
          </span>
          <span
            className="text-xs font-medium mt-0.5"
            style={{ color: '#4A8C5C', fontSize: '10px', letterSpacing: '0.02em' }}
          >
            家族の"また行きたい"を、見つけよう。
          </span>
        </div>
      )}
    </header>
  );
}
