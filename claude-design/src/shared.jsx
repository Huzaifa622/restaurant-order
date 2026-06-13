/* Shared components: icons, primitives. */

const Icon = ({ name, size = 18, stroke = 1.6, style }) => {
  const s = { width: size, height: size, fill: 'none', stroke: 'currentColor', strokeWidth: stroke, strokeLinecap: 'round', strokeLinejoin: 'round', ...style };
  switch (name) {
    case 'qr': return (<svg viewBox="0 0 24 24" style={s}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3M20 14v.01M14 20h.01M17 17v4M20 17h.01M20 20h.01"/></svg>);
    case 'cart': return (<svg viewBox="0 0 24 24" style={s}><path d="M3 4h2l2.5 12.5a2 2 0 0 0 2 1.5h8.5a2 2 0 0 0 2-1.5L22 8H6"/><circle cx="10" cy="21" r="1"/><circle cx="18" cy="21" r="1"/></svg>);
    case 'plus': return (<svg viewBox="0 0 24 24" style={s}><path d="M12 5v14M5 12h14"/></svg>);
    case 'minus': return (<svg viewBox="0 0 24 24" style={s}><path d="M5 12h14"/></svg>);
    case 'arrow-right': return (<svg viewBox="0 0 24 24" style={s}><path d="M5 12h14M13 5l7 7-7 7"/></svg>);
    case 'arrow-left': return (<svg viewBox="0 0 24 24" style={s}><path d="M19 12H5M11 5l-7 7 7 7"/></svg>);
    case 'check': return (<svg viewBox="0 0 24 24" style={s}><path d="M20 6L9 17l-5-5"/></svg>);
    case 'x': return (<svg viewBox="0 0 24 24" style={s}><path d="M18 6L6 18M6 6l12 12"/></svg>);
    case 'search': return (<svg viewBox="0 0 24 24" style={s}><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>);
    case 'menu': return (<svg viewBox="0 0 24 24" style={s}><path d="M4 6h16M4 12h16M4 18h16"/></svg>);
    case 'settings': return (<svg viewBox="0 0 24 24" style={s}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>);
    case 'bell': return (<svg viewBox="0 0 24 24" style={s}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M13.7 21a2 2 0 0 1-3.4 0"/></svg>);
    case 'chevron-right': return (<svg viewBox="0 0 24 24" style={s}><path d="M9 6l6 6-6 6"/></svg>);
    case 'chevron-down': return (<svg viewBox="0 0 24 24" style={s}><path d="M6 9l6 6 6-6"/></svg>);
    case 'clock': return (<svg viewBox="0 0 24 24" style={s}><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>);
    case 'flame': return (<svg viewBox="0 0 24 24" style={s}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c3 0 5-2 5-5 0-2-1-3.5-2-5-1.5 1-3 2.5-3 4 0 1-1 2-2 2s-2-1-2-2.5C7 8 8 6 9 5c-3 1-5.5 4-5.5 7.5C3.5 17 7 21 12 21s8.5-4 8.5-8.5"/></svg>);
    case 'home': return (<svg viewBox="0 0 24 24" style={s}><path d="M3 12l9-9 9 9M5 10v10h14V10"/></svg>);
    case 'list': return (<svg viewBox="0 0 24 24" style={s}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>);
    case 'grid': return (<svg viewBox="0 0 24 24" style={s}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>);
    case 'chart': return (<svg viewBox="0 0 24 24" style={s}><path d="M3 3v18h18M7 14l4-4 4 4 5-5"/></svg>);
    case 'users': return (<svg viewBox="0 0 24 24" style={s}><circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M17 11a4 4 0 1 0 0-6M22 21v-1a6 6 0 0 0-4-5.7"/></svg>);
    case 'table': return (<svg viewBox="0 0 24 24" style={s}><path d="M4 9h16M4 9c0-2 1-4 8-4s8 2 8 4M4 9c0 1.5 1 3 3 3h10c2 0 3-1.5 3-3M7 12v8M17 12v8"/></svg>);
    case 'kitchen': return (<svg viewBox="0 0 24 24" style={s}><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M7 6h.01M11 6h.01"/></svg>);
    case 'eye': return (<svg viewBox="0 0 24 24" style={s}><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>);
    case 'edit': return (<svg viewBox="0 0 24 24" style={s}><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>);
    case 'trash': return (<svg viewBox="0 0 24 24" style={s}><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>);
    case 'wifi': return (<svg viewBox="0 0 24 24" style={s}><path d="M5 12.55a11 11 0 0 1 14 0M8.5 16a6 6 0 0 1 7 0M2 8.82a15 15 0 0 1 20 0"/><circle cx="12" cy="20" r="0.5" fill="currentColor"/></svg>);
    case 'battery': return (<svg viewBox="0 0 24 24" style={s}><rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2"/><rect x="4" y="9" width="13" height="6" fill="currentColor" stroke="none"/></svg>);
    case 'signal': return (<svg viewBox="0 0 24 24" style={s}><path d="M2 18v2M7 14v6M12 10v10M17 6v14M22 2v18"/></svg>);
    case 'star': return (<svg viewBox="0 0 24 24" style={s}><path d="M12 2l3 7h7l-6 4 2 8-6-4-6 4 2-8-6-4h7z"/></svg>);
    case 'leaf': return (<svg viewBox="0 0 24 24" style={s}><path d="M21 3c-7 0-14 4-14 12 0 2 1 4 2 5 5-2 10-7 11-12M3 21c0-4 4-8 8-10"/></svg>);
    case 'download': return (<svg viewBox="0 0 24 24" style={s}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>);
    case 'printer': return (<svg viewBox="0 0 24 24" style={s}><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/></svg>);
    case 'utensils': return (<svg viewBox="0 0 24 24" style={s}><path d="M3 2v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2M5 11v11M14 2c-1 0-2 2-2 5s1 5 2 5h1v9"/></svg>);
    default: return null;
  }
};

/* StatusBar — for phone frame */
const StatusBar = ({ time = '9:41' }) => (
  <div className="status">
    <span>{time}</span>
    <span className="right">
      <Icon name="signal" size={14} stroke={2.2} />
      <Icon name="wifi" size={14} stroke={2.2} />
      <Icon name="battery" size={20} stroke={2.2} />
    </span>
  </div>
);

/* Quinta wordmark — fictional brand, premium minimal */
const Wordmark = ({ size = 22, color = 'var(--fg)' }) => (
  <span className="display" style={{ fontSize: size, color, letterSpacing: '-0.03em', lineHeight: 1 }}>
    Quinta<span style={{ color: 'var(--accent)' }}>.</span>
  </span>
);

/* Mini QR — pure SVG, not real */
const QRBlock = ({ size = 96, seed = 1 }) => {
  const N = 21;
  const r = React.useMemo(() => {
    const out = [];
    let s = seed * 9301 + 49297;
    for (let i = 0; i < N * N; i++) {
      s = (s * 9301 + 49297) % 233280;
      out.push((s / 233280) > 0.55 ? 1 : 0);
    }
    // corner markers
    const mark = (cx, cy) => {
      for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
        const i = (cy + y) * N + (cx + x);
        if (y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4)) out[i] = 1;
        else out[i] = 0;
      }
    };
    mark(0, 0); mark(N - 7, 0); mark(0, N - 7);
    return out;
  }, [seed]);
  const cell = size / N;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block' }}>
      <rect width={size} height={size} fill="var(--surface)" />
      {r.map((v, i) => v ? (
        <rect key={i} x={(i % N) * cell} y={Math.floor(i / N) * cell} width={cell} height={cell} fill="var(--fg)" />
      ) : null)}
    </svg>
  );
};

Object.assign(window, { Icon, StatusBar, Wordmark, QRBlock });
