import { useState } from 'react';
import type { AgeGroup } from '../types';
import { AGE_GROUPS } from '../types';
import { useChildProfile } from '../lib/store';
import ChildProfileModal from './ChildProfileModal';
import { IconBaby, IconChevronRight, IconX } from './Icons';

interface Props {
  activeAgeGroup: AgeGroup | null;
  onAgeGroupChange: (g: AgeGroup | null) => void;
}

export default function ChildProfileBanner({ activeAgeGroup, onAgeGroupChange }: Props) {
  const { profile, ageLabel, ageGroup, saveProfile, clearProfile } = useChildProfile();
  const [showModal, setShowModal] = useState(false);

  const handleSave = (p: Parameters<typeof saveProfile>[0]) => {
    saveProfile(p);
    const m = Math.floor((Date.now() - new Date(p.birthday).getTime()) / (1000 * 60 * 60 * 24 * 30.44));
    const g: AgeGroup = m < 12 ? 'baby' : m < 36 ? 'toddler' : m < 72 ? 'preschool' : 'school';
    onAgeGroupChange(g);
  };

  if (!profile) {
    return (
      <>
        <button
          onClick={() => setShowModal(true)}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left"
          style={{ background: '#FEF4F0', border: '1.5px dashed #EF8060' }}
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: '#FEE4D8' }}
          >
            <IconBaby size={18} color="#C94A28" sw={2} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold" style={{ color: '#C94A28' }}>
              お子さんの月齢を設定する
            </p>
            <p className="text-xs mt-0.5" style={{ color: '#EF8060' }}>
              月齢に合った施設だけを表示できます
            </p>
          </div>
          <IconChevronRight size={16} color="#EF8060" sw={2.5} />
        </button>
        {showModal && (
          <ChildProfileModal initial={null} onSave={handleSave} onClose={() => setShowModal(false)} />
        )}
      </>
    );
  }

  return (
    <>
      <div className="rounded-2xl overflow-hidden" style={{ background: '#1B3828' }}>
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold shrink-0"
              style={{ background: 'rgba(255,255,255,0.12)', color: '#F6F2EC' }}
            >
              {profile.name.charAt(0)}
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: '#F6F2EC' }}>
                {profile.name}
              </p>
              <p className="text-xs" style={{ color: '#4A8C5C' }}>
                {ageLabel} · {AGE_GROUPS.find(g => g.value === ageGroup)?.label ?? ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowModal(true)}
              className="text-xs px-3 py-1.5 rounded-full font-semibold"
              style={{ background: 'rgba(255,255,255,0.12)', color: '#DDD4C4' }}
            >
              変更
            </button>
            <button
              onClick={() => { clearProfile(); onAgeGroupChange(null); }}
              className="w-7 h-7 flex items-center justify-center rounded-full"
              style={{ color: '#7A6E60' }}
              aria-label="プロフィールを削除"
            >
              <IconX size={14} color="#7A6E60" sw={2.5} />
            </button>
          </div>
        </div>

        <div className="flex px-3 pb-3 gap-1.5">
          {AGE_GROUPS.map(g => (
            <button
              key={g.value}
              onClick={() => onAgeGroupChange(activeAgeGroup === g.value ? null : g.value)}
              className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
              style={activeAgeGroup === g.value
                ? { background: '#E85D3A', color: 'white' }
                : { background: 'rgba(255,255,255,0.08)', color: '#A89880' }
              }
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {showModal && (
        <ChildProfileModal initial={profile} onSave={handleSave} onClose={() => setShowModal(false)} />
      )}
    </>
  );
}
