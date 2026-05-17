import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import type { Facility } from '../types';
import { CATEGORY_LABELS } from '../types';
import CrowdBadge from './CrowdBadge';
import { useChildProfile } from '../lib/store';
import { IconSparkles, IconBot, IconX, IconTarget, IconChevronRight, IconRefresh, IconBookOpen } from './Icons';

interface Recommendation {
  facility_id: string;
  reason: string;
  point: string;
  facility: Facility & { distance?: number };
  crowdLevel: 1 | 2 | 3 | 4 | 5 | null;
  amenities: Record<string, boolean> | null;
}

type ChatMsg =
  | { role: 'user'; text: string }
  | { role: 'assistant'; text: string; recs: Recommendation[] }
  | { role: 'error'; text: string };

interface HistorySession {
  id: string;
  title: string;
  area: string;
  messages: ChatMsg[];
  createdAt: string;
}

interface Props {
  facilities: Facility[];
  onClose: () => void;
}

const EDGE_URL = '/api/ai-planner';
const PLACES_URL = '/api/places-proxy';
const HEADERS = { 'Content-Type': 'application/json' };
const STORAGE_KEY = 'dokoiku_planner_current';
const HISTORY_KEY = 'dokoiku_planner_history';
const MAX_HISTORY = 10;

const RANK_COLORS = ['#E85D3A', '#4A8C5C', '#A89880'];
const RANK_LABELS = ['1st', '2nd', '3rd'];
const CHIPS = ['雨の日でも楽しめる場所', '午前中だけ外出したい', 'ランチも一緒に提案して', 'ゆったり過ごせる場所', '体を動かせる場所'];

