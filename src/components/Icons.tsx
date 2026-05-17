interface P {
  size?: number;
  color?: string;
  sw?: number;
  className?: string;
  style?: React.CSSProperties;
}

const D = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export function IconSearch({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>;
}
export function IconMapPin({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>;
}
export function IconHeart({ size = 20, color = 'currentColor', filled = false, sw = 2, className, style }: P & { filled?: boolean }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? color : 'none'} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>;
}
export function IconBookOpen({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>;
}
export function IconMap({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>;
}
export function IconHome({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
}
export function IconShoppingBag({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>;
}
export function IconUtensils({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>;
}
export function IconTrees({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M10 10v.2A3 3 0 0 1 8.9 16v0H5v0h0a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/></svg>;
}
export function IconPalette({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><circle cx="13.5" cy="6.5" r=".5" fill={color}/><circle cx="17.5" cy="10.5" r=".5" fill={color}/><circle cx="8.5" cy="7.5" r=".5" fill={color}/><circle cx="6.5" cy="12.5" r=".5" fill={color}/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>;
}
export function IconCloudRain({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25"/><line x1="8" y1="19" x2="8" y2="21"/><line x1="8" y1="13" x2="8" y2="15"/><line x1="16" y1="19" x2="16" y2="21"/><line x1="16" y1="13" x2="16" y2="15"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="12" y1="15" x2="12" y2="17"/></svg>;
}
export function IconPhone({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.93 12a19.79 19.79 0 0 1-3-8.59A2 2 0 0 1 3.92 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>;
}
export function IconGlobe({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>;
}
export function IconNavigation({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>;
}
export function IconStar({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
}
export function IconChevronLeft({ size = 20, color = 'currentColor', sw = 2.5, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="m15 18-6-6 6-6"/></svg>;
}
export function IconChevronRight({ size = 20, color = 'currentColor', sw = 2.5, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="m9 18 6-6-6-6"/></svg>;
}
export function IconX({ size = 20, color = 'currentColor', sw = 2.5, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
}
export function IconCheck({ size = 20, color = 'currentColor', sw = 2.5, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><polyline points="20 6 9 17 4 12"/></svg>;
}
export function IconPlus({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
}
export function IconTrash({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>;
}
export function IconShare({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>;
}
export function IconSparkles({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>;
}
export function IconBot({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>;
}
export function IconClock({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
}
export function IconUsers({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
}
export function IconBaby({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M9 12h.01"/><path d="M15 12h.01"/><path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/></svg>;
}
export function IconCalendar({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
}
export function IconRefresh({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>;
}
export function IconWifi({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 16 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>;
}
export function IconParking({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>;
}
export function IconStroller({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M17.5 21a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z"/><path d="M9.5 21a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z"/><path d="M13 5H4l1 7h8l1-7Z"/><path d="M4 5 2 2"/><path d="M12 12h3a4 4 0 0 0-4-4V5"/></svg>;
}
export function IconNursing({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><circle cx="12" cy="6" r="2"/><path d="M12 8v4"/><path d="M9.5 14c0-1.1.9-2 2-2h1c1.1 0 2 .9 2 2v4H9.5v-4Z"/><path d="M10 21h4"/><path d="M7 14c-.6-.4-1-1-1-1.7V11a2 2 0 0 1 4 0"/></svg>;
}
export function IconSeat({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 11v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H7v-2a2 2 0 0 0-4 0Z"/><path d="M5 18v2"/><path d="M19 18v2"/></svg>;
}
export function IconTarget({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>;
}
export function IconMessage({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>;
}
export function IconPencil({ size = 20, color = 'currentColor', sw = 2, className, style }: P) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} style={style}><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>;
}

// Diary reaction face icons
interface FaceProps { size?: number; color: string; bgColor: string }

export function FaceFrown({ size = 40, color, bgColor }: FaceProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill={bgColor}/>
      <circle cx="14" cy="17" r="2" fill={color}/>
      <circle cx="26" cy="17" r="2" fill={color}/>
      <path d="M13 27 Q20 21 27 27" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round"/>
    </svg>
  );
}
export function FaceMeh({ size = 40, color, bgColor }: FaceProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill={bgColor}/>
      <circle cx="14" cy="17" r="2" fill={color}/>
      <circle cx="26" cy="17" r="2" fill={color}/>
      <line x1="14" y1="26" x2="26" y2="26" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}
export function FaceNeutral({ size = 40, color, bgColor }: FaceProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill={bgColor}/>
      <circle cx="14" cy="17" r="2" fill={color}/>
      <circle cx="26" cy="17" r="2" fill={color}/>
      <path d="M14 26 Q20 28 26 26" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round"/>
    </svg>
  );
}
export function FaceSmile({ size = 40, color, bgColor }: FaceProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill={bgColor}/>
      <circle cx="14" cy="17" r="2" fill={color}/>
      <circle cx="26" cy="17" r="2" fill={color}/>
      <path d="M13 23 Q20 30 27 23" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round"/>
    </svg>
  );
}
export function FaceGrin({ size = 40, color, bgColor }: FaceProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill={bgColor}/>
      <circle cx="14" cy="16" r="2.5" fill={color}/>
      <circle cx="26" cy="16" r="2.5" fill={color}/>
      <path d="M12 22 Q20 32 28 22" stroke={color} strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M12 22 Q16 26 20 26 Q24 26 28 22" fill={color} opacity="0.15"/>
    </svg>
  );
}

// Category illustration for cards
interface CatIllustrationProps { category: string; size?: number }

export function CategoryIllustration({ category, size = 40 }: CatIllustrationProps) {
  const configs: Record<string, { color: string; Icon: typeof IconTrees }> = {
    park:           { color: '#2D6A42', Icon: IconTrees },
    childrenCenter: { color: '#1B5E7A', Icon: IconHome },
    mall:           { color: '#B84A1A', Icon: IconShoppingBag },
    restaurant:     { color: '#8B5C1A', Icon: IconUtensils },
    museum:         { color: '#3B4FAB', Icon: IconPalette },
  };
  const cfg = configs[category] ?? configs.park;
  const { color, Icon } = cfg;
  return <Icon size={size} color={color} sw={1.5} />;
}

export const CATEGORY_BG: Record<string, string> = {
  park:           'linear-gradient(135deg, #EEF4F0 0%, #C8DFC0 100%)',
  childrenCenter: 'linear-gradient(135deg, #EAF4F8 0%, #BDDBEA 100%)',
  mall:           'linear-gradient(135deg, #FEF4F0 0%, #FDD0B8 100%)',
  restaurant:     'linear-gradient(135deg, #FEF4E8 0%, #FDE0A8 100%)',
  museum:         'linear-gradient(135deg, #EFF3FE 0%, #C8D5FC 100%)',
};

// Re-export void to satisfy no-unused-vars
void D;
