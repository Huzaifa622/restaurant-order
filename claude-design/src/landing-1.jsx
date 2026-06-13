/* Mesa — landing page · part 1: nav, hero, trust, stats, features
   Platform brand = "Mesa". Quinta is the showcase restaurant.
   Reuses tokens.css + shared.jsx (Icon, QRBlock) + customer.jsx (ScreenMenu). */

/* ── Reveal-on-scroll hook ── */
const useReveal = () => {
  React.useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
};

/* ── Mesa wordmark ── */
const Mesa = ({ size = 22, color = 'var(--fg)' }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: size, color, letterSpacing: '-0.02em', fontFamily: 'var(--font-sans)' }}>
    <span style={{ width: size * 0.92, height: size * 0.92, borderRadius: 7, background: 'var(--accent)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-serif)', fontSize: size * 0.7, fontWeight: 400 }}>m</span>
    mesa
  </span>
);

/* ── Nav ── */
const LandingNav = () => {
  const links = [['Product', '#product'], ['Features', '#features'], ['Pricing', '#pricing'], ['Customers', '#customers']];
  return (
    <nav className="lp-nav">
      <div className="lp-wrap-wide" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 68 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Mesa size={22}/>
          <div style={{ display: 'flex', gap: 26 }} className="lp-navlinks">
            {links.map(([l, h]) => <a key={l} href={h} className="navlink">{l}</a>)}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <a href="#" className="navlink" style={{ fontWeight: 500 }}>Sign in</a>
          <a href="#cta" className="btn btn-primary" style={{ textDecoration: 'none', fontSize: 14 }}>Book a demo</a>
        </div>
      </div>
    </nav>
  );
};