function loadCurrent(): { messages: ChatMsg[]; area: string } {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') ?? { messages: [], area: '' }; }
  catch { return { messages: [], area: '' }; }
}
function loadHistory(): HistorySession[] {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]'); }
  catch { return []; }
}
function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function AIPlannerModal({ facilities, onClose }: Props) {
  const navigate = useNavigate();
  const { ageMonths } = useChildProfile();

  const saved = loadCurrent();
  const [messages, setMessages] = useState<ChatMsg[]>(saved.messages);
  const [area, setArea] = useState(saved.area);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [dots, setDots] = useState(1);
  const [view, setView] = useState<'chat' | 'history'>('chat');
  const [history, setHistory] = useState<HistorySession[]>(() => loadHistory());

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => setDots(d => d < 3 ? d + 1 : 1), 500);
    return () => clearInterval(t);
  }, [loading]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  // 会話をlocalStorageに自動保存
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ messages, area }));
  }, [messages, area]);

  useEffect(() => {
    if (view === 'chat') bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, view]);

  const startNewChat = () => {
    if (messages.length > 0) {
      const title = (messages.find(m => m.role === 'user') as Extract<ChatMsg, { role: 'user' }> | undefined)
        ?.text.slice(0, 32) ?? '会話';
      const session: HistorySession = {
        id: crypto.randomUUID(),
        title,
        area,
        messages,
        createdAt: new Date().toISOString(),
      };
      const next = [session, ...history].slice(0, MAX_HISTORY);
      setHistory(next);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    }
    setMessages([]);
    setArea('');
    setView('chat');
  };

  const restoreSession = (session: HistorySession) => {
    // 現在の会話を履歴に保存
    if (messages.length > 0) {
      const title = (messages.find(m => m.role === 'user') as Extract<ChatMsg, { role: 'user' }> | undefined)
        ?.text.slice(0, 32) ?? '会話';
      const current: HistorySession = {
        id: crypto.randomUUID(),
        title,
        area,
        messages,
        createdAt: new Date().toISOString(),
      };
      const next = [current, ...history.filter(h => h.id !== session.id)].slice(0, MAX_HISTORY);
      setHistory(next);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    }
    setMessages(session.messages);
    setArea(session.area);
    setView('chat');
  };

  const deleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = history.filter(h => h.id !== id);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  };

  const sendMessage = async (text?: string) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    setLoading(true);

    try {
      let targetFacilities = facilities;
      if (area.trim()) {
        try {
          const pr = await fetch(PLACES_URL, {
            method: 'POST', headers: HEADERS,
            body: JSON.stringify({ action: 'textsearch', query: `${area.trim()} 子ども 施設` }),
          });
          if (pr.ok) { const pd = await pr.json(); if (pd.facilities?.length) targetFacilities = pd.facilities; }
        } catch { /* DBの施設で続行 */ }
      }

      if (!targetFacilities.length) throw new Error('施設データが取得できませんでした。エリア名を確認してください。');

      const history_ = messages
        .filter(m => m.role !== 'error')
        .map(m => m.role === 'user' ? `ユーザー: ${m.text}` : `AI: ${(m as Extract<ChatMsg, { role: 'assistant' }>).text}`)
        .join('\n');

      const now = new Date();
      const res = await fetch(EDGE_URL, {
        method: 'POST', headers: HEADERS,
        body: JSON.stringify({
          facilities: targetFacilities.slice(0, 20).map(f => ({
            id: f.id, name: f.name, category: f.category,
            description: f.description, age_groups: f.age_groups ?? [],
            distance: (f as Facility & { _dist?: number })._dist ?? null,
          })),
          childAgeMonths: ageMonths,
          hour: now.getHours(),
          dayOfWeek: now.getDay(),
          userRequest: [
            area.trim() ? `エリア：${area.trim()}。` : '',
            history_ ? `これまでの会話：\n${history_}\n\n今回:` : '',
            msg,
          ].filter(Boolean).join(''),
        }),
      });

      const resText = await res.text();
      if (!res.ok) {
        let errMsg = `サーバーエラー (${res.status})`;
        try { const j = JSON.parse(resText); errMsg = j.error ?? j.message ?? errMsg; } catch { /* ignore */ }
        throw new Error(errMsg);
      }
      const data = JSON.parse(resText);
      if (data.error) throw new Error(data.error);

      let recs: Recommendation[] = (data.recommendations ?? []).map((r: Recommendation) => ({
        ...r,
        facility: r.facility ?? targetFacilities.find(f => f.id === r.facility_id) ?? null,
      }));
      if (recs.length === 0 && targetFacilities.length > 0) {
        recs = targetFacilities.slice(0, 3).map(f => ({
          facility_id: f.id,
          reason: `${area.trim() ? area.trim() + 'の' : ''}おすすめ施設です`,
          point: CATEGORY_LABELS[f.category] ?? f.category,
          facility: f, crowdLevel: null, amenities: null,
        }));
      }

      setMessages(prev => [...prev, { role: 'assistant', text: data.message ?? '', recs }]);
    } catch (e: unknown) {
      const errMsg = e instanceof Error ? e.message : 'AIに接続できませんでした。';
      setMessages(prev => [...prev, { role: 'error', text: errMsg }]);
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center"
      style={{ background: 'rgba(18,42,28,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-lg flex flex-col modal-slide-up"
        style={{ background: '#F6F2EC', borderRadius: '28px 28px 0 0', height: '90vh', maxHeight: '90vh' }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div style={{ width: '36px', height: '4px', borderRadius: '2px', background: '#DDD4C4' }} />
        </div>

        {/* Header */}
        <div
          className="px-4 py-3 shrink-0"
          style={{ background: 'linear-gradient(135deg, #1B3828 0%, #2D6A42 100%)', borderRadius: '20px 20px 0 0', margin: '0 4px' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <IconSparkles size={16} color="#4A8C5C" sw={2} />
              <h2 className="text-base font-bold truncate" style={{ color: '#F6F2EC', fontFamily: '"Shippori Mincho", serif' }}>
                今日どこいく？
              </h2>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {/* 新しいチャット */}
              <button
                onClick={startNewChat}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold"
                style={{ background: 'rgba(255,255,255,0.12)', color: '#EDE6DA' }}
                title="新しいチャット"
              >
                <IconRefresh size={12} color="#4A8C5C" sw={2} />
                新規
              </button>
              {/* 履歴 */}
              <button
                onClick={() => setView(v => v === 'history' ? 'chat' : 'history')}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold"
                style={{ background: view === 'history' ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.12)', color: '#EDE6DA' }}
                title="履歴"
              >
                <IconBookOpen size={12} color="#4A8C5C" sw={2} />
                履歴
              </button>
              <button
                onClick={onClose}
                className="w-7 h-7 flex items-center justify-center rounded-full"
                style={{ background: 'rgba(255,255,255,0.1)' }}
              >
                <IconX size={14} color="#EDE6DA" sw={2.5} />
              </button>
            </div>
          </div>

          {/* エリア入力（チャットビューのみ） */}
          {view === 'chat' && (
            <div className="mt-2.5 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm">📍</span>
              <input
                type="text"
                value={area}
                onChange={e => setArea(e.target.value)}
                placeholder="エリア（例：横浜・大阪・新宿）"
                className="w-full text-sm focus:outline-none"
                style={{
                  background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '10px', padding: '7px 12px 7px 28px',
                  color: '#F6F2EC', fontFamily: 'inherit',
                }}
                onFocus={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.5)'; }}
                onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; }}
              />
            </div>
          )}
        </div>

        {/* ─── 履歴ビュー ─── */}
        {view === 'history' && (
          <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-2" style={{ minHeight: 0 }}>
            <p className="text-xs font-semibold mb-1" style={{ color: '#A89880' }}>過去のチャット履歴</p>
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 gap-2" style={{ color: '#C8BAA5' }}>
                <IconBookOpen size={32} color="#DDD4C4" sw={1.5} />
                <p className="text-sm">履歴がまだありません</p>
              </div>
            ) : (
              history.map(session => (
                <button
                  key={session.id}
                  onClick={() => restoreSession(session)}
                  className="w-full text-left rounded-2xl p-3.5 flex items-start justify-between gap-2"
                  style={{ background: '#FDFAF6', border: '1px solid #EDE6DA', boxShadow: '0 1px 4px rgba(27,56,40,0.05)' }}
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: '#1B3828' }}>{session.title}</p>
                    <div className="flex items-center gap-2">
                      {session.area && (
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#EEF4F0', color: '#2D6A42' }}>
                          📍{session.area}
                        </span>
                      )}
                      <span className="text-xs" style={{ color: '#A89880' }}>{formatDate(session.createdAt)}</span>
                      <span className="text-xs" style={{ color: '#C8BAA5' }}>{session.messages.filter(m => m.role === 'user').length}件</span>
                    </div>
                  </div>
                  <button
                    onClick={e => deleteSession(session.id, e)}
                    className="w-6 h-6 flex items-center justify-center rounded-full shrink-0 mt-0.5"
                    style={{ background: '#F0EBE3' }}
                  >
                    <IconX size={10} color="#A89880" sw={2.5} />
                  </button>
                </button>
              ))
            )}
          </div>
        )}

        {/* ─── チャットビュー ─── */}
        {view === 'chat' && (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3" style={{ minHeight: 0 }}>

              {/* ウェルカムメッセージ */}
              {messages.length === 0 && !loading && (
                <>
                  <div className="flex items-start gap-2">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ background: '#EEF4F0', border: '1px solid #D4E6D8' }}>
                      <IconBot size={15} color="#2D6A42" sw={2} />
                    </div>
                    <div className="px-4 py-3 rounded-2xl rounded-tl-sm text-sm leading-relaxed" style={{ background: '#EEF4F0', color: '#2D6A42', maxWidth: '85%' }}>
                      こんにちは！エリアを入力して、行きたい場所の希望を教えてください。お子さんの月齢・時間帯に合わせてAIがおすすめ施設を提案します✨
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pl-9">
                    {CHIPS.map(chip => (
                      <button key={chip} onClick={() => sendMessage(chip)}
                        className="text-xs px-3 py-1.5 rounded-full"
                        style={{ background: '#FDFAF6', color: '#7A6E60', border: '1px solid #DDD4C4' }}>
                        {chip}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {/* メッセージ一覧 */}
              {messages.map((msg, i) => {
                if (msg.role === 'user') {
                  return (
                    <div key={i} className="flex justify-end">
                      <div className="px-4 py-3 rounded-2xl rounded-tr-sm text-sm leading-relaxed" style={{ background: '#1B3828', color: '#F6F2EC', maxWidth: '85%' }}>
                        {msg.text}
                      </div>
                    </div>
                  );
                }
                if (msg.role === 'error') {
                  return (
                    <div key={i} className="flex items-start gap-2">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ background: '#FEF0EC', border: '1px solid #FDE3D8' }}>
                        <IconX size={14} color="#E85D3A" sw={2.5} />
                      </div>
                      <div className="px-4 py-3 rounded-2xl rounded-tl-sm text-sm" style={{ background: '#FEF0EC', color: '#C94A28', maxWidth: '85%' }}>
                        {msg.text}
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={i} className="flex items-start gap-2">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: '#EEF4F0', border: '1px solid #D4E6D8' }}>
                      <IconBot size={15} color="#2D6A42" sw={2} />
                    </div>
                    <div className="flex flex-col gap-2" style={{ maxWidth: '90%', minWidth: 0 }}>
                      {msg.text && (
                        <div className="px-4 py-3 rounded-2xl rounded-tl-sm text-sm leading-relaxed" style={{ background: '#EEF4F0', color: '#2D6A42' }}>
                          {msg.text}
                        </div>
                      )}
                      {msg.recs.map((r, ri) => (
                        <button
                          key={r.facility_id ?? `rec-${i}-${ri}`}
                          onClick={() => {
                            const navId = r.facility_id ?? r.facility?.id;
                            navigate(`/facility/${navId ?? 'unknown'}`, { state: { facility: r.facility } });
                            onClose();
                          }}
                          className="text-left rounded-2xl p-3 flex flex-col gap-1.5 animate-fade-in-up"
                          style={{ background: '#FDFAF6', border: '1px solid #EDE6DA', boxShadow: '0 2px 8px rgba(27,56,40,0.06)', animationDelay: `${ri * 0.08}s` }}
                        >
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-black px-2 py-0.5 rounded-full" style={{ background: RANK_COLORS[ri] ?? '#A89880', color: 'white', fontFamily: 'monospace' }}>
                              {RANK_LABELS[ri] ?? `${ri + 1}位`}
                            </span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: '#EEF4F0', color: '#2D6A42' }}>
                              {CATEGORY_LABELS[r.facility?.category ?? 'park']}
                            </span>
                            {r.crowdLevel && <CrowdBadge level={r.crowdLevel} size="sm" />}
                          </div>
                          <p className="text-sm font-bold" style={{ color: '#1B3828', fontFamily: '"Shippori Mincho", serif' }}>{r.facility?.name}</p>
                          <p className="text-xs leading-relaxed" style={{ color: '#5A5048' }}>{r.reason}</p>
                          <div className="flex items-center justify-between mt-0.5">
                            <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: '#FEF4F0', color: '#C94A28' }}>
                              <IconTarget size={11} color="#C94A28" sw={2} />{r.point}
                            </span>
                            <span className="flex items-center gap-0.5 text-xs" style={{ color: '#4A8C5C' }}>
                              詳しく見る <IconChevronRight size={12} color="#4A8C5C" sw={2.5} />
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-start gap-2">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{ background: '#EEF4F0', border: '1px solid #D4E6D8' }}>
                    <IconBot size={15} color="#2D6A42" sw={2} />
                  </div>
                  <div className="px-4 py-3 rounded-2xl rounded-tl-sm text-sm" style={{ background: '#EEF4F0', color: '#2D6A42' }}>
                    考え中{'・'.repeat(dots)}
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* 入力エリア */}
            <div className="shrink-0 px-4 pb-4 pt-2" style={{ borderTop: '1px solid #EDE6DA' }}>
              <div className="flex gap-2 items-end">
                <textarea
                  ref={inputRef}
                  id="ai-planner-input"
                  name="message"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  onInput={e => {
                    const el = e.currentTarget;
                    el.style.height = 'auto';
                    el.style.height = `${Math.min(el.scrollHeight, 96)}px`;
                  }}
                  placeholder="メッセージを入力（Enterで送信）"
                  rows={1}
                  disabled={loading}
                  className="flex-1 text-sm resize-none focus:outline-none"
                  style={{
                    background: '#FDFAF6', border: '1.5px solid #DDD4C4',
                    borderRadius: '14px', padding: '10px 14px',
                    color: '#1B3828', fontFamily: 'inherit',
                    lineHeight: '1.5', maxHeight: '96px',
                  }}
                  onFocus={e => { e.currentTarget.style.borderColor = '#4A8C5C'; }}
                  onBlur={e => { e.currentTarget.style.borderColor = '#DDD4C4'; }}
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || loading}
                  className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    background: input.trim() && !loading ? 'linear-gradient(135deg, #1B3828 0%, #2D6A42 100%)' : '#DDD4C4',
                    transition: 'background 0.2s',
                  }}
                >
                  <IconSparkles size={16} color={input.trim() && !loading ? '#4A8C5C' : '#F6F2EC'} sw={2} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
