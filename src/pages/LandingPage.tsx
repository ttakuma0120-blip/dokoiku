import { useNavigate } from 'react-router-dom';
import { IconMapPin, IconSparkles, IconBookOpen, IconBaby, IconUsers, IconCloudRain } from '../components/Icons';

const C = {
  bg: '#F6F2EC', card: '#FDFAF6', green: '#1B3828', accent: '#E85D3A',
  mid: '#2D6A42', muted: '#7A6E60', border: '#EDE6DA', light: '#EEF4F0',
};

const FEATURES = [
  { Icon: IconMapPin,   title: '周辺施設を距離順で表示',    body: '現在地から近い公園・児童館・ショッピングモールをすぐ探せます。' },
  { Icon: IconSparkles, title: 'AIがおでかけを提案',        body: '今日の天気・時間帯・子どもの月齢を考慮してAIが最適なプランを提案。' },
  { Icon: IconBaby,     title: '月齢フィルターで絞り込み',  body: 'お子さんの生年月日を登録すると、月齢に合った施設だけを表示できます。' },
  { Icon: IconUsers,    title: 'リアルタイム混雑情報',      body: '実際に来た人たちの混雑報告をリアルタイムで確認。無駄足なし。' },
  { Icon: IconCloudRain,title: '雨の日フィルター',          body: '屋内施設だけに絞って表示。天気が悪い日のおでかけもサポート。' },
  { Icon: IconBookOpen, title: 'おでかけ日記',              body: '行った場所と子どもの反応を記録。家族の思い出アーカイブに。' },
];

const STEPS = [
  { n: '01', title: 'アプリを開く',         body: 'ブラウザからそのまま使えます。インストール不要。' },
  { n: '02', title: '現在地を許可する',      body: '周辺の子連れスポットを距離順で一覧表示。' },
  { n: '03', title: 'AIプランを受け取る',    body: '「今日どこいく？」ボタンでAIが行き先を提案。' },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div style={{ background: C.bg, minHeight: '100svh', fontFamily: '"Noto Sans JP", sans-serif', color: C.green }}>

      {/* ── Hero ── */}
      <section style={{ background: `linear-gradient(160deg, ${C.green} 0%, ${C.mid} 100%)`, padding: '64px 24px 56px', textAlign: 'center' }}>
        {/* Logo */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '32px' }}>
          <div style={{ width: 40, height: 40, borderRadius: '12px', background: C.accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IconMapPin size={20} color="white" sw={2} />
          </div>
          <span style={{ fontSize: '26px', fontWeight: 700, color: '#F6F2EC', letterSpacing: '0.04em' }}>dokoiku</span>
        </div>

        <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#F6F2EC', lineHeight: 1.45, margin: '0 0 16px', fontFamily: '"Shippori Mincho", serif' }}>
          家族の"また行きたい"を、<br />見つけよう。
        </h1>
        <p style={{ fontSize: '14px', color: 'rgba(246,242,236,0.75)', lineHeight: 1.8, margin: '0 0 36px', maxWidth: '320px', marginInline: 'auto' }}>
          子連れおでかけの混雑・設備情報をAIと一緒にチェック。公園・児童館・商業施設など、家族に合った場所がすぐ見つかります。
        </p>

        <button
          onClick={() => navigate('/')}
          style={{
            background: C.accent, color: 'white', border: 'none', borderRadius: '16px',
            padding: '16px 40px', fontSize: '15px', fontWeight: 700, cursor: 'pointer',
            boxShadow: '0 6px 24px rgba(232,93,58,0.45)', fontFamily: 'inherit',
            display: 'inline-flex', alignItems: 'center', gap: '8px',
          }}
        >
          <IconSparkles size={16} color="rgba(255,255,255,0.8)" sw={2} />
          無料で使ってみる
        </button>
        <p style={{ fontSize: '11px', color: 'rgba(246,242,236,0.5)', marginTop: '12px' }}>
          アカウント登録不要 · ブラウザですぐ使える
        </p>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: '56px 20px', maxWidth: '480px', margin: '0 auto' }}>
        <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.15em', color: C.accent, textAlign: 'center', marginBottom: '8px' }}>FEATURES</p>
        <h2 style={{ fontSize: '22px', fontWeight: 700, textAlign: 'center', margin: '0 0 32px', fontFamily: '"Shippori Mincho", serif', lineHeight: 1.5 }}>
          子連れおでかけに<br />必要な機能が全部ある
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {FEATURES.map(({ Icon, title, body }) => (
            <div key={title} style={{ background: C.card, borderRadius: '16px', border: `1px solid ${C.border}`, padding: '18px 16px' }}>
              <div style={{ width: 36, height: 36, borderRadius: '10px', background: C.light, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                <Icon size={18} color={C.mid} sw={2} />
              </div>
              <p style={{ fontSize: '12px', fontWeight: 700, color: C.green, margin: '0 0 6px', lineHeight: 1.4 }}>{title}</p>
              <p style={{ fontSize: '11px', color: C.muted, lineHeight: 1.7, margin: 0 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section style={{ padding: '0 20px 56px', maxWidth: '480px', margin: '0 auto' }}>
        <p style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.15em', color: C.accent, textAlign: 'center', marginBottom: '8px' }}>HOW IT WORKS</p>
        <h2 style={{ fontSize: '22px', fontWeight: 700, textAlign: 'center', margin: '0 0 32px', fontFamily: '"Shippori Mincho", serif' }}>
          3ステップで使える
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {STEPS.map(({ n, title, body }, i) => (
            <div key={n} style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', background: C.card, borderRadius: '16px', border: `1px solid ${C.border}`, padding: '18px 20px' }}>
              <span style={{ fontSize: '20px', fontWeight: 800, color: i === 0 ? C.accent : C.mid, fontFamily: '"Shippori Mincho", serif', lineHeight: 1, flexShrink: 0, marginTop: '2px' }}>{n}</span>
              <div>
                <p style={{ fontSize: '14px', fontWeight: 700, color: C.green, margin: '0 0 4px' }}>{title}</p>
                <p style={{ fontSize: '12px', color: C.muted, margin: 0, lineHeight: 1.7 }}>{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ background: `linear-gradient(160deg, ${C.green} 0%, ${C.mid} 100%)`, padding: '52px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#F6F2EC', margin: '0 0 12px', fontFamily: '"Shippori Mincho", serif', lineHeight: 1.5 }}>
          今日のおでかけ先、<br />一緒に探しませんか。
        </h2>
        <p style={{ fontSize: '13px', color: 'rgba(246,242,236,0.7)', margin: '0 0 32px', lineHeight: 1.8 }}>
          無料・登録不要でそのまま使えます
        </p>
        <button
          onClick={() => navigate('/')}
          style={{
            background: C.accent, color: 'white', border: 'none', borderRadius: '16px',
            padding: '16px 40px', fontSize: '15px', fontWeight: 700, cursor: 'pointer',
            boxShadow: '0 6px 24px rgba(232,93,58,0.45)', fontFamily: 'inherit',
            display: 'inline-flex', alignItems: 'center', gap: '8px',
          }}
        >
          <IconMapPin size={16} color="rgba(255,255,255,0.8)" sw={2} />
          アプリを開く
        </button>
      </section>

      {/* ── Footer ── */}
      <footer style={{ padding: '24px', textAlign: 'center', borderTop: `1px solid ${C.border}` }}>
        <p style={{ fontSize: '12px', color: '#C8BAA5', margin: 0 }}>© 2025 dokoiku</p>
      </footer>
    </div>
  );
}