/* ── Hero ── */
const Hero = () => (
  <header style={{ position: 'relative', overflow: 'hidden' }}>
    <div className="lp-dotgrid" style={{ position: 'absolute', inset: 0, opacity: 0.5, maskImage: 'radial-gradient(120% 80% at 70% 0%, #000 30%, transparent 75%)', WebkitMaskImage: 'radial-gradient(120% 80% at 70% 0%, #000 30%, transparent 75%)' }}></div>
    <div className="lp-wrap-wide" style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1.05fr 0.95fr', gap: 40, alignItems: 'center', padding: '72px 32px 88px' }}>
      {/* Left */}
      <div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 6px 6px 14px', borderRadius: 999, border: '1px solid var(--hairline-2)', background: 'var(--surface)', marginBottom: 26 }}>
          <span className="eyebrow" style={{ letterSpacing: '0.1em' }}>New · AI menu import</span>
          <span className="badge accent" style={{ background: 'var(--accent)', color: '#fff' }}>Live →</span>
        </div>
        <h1 className="display" style={{ fontSize: 'clamp(48px, 6vw, 82px)', lineHeight: 0.96, margin: '0 0 22px', letterSpacing: '-0.03em' }}>
          Turn every table<br/>into a <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>checkout.</em>
        </h1>
        <p style={{ fontSize: 19, lineHeight: 1.5, color: 'var(--fg-2)', margin: '0 0 32px', maxWidth: 520 }}>
          Mesa is the table-side operating system for restaurants. Guests scan, browse, and order from their phone — your kitchen, menu, and analytics run on one platform. No app, no hardware, no waiting.
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a href="#cta" className="btn btn-accent btn-lg" style={{ textDecoration: 'none' }}>Start free <Icon name="arrow-right" size={16}/></a>
          <a href="#product" className="btn btn-lg" style={{ textDecoration: 'none' }}>See it in action</a>
        </div>
        <div style={{ display: 'flex', gap: 28, marginTop: 36, flexWrap: 'wrap' }}>
          {[['10 min', 'to go live'], ['No app', 'for guests'], ['0%', 'order errors']].map(([v, l]) => (
            <div key={l}>
              <div className="display" style={{ fontSize: 28, lineHeight: 1 }}>{v}</div>
              <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 3 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right — live phone + floating cards */}
      <div style={{ position: 'relative', height: 720, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {/* glow */}
        <div style={{ position: 'absolute', width: 460, height: 460, borderRadius: '50%', background: 'var(--accent)', opacity: 0.12, filter: 'blur(80px)' }}></div>

        {/* phone (scaled live menu) */}
        <div style={{ transform: 'scale(0.82)', transformOrigin: 'center', position: 'relative', zIndex: 2 }}>
          <ScreenMenu onItem={() => {}} cartCount={3} onCart={() => {}}/>
        </div>

        {/* floating: order received */}
        <div className="card lp-float" style={{ position: 'absolute', top: 70, right: -6, zIndex: 3, width: 232, padding: 14, boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 8, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={18} stroke={2.4}/></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Order Q-2151 placed</div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>TABLE 14 · SENT TO KITCHEN</div>
            </div>
          </div>
        </div>

        {/* floating: kitchen ticket */}
        <div className="card lp-float-2" style={{ position: 'absolute', bottom: 86, left: -14, zIndex: 3, width: 210, padding: 14, boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
            <span className="display" style={{ fontSize: 20 }}>T·14</span>
            <span className="mono" style={{ fontSize: 10, padding: '2px 7px', borderRadius: 999, background: 'var(--accent)', color: '#fff' }}>NEW · 4m</span>
          </div>
          {['1× Funghi & truffle', '1× Burrata', '1× Cacio e pepe'].map(t => (
            <div key={t} style={{ fontSize: 12, color: 'var(--fg-2)', padding: '2px 0' }}>{t}</div>
          ))}
          <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px dashed var(--hairline)', display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--fg-3)' }} className="mono">
            <span>$64.07</span><span>CHEF MARCO</span>
          </div>
        </div>

        {/* floating: revenue chip */}
        <div className="card lp-float" style={{ position: 'absolute', bottom: 200, right: 6, zIndex: 3, padding: '10px 14px', boxShadow: 'var(--shadow-lg)', animationDelay: '-3s' }}>
          <div className="mono" style={{ fontSize: 9, color: 'var(--fg-3)', letterSpacing: '0.1em' }}>TONIGHT</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span className="display" style={{ fontSize: 22 }}>$1,847</span>
            <span style={{ fontSize: 11, color: 'var(--ok)' }}>↑12%</span>
          </div>
        </div>
      </div>
    </div>
  </header>
);

/* ── Trust / logo marquee ── */
const Trust = () => {
  const names = ['QUINTA', 'OSTERIA 9', 'BLUE FIG', 'KOJI BAR', 'THE LARDER', 'CASA NOVA', 'SALT & SEA', 'MERIDIAN', 'PALOMA'];
  const row = [...names, ...names];
  return (
    <section style={{ borderTop: '1px solid var(--hairline)', borderBottom: '1px solid var(--hairline)', padding: '28px 0', background: 'var(--surface)' }}>
      <div className="lp-wrap" style={{ textAlign: 'center', marginBottom: 20 }}>
        <span className="eyebrow">Powering service at 1,200+ restaurants</span>
      </div>
      <div style={{ overflow: 'hidden', maskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)' }}>
        <div className="lp-marquee-track">
          {row.map((n, i) => (
            <span key={i} className="display" style={{ fontSize: 26, color: 'var(--fg-4)', padding: '0 34px', whiteSpace: 'nowrap', letterSpacing: '-0.01em' }}>{n}</span>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ── Stats band (dark) ── */
const StatsBand = () => (
  <section style={{ background: 'var(--fg)', color: 'var(--bg)' }}>
    <div className="lp-wrap-wide" style={{ padding: '64px 32px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 32 }}>
      {[
        ['18%', 'higher average ticket', 'AI-driven upsells at the point of crave'],
        ['11m', 'faster table turns', 'No flagging down a server to order'],
        ['4.9M', 'orders processed', 'Across 1,200+ venues, zero downtime'],
        ['0', 'order-entry errors', 'Guests order exactly what they want'],
      ].map(([v, l, d], i) => (
        <div key={i} className="reveal" style={{ borderLeft: '1px solid rgba(255,255,255,0.14)', paddingLeft: 22, transitionDelay: `${i * 80}ms` }}>
          <div className="display" style={{ fontSize: 'clamp(44px, 4.5vw, 60px)', lineHeight: 0.95, letterSpacing: '-0.02em' }}>{v}</div>
          <div style={{ fontSize: 15, fontWeight: 500, marginTop: 10 }}>{l}</div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', marginTop: 6, lineHeight: 1.45 }}>{d}</div>
        </div>
      ))}
    </div>
  </section>
);

/* ── Product / big feature showcase ── */
const ProductShowcase = () => (
  <section id="product" style={{ padding: '96px 0 40px' }}>
    <div className="lp-wrap reveal" style={{ textAlign: 'center', maxWidth: 720, marginBottom: 56 }}>
      <span className="eyebrow">One platform · front to back</span>
      <h2 className="display" style={{ fontSize: 'clamp(36px, 4.5vw, 56px)', lineHeight: 1.02, margin: '16px 0 18px', letterSpacing: '-0.025em' }}>
        Everything between<br/>the scan and the bill.
      </h2>
      <p style={{ fontSize: 17, color: 'var(--fg-2)', lineHeight: 1.55, margin: 0 }}>
        Mesa replaces the printed menu, the order pad, the POS ticket, and the spreadsheet — with a single multi-tenant system your whole team runs from a browser.
      </p>
    </div>

    {/* Big feature: guest ordering */}
    <div className="lp-wrap-wide reveal">
      <div className="card" style={{ overflow: 'hidden', display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'stretch' }}>
        <div style={{ padding: '52px 56px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <span className="eyebrow" style={{ color: 'var(--accent)' }}>Guest ordering</span>
          <h3 className="display" style={{ fontSize: 38, lineHeight: 1.05, margin: '14px 0 16px' }}>A menu that sells, not just lists.</h3>
          <p style={{ fontSize: 15, color: 'var(--fg-2)', lineHeight: 1.6, margin: '0 0 24px' }}>
            Guests scan the QR at their table and land on a fast, beautiful menu — variants, extras, dietary tags and photos included. They build the order themselves and send it straight to the kitchen.
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {['No app download — opens in any browser', 'Variants, extras & special requests', 'Pay now or pay at the table'].map(t => (
              <li key={t} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}>
                <span style={{ width: 20, height: 20, borderRadius: 999, background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Icon name="check" size={12} stroke={3}/></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div style={{ position: 'relative', background: 'var(--bg-2)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', minHeight: 460 }}>
          <div className="lp-dotgrid" style={{ position: 'absolute', inset: 0, opacity: 0.5 }}></div>
          <div style={{ transform: 'scale(0.78) translateY(8%)', transformOrigin: 'bottom center', position: 'relative' }}>
            <ScreenItem item={MENU.items.find(i => i.id === 'i5')} onBack={() => {}} onAdd={() => {}}/>
          </div>
        </div>
      </div>
    </div>
  </section>
);

/* ── Feature grid ── */
const FeatureGrid = () => {
  const features = [
    { icon: 'qr', title: 'QR & table management', desc: 'Generate a unique QR per table or venue. Print tent cards in one click. Track which tables are active in real time.' },
    { icon: 'kitchen', title: 'Live kitchen dashboard', desc: 'Orders flow into a kanban board — Pending, Preparing, Ready, Delivered — with overdue alerts your line cooks can read across the pass.' },
    { icon: 'utensils', title: 'Menu management', desc: 'Categories, items, variants and extras. Schedule items, 86 in a tap, and update prices that sync instantly to every table.' },
    { icon: 'chart', title: 'Analytics that act', desc: 'Top sellers, peak hours, average ticket, repeat scans — with AI insights that tell you what to prep and what to drop.' },
    { icon: 'flame', title: 'AI menu import', desc: 'Drop a PDF or photo of your existing menu. Mesa extracts items, prices and categories, and writes the descriptions for you.' },
    { icon: 'users', title: 'Staff & roles', desc: 'Invite servers and kitchen staff with scoped permissions. Everyone sees exactly what they need, nothing they don’t.' },
  ];
  return (
    <section id="features" style={{ padding: '72px 0 96px' }}>
      <div className="lp-wrap-wide">
        <div className="reveal" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <span className="eyebrow">Built for the whole floor</span>
            <h2 className="display" style={{ fontSize: 'clamp(32px, 4vw, 48px)', lineHeight: 1.02, margin: '14px 0 0', letterSpacing: '-0.02em' }}>Six tools. One login.</h2>
          </div>
          <a href="#cta" className="btn" style={{ textDecoration: 'none' }}>Explore the platform <Icon name="arrow-right" size={15}/></a>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {features.map((f, i) => (
            <div key={f.title} className="card lp-feature reveal" style={{ padding: 26, transitionDelay: `${(i % 3) * 70}ms` }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--bg-2)', color: 'var(--fg)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
                <Icon name={f.icon} size={20}/>
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 600, margin: '0 0 8px', letterSpacing: '-0.01em' }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--fg-2)', lineHeight: 1.55, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

Object.assign(window, { useReveal, Mesa, LandingNav, Hero, Trust, StatsBand, ProductShowcase, FeatureGrid });
