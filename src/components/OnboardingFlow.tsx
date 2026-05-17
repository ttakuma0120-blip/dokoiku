import { useState, useEffect } from 'react';
import { useChildProfile } from '../lib/store';
import { IconSparkles, IconMapPin, IconBaby, IconChevronRight } from './Icons';

interface Props {
  onDone: () => void;
}

const STEPS = ['welcome', 'profile', 'location'] as const;
type Step = typeof STEPS[number];

export default function OnboardingFlow({ onDone }: Props) {
  const { saveProfile } = useChildProfile();
  const [step, setStep] = useState<Step>('welcome');
  const [name, setName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const skipProfile = () => setStep('location');

  const saveAndNext = () => {
    if (!birthday) { setError('生年月日を入力してください'); return; }
    const born = new Date(birthday);
    if (isNaN(born.getTime()) || born > new Date()) { setError('正しい日付を入力してください'); return; }
    saveProfile({ name: name.trim() || 'お子さん', birthday });
    setStep('location');
  };

  const finish = (requestGeo: boolean) => {
    localStorage.setItem('onboardingDone', '1');
    if (requestGeo && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(() => {}, () => {});
    }
    onDone();
  };

  const today = new Date().toISOString().split('T')[0];
  const minDate = new Date();
  minDate.setFullYear(minDate.getFullYear() - 12);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center"
      style={{ background: 'rgba(10,28,18,0.85)', backdropFilter: 'blur(6px)' }}
    >
      <div
        className="w-full max-w-lg modal-slide-up"
        style={{
          background: '#F6F2EC',
          borderRadius: '28px 28px 0 0',
          overflow: 'hidden',
        }}
      >
        {/* Progress dots */}
        <div className="flex justify-center gap-2 pt-5 pb-1">
          {STEPS.map(s => (
            <div
              key={s}
              style={{
                width: step === s ? '24px' : '6px',
                height: '6px',
                borderRadius: '3px',
                background: step === s ? '#1B3828' : '#DDD4C4',
                transition: 'all 0.3s ease',
              }}
            />
          ))}
        </div>

        {/* Welcome */}
        {step === 'welcome' && (
          <div className="px-6 py-8 flex flex-col gap-6">
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto"
              style={{ background: 'linear-gradient(135deg, #1B3828, #2D6A42)' }}
            >
              <IconSparkles size={36} color="#4A8C5C" sw={1.5} />
            </div>
            <div className="text-center">
              <h1 className="text-3xl font-black" style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", serif' }}>
                dokoiku
              </h1>
              <p className="text-base mt-2 font-medium" style={{ color: '#5A5048' }}>
                家族の"また行きたい"を、見つけよう。
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {[
                { icon: <IconMapPin size={18} color="#2D6A42" sw={2} />, text: '現在地周辺の施設を距離順で表示' },
                { icon: <IconSparkles size={18} color="#2D6A42" sw={2} />, text: 'AIが今日のおでかけプランを提案' },
                { icon: <IconBaby size={18} color="#2D6A42" sw={2} />, text: '月齢に合った施設だけを絞り込み' },
              ].map(({ icon, text }) => (
                <div key={text} className="flex items-center gap-3 px-4 py-3 rounded-2xl" style={{ background: '#EEF4F0' }}>
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#FDFAF6' }}>
                    {icon}
                  </div>
                  <p className="text-sm font-medium" style={{ color: '#1B3828' }}>{text}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setStep('profile')}
              className="w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #1B3828 0%, #2D6A42 100%)', color: '#F6F2EC' }}
            >
              はじめる
              <IconChevronRight size={18} color="#4A8C5C" sw={2.5} />
            </button>
            <div style={{ height: 'env(safe-area-inset-bottom)' }} />
          </div>
        )}

        {/* Profile */}
        {step === 'profile' && (
          <div className="px-6 py-6 flex flex-col gap-5">
            <div>
              <h2 className="text-2xl font-bold" style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", serif' }}>
                お子さんの情報
              </h2>
              <p className="text-sm mt-1" style={{ color: '#7A6E60' }}>
                月齢に合った施設を優先表示します（後で変更できます）
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold" style={{ color: '#5A5048' }}>お名前（任意）</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="はなちゃん"
                maxLength={20}
                className="w-full px-4 py-3 text-sm focus:outline-none"
                style={{ background: '#FDFAF6', border: '1.5px solid #DDD4C4', borderRadius: '14px', color: '#1B3828', fontFamily: 'inherit' }}
                onFocus={e => { e.currentTarget.style.borderColor = '#4A8C5C'; }}
                onBlur={e => { e.currentTarget.style.borderColor = '#DDD4C4'; }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold" style={{ color: '#5A5048' }}>
                生年月日 <span style={{ color: '#E85D3A' }}>*</span>
              </label>
              <input
                type="date"
                value={birthday}
                onChange={e => { setBirthday(e.target.value); setError(''); }}
                min={minDate.toISOString().split('T')[0]}
                max={today}
                className="w-full px-4 py-3 text-sm focus:outline-none"
                style={{ background: '#FDFAF6', border: `1.5px solid ${error ? '#E85D3A' : '#DDD4C4'}`, borderRadius: '14px', color: birthday ? '#1B3828' : '#A89880', fontFamily: 'inherit' }}
                onFocus={e => { e.currentTarget.style.borderColor = '#4A8C5C'; }}
                onBlur={e => { e.currentTarget.style.borderColor = error ? '#E85D3A' : '#DDD4C4'; }}
              />
              {error && <p className="text-xs" style={{ color: '#E85D3A' }}>{error}</p>}
            </div>

            <div className="flex gap-3">
              <button
                onClick={skipProfile}
                className="flex-1 py-3.5 rounded-2xl text-sm font-semibold"
                style={{ border: '1.5px solid #DDD4C4', color: '#7A6E60', background: 'transparent' }}
              >
                スキップ
              </button>
              <button
                onClick={saveAndNext}
                className="flex-[2] py-3.5 rounded-2xl text-sm font-bold"
                style={{ background: '#1B3828', color: '#F6F2EC' }}
              >
                次へ
              </button>
            </div>
            <div style={{ height: 'env(safe-area-inset-bottom)' }} />
          </div>
        )}

        {/* Location */}
        {step === 'location' && (
          <div className="px-6 py-8 flex flex-col gap-6">
            <div
              className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto"
              style={{ background: '#EEF4F0' }}
            >
              <IconMapPin size={36} color="#2D6A42" sw={1.5} />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold" style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", serif' }}>
                位置情報を使いますか？
              </h2>
              <p className="text-sm mt-2" style={{ color: '#7A6E60' }}>
                現在地周辺の施設を距離順に表示します。後から設定画面でも許可できます。
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => finish(true)}
                className="w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #1B3828 0%, #2D6A42 100%)', color: '#F6F2EC' }}
              >
                <IconMapPin size={16} color="#4A8C5C" sw={2} />
                位置情報を許可して始める
              </button>
              <button
                onClick={() => finish(false)}
                className="w-full py-3.5 rounded-2xl text-sm font-semibold"
                style={{ border: '1.5px solid #DDD4C4', color: '#7A6E60', background: 'transparent' }}
              >
                後で設定する
              </button>
            </div>
            <div style={{ height: 'env(safe-area-inset-bottom)' }} />
          </div>
        )}
      </div>
    </div>
  );
}
