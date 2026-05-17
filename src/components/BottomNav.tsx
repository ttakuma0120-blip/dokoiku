import { useNavigate, useLocation } from 'react-router-dom';
import { IconSearch, IconMap, IconBookOpen, IconSparkles } from './Icons';

const TABS = [
  { path: '/',      label: 'さがす', Icon: IconSearch   },
  { path: '/map',   label: 'マップ', Icon: IconMap      },
  { path: '/diary', label: '日記',   Icon: IconBookOpen },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  return (
    <>
      {isHome && (
        <button
          onClick={() => { console.log('[BottomNav] clicked'); window.dispatchEvent(new Event('open-ai-planner')); }}
          className="fixed z-[150] flex items-center gap-2 px-5 py-3.5 rounded-2xl font-bold text-sm"
          style={{
            right: 'max(16px, calc((100vw - 480px) / 2 + 16px))',
            bottom: 'calc(var(--bottom-nav-height, 64px) + 12px)',
            background: 'linear-gradient(135deg, #1B3828 0%, #2D6A42 100%)',
            color: '#F6F2EC',
            boxShadow: '0 4px 20px rgba(27,56,40,0.4)',
          }}
        >
          <IconSparkles size={16} color="#4A8C5C" sw={2} />
          今日どこいく？
        </button>
      )}

      <nav
        ref={el => {
          if (el) {
            document.documentElement.style.setProperty(
              '--bottom-nav-height',
              `${el.getBoundingClientRect().height}px`
            );
          }
        }}
        className="fixed bottom-0 left-0 right-0 z-40 flex items-stretch"
        style={{
          background: '#FDFAF6',
          borderTop: '1px solid #EDE6DA',
          boxShadow: '0 -4px 20px rgba(27,56,40,0.08)',
          paddingBottom: 'env(safe-area-inset-bottom)',
          maxWidth: '480px',
          margin: '0 auto',
        }}
      >
        {TABS.map(({ path, label, Icon }) => {
          const active = path === '/' ? pathname === '/' : pathname.startsWith(path);
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="flex-1 flex flex-col items-center justify-center py-3 gap-1 relative"
              style={{ border: 'none', background: 'transparent' }}
            >
              {active && (
                <div
                  className="nav-pill absolute inset-x-3"
                  style={{
                    top: 6,
                    bottom: 6,
                    background: '#EEF4F0',
                    borderRadius: '12px',
                  }}
                />
              )}
              <div className="relative z-10">
                <Icon size={22} color={active ? '#1B3828' : '#A89880'} sw={active ? 2.5 : 2} />
              </div>
              <span
                className="relative z-10 text-center font-semibold"
                style={{ fontSize: '10px', color: active ? '#1B3828' : '#A89880' }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
