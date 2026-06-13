/* Mesa — landing page · part 2: kitchen showcase, how-it-works, AI,
   enterprise, pricing, testimonial, CTA, footer + app shell */

/* ── Kitchen showcase (mini live kanban) ── */
const KitchenShowcase = () => {
  const cols = [
    { label: 'Pending', color: 'var(--accent)', orders: [
      { t: 14, m: '4m', items: ['Funghi & truffle', 'Burrata', 'Cacio e pepe'], urgent: false },
      { t: 3, m: '6m', items: ['2× Margherita', 'Caesar'], urgent: false },
    ]},
    { label: 'Preparing', color: 'oklch(0.55 0.13 75)', orders: [
      { t: 11, m: 'now', items: ['Pappardelle', 'Funghi 12"', 'Affogato'], urgent: true },
      { t: 7, m: '4m', items: ['Branzino', 'Focaccia'], urgent: false },
    ]},
    { label: 'Ready', color: 'var(--ok)', orders: [
      { t: 2, m: '✓', items: ['Margherita', 'Sparkling'], urgent: false },
    ]},
  ];
  return (
    <section style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--hairline)', borderBottom: '1px solid var(--hairline)' }}>
      <div className="lp-wrap-wide" style={{ padding: '88px 32px', display: 'grid', gridTemplateColumns: '0.85fr 1.15fr', gap: 56, alignItems: 'center' }}>
        <div className="reveal">
          <span className="eyebrow" style={{ color: 'var(--accent)' }}>The pass</span>
          <h2 className="display" style={{ fontSize: 'clamp(34px, 4vw, 50px)', lineHeight: 1.02, margin: '14px 0 18px', letterSpacing: '-0.025em' }}>
            A kitchen board your line can read at a glance.
          </h2>
          <p style={{ fontSize: 16, color: 'var(--fg-2)', lineHeight: 1.6, margin: '0 0 24px' }}>
            Every order lands as a ticket and moves left to right as it’s made. Overdue orders glow. Modifiers and allergy notes are impossible to miss. No printer, no torn chits, no “who has table 11?”
          </p>
          <div style={{ display: 'flex', gap: 28 }}>
            {[['Real-time', 'order sync'], ['Overdue', 'alerts'], ['One-tap', 'status']].map(([a, b]) => (
              <div key={b}><div style={{ fontSize: 15, fontWeight: 600 }}>{a}</div><div style={{ fontSize: 13, color: 'var(--fg-3)' }}>{b}</div></div>
            ))}
          </div>
        </div>

        {/* mini kanban */}
        <div className="card reveal" style={{ padding: 0, overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600 }}>
              <span style={{ width: 7, height: 7, borderRadius: 999, background: 'var(--ok)', boxShadow: '0 0 0 3px oklch(0.55 0.10 150 / .2)' }}></span>
              Live orders
            </span>
            <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)' }}>FRI · 8:14 PM</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1, background: 'var(--hairline)' }}>
            {cols.map(col => (
              <div key={col.label} style={{ background: 'var(--surface)', minHeight: 320 }}>
                <div style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 7, borderBottom: '1px solid var(--hairline)' }}>
                  <span style={{ width: 6, height: 6, borderRadius: 999, background: col.color }}></span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{col.label}</span>
                  <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>{col.orders.length}</span>
                </div>
                <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {col.orders.map((o, i) => (
                    <div key={i} style={{ border: '1px solid var(--hairline)', borderRadius: 8, padding: 10, background: 'var(--bg)', boxShadow: o.urgent ? '0 0 0 2px var(--accent)' : 'none', position: 'relative' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <span className="display" style={{ fontSize: 18 }}>T·{String(o.t).padStart(2, '0')}</span>
                        <span className="mono" style={{ fontSize: 9, padding: '2px 6px', borderRadius: 999, background: o.urgent ? 'var(--accent)' : 'var(--bg-2)', color: o.urgent ? '#fff' : 'var(--fg-2)' }}>{o.m}</span>
                      </div>
                      <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {o.items.map(it => <div key={it} style={{ fontSize: 11, color: 'var(--fg-2)' }}>{it}</div>)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ── How it works ── */
const HowItWorks = () => {
  const steps = [
    { n: '01', t: 'Build your menu', d: 'Upload a PDF or photo and let AI import it — or add items, prices, variants and photos by hand in minutes.' },
    { n: '02', t: 'Print your QR codes', d: 'Generate a code per table or per venue and print tidy tent cards. Set them down and you’re open.' },
    { n: '03', t: 'Start taking orders', d: 'Guests scan and order. Tickets hit the kitchen instantly. You watch sales climb from the dashboard.' },
  ];
  return (
    <section style={{ padding: '96px 0' }}>
      <div className="lp-wrap-wide">
        <div className="reveal" style={{ textAlign: 'center', marginBottom: 52 }}>
          <span className="eyebrow">Live in an afternoon</span>
          <h2 className="display" style={{ fontSize: 'clamp(34px, 4vw, 52px)', lineHeight: 1.02, margin: '14px 0 0', letterSpacing: '-0.025em' }}>Three steps to your first order.</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, position: 'relative' }}>
          {steps.map((s, i) => (
            <div key={s.n} className="reveal" style={{ transitionDelay: `${i * 100}ms` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                <span className="display" style={{ fontSize: 30, color: 'var(--accent)' }}>{s.n}</span>
                <span style={{ flex: 1, height: 1, background: 'var(--hairline-2)' }}></span>
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 600, margin: '0 0 10px', letterSpacing: '-0.01em' }}>{s.t}</h3>
              <p style={{ fontSize: 14, color: 'var(--fg-2)', lineHeight: 1.6, margin: 0 }}>{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ── AI band (dark, premium) ── */
const AIBand = () => (
  <section style={{ background: 'var(--fg)', color: 'var(--bg)', overflow: 'hidden', position: 'relative' }}>
    <div className="lp-dotgrid" style={{ position: 'absolute', inset: 0, opacity: 0.06 }}></div>
    <div className="lp-wrap-wide" style={{ position: 'relative', padding: '88px 32px' }}>
      <div className="reveal" style={{ maxWidth: 620, marginBottom: 48 }}>
        <span className="eyebrow" style={{ color: 'var(--accent)' }}>Mesa Intelligence</span>
        <h2 className="display" style={{ fontSize: 'clamp(34px, 4vw, 52px)', lineHeight: 1.04, margin: '14px 0 16px', letterSpacing: '-0.025em' }}>
          The menu that learns what sells.
        </h2>
        <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.62)', lineHeight: 1.6, margin: 0 }}>
          Mesa watches every order and turns it into action — what to prep, what to push, and what to pull. Built in, not bolted on.
        </p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
        {[
          { icon: 'flame', t: 'AI menu import', d: 'Turn a PDF or photo into a structured, described, categorized menu in seconds.' },
          { icon: 'eye', t: 'Photo enhancement', d: 'Low-light phone shots become crisp, appetizing menu images automatically.' },
          { icon: 'chart', t: 'Sales insights', d: 'Upsell pairings, prep forecasts, and weak-item alerts — written in plain English.' },
        ].map((f, i) => (
          <div key={f.t} className="reveal" style={{ padding: 24, border: '1px solid rgba(255,255,255,0.12)', borderRadius: 14, background: 'rgba(255,255,255,0.03)', transitionDelay: `${i * 80}ms` }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}><Icon name={f.icon} size={18}/></div>
            <h3 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 8px' }}>{f.t}</h3>
            <p style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.6)', lineHeight: 1.55, margin: 0 }}>{f.d}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ── Enterprise / security ── */
const Enterprise = () => (
  <section style={{ padding: '96px 0' }}>
    <div className="lp-wrap-wide" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, alignItems: 'center' }}>
      <div className="reveal">
        <span className="eyebrow">Multi-tenant by design</span>
        <h2 className="display" style={{ fontSize: 'clamp(32px, 4vw, 48px)', lineHeight: 1.04, margin: '14px 0 18px', letterSpacing: '-0.025em' }}>
          Built for one table or a thousand.
        </h2>
        <p style={{ fontSize: 16, color: 'var(--fg-2)', lineHeight: 1.6, margin: '0 0 24px' }}>
          Every restaurant gets fully isolated data, its own menu, its own QR codes, and its own branded pages. Run a single café or a national group from one console — Mesa scales with you.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          {[
            ['Isolated tenant data', 'Row-level security per venue'],
            ['Custom subdomains', 'order.yourbrand.com'],
            ['Role-based access', 'Owner, manager, staff'],
            ['99.99% uptime', 'Redundant, audited infra'],
          ].map(([a, b]) => (
            <div key={a} style={{ display: 'flex', gap: 10 }}>
              <span style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 1 }}><Icon name="check" size={16} stroke={2.4}/></span>
              <div><div style={{ fontSize: 14, fontWeight: 600 }}>{a}</div><div style={{ fontSize: 13, color: 'var(--fg-3)' }}>{b}</div></div>
            </div>
          ))}
        </div>
      </div>

      {/* visual: tenant tiles */}
      <div className="reveal card" style={{ padding: 28, background: 'var(--bg-2)' }}>
        <div className="mono" style={{ fontSize: 10, color: 'var(--fg-3)', letterSpacing: '0.12em', marginBottom: 16 }}>YOUR GROUP · 4 VENUES</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[['Quinta · Bowery', '16 tables', 'var(--accent)'], ['Quinta · SoHo', '22 tables', 'var(--ok)'], ['Osteria 9', '12 tables', 'oklch(0.55 0.13 75)'], ['Blue Fig', '30 tables', 'oklch(0.52 0.14 230)']].map(([n, t, c]) => (
            <div key={n} style={{ background: 'var(--surface)', border: '1px solid var(--hairline)', borderRadius: 10, padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: 999, background: c }}></span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{n}</span>
              </div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--fg-3)', marginTop: 8 }}>{t.toUpperCase()} · LIVE</div>
              <div style={{ marginTop: 10, height: 4, borderRadius: 999, background: 'var(--bg-3)', overflow: 'hidden' }}>
                <div style={{ width: `${50 + Math.random() * 40}%`, height: '100%', background: c }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

/* ── Pricing ── */
const Pricing = () => {
  const tiers = [
    { name: 'Starter', price: '$0', unit: '/mo', tagline: 'For a single small venue testing the waters.', cta: 'Start free', pop: false,
      feats: ['1 venue · up to 10 tables', 'QR menu & ordering', 'Live kitchen board', 'Basic analytics', 'Email support'] },
    { name: 'Pro', price: '$89', unit: '/mo per venue', tagline: 'For busy restaurants running full service on Mesa.', cta: 'Start 14-day trial', pop: true,
      feats: ['Unlimited tables', 'AI menu import & photos', 'Advanced analytics & insights', 'Online payments', 'Custom branding', 'Priority support'] },
    { name: 'Enterprise', price: 'Custom', unit: '', tagline: 'For groups and franchises operating at scale.', cta: 'Book a demo', pop: false,
      feats: ['Multi-venue console', 'Custom subdomains', 'SSO & role management', 'POS & WhatsApp integrations', 'SLA & dedicated manager', 'Onboarding & training'] },
  ];
  return (
    <section id="pricing" style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--hairline)', padding: '96px 0' }}>
      <div className="lp-wrap-wide">
        <div className="reveal" style={{ textAlign: 'center', maxWidth: 620, margin: '0 auto 52px' }}>
          <span className="eyebrow">Pricing</span>
          <h2 className="display" style={{ fontSize: 'clamp(34px, 4vw, 52px)', lineHeight: 1.02, margin: '14px 0 14px', letterSpacing: '-0.025em' }}>Priced to pay for itself.</h2>
          <p style={{ fontSize: 16, color: 'var(--fg-2)', margin: 0 }}>No hardware. No setup fees. Cancel anytime.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, alignItems: 'start' }}>
          {tiers.map((t, i) => (
            <div key={t.name} className="lp-price-pop reveal" style={{
              background: t.pop ? 'var(--fg)' : 'var(--surface)',
              color: t.pop ? 'var(--bg)' : 'var(--fg)',
              border: '1px solid ' + (t.pop ? 'var(--fg)' : 'var(--hairline)'),
              borderRadius: 'var(--r-lg)', padding: 30, position: 'relative',
              boxShadow: t.pop ? 'var(--shadow-lg)' : 'var(--shadow-sm)',
              transitionDelay: `${i * 70}ms`,
              transform: t.pop ? 'scale(1.03)' : 'none',
            }}>
              {t.pop && <span className="badge" style={{ position: 'absolute', top: -11, left: 30, background: 'var(--accent)', color: '#fff', border: 'none' }}>MOST POPULAR</span>}
              <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '0.02em' }}>{t.name}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: '14px 0 6px' }}>
                <span className="display" style={{ fontSize: 48, lineHeight: 1 }}>{t.price}</span>
                <span style={{ fontSize: 13, color: t.pop ? 'rgba(255,255,255,0.6)' : 'var(--fg-3)' }}>{t.unit}</span>
              </div>
              <p style={{ fontSize: 13.5, color: t.pop ? 'rgba(255,255,255,0.65)' : 'var(--fg-3)', lineHeight: 1.5, margin: '0 0 22px', minHeight: 40 }}>{t.tagline}</p>
              <a href="#cta" className="btn btn-block" style={{
                textDecoration: 'none', marginBottom: 24,
                background: t.pop ? 'var(--accent)' : 'var(--fg)', color: t.pop ? '#fff' : 'var(--bg)',
                borderColor: t.pop ? 'var(--accent)' : 'var(--fg)', padding: '13px 18px',
              }}>{t.cta}</a>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 11 }}>
                {t.feats.map(f => (
                  <li key={f} style={{ display: 'flex', gap: 10, fontSize: 13.5, alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 1 }}><Icon name="check" size={15} stroke={2.4}/></span>
                    <span style={{ color: t.pop ? 'rgba(255,255,255,0.85)' : 'var(--fg-2)' }}>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ── Testimonial ── */
const Testimonial = () => (
  <section id="customers" style={{ padding: '96px 0' }}>
    <div className="lp-wrap reveal" style={{ maxWidth: 880, textAlign: 'center' }}>
      <span className="eyebrow" style={{ color: 'var(--accent)' }}>Quinta · Bowery, NYC</span>
      <blockquote className="display" style={{ fontSize: 'clamp(28px, 3.6vw, 44px)', lineHeight: 1.18, letterSpacing: '-0.02em', margin: '22px 0 28px' }}>
        “We turned 40% more tables on a Friday without adding a single server. Mesa paid for itself in the first weekend — and the kitchen actually <em style={{ color: 'var(--accent)' }}>thanked us.</em>”
      </blockquote>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <div style={{ width: 46, height: 46, borderRadius: 999, background: 'var(--fg)', color: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-serif)', fontSize: 22 }}>S</div>
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>Sofia Marchetti</div>
          <div style={{ fontSize: 13, color: 'var(--fg-3)' }}>Owner, Quinta</div>
        </div>
      </div>
    </div>
  </section>
);

/* ── Final CTA ── */
const FinalCTA = () => (
  <section id="cta" style={{ padding: '20px 0 96px' }}>
    <div className="lp-wrap-wide reveal">
      <div style={{ position: 'relative', overflow: 'hidden', background: 'var(--accent)', borderRadius: 'var(--r-xl)', padding: '72px 56px', textAlign: 'center', color: '#fff' }}>
        <div className="lp-dotgrid" style={{ position: 'absolute', inset: 0, opacity: 0.12 }}></div>
        <div style={{ position: 'relative' }}>
          <h2 className="display" style={{ fontSize: 'clamp(38px, 5vw, 64px)', lineHeight: 1.0, margin: '0 0 18px', letterSpacing: '-0.03em', color: '#fff' }}>
            Open for orders<br/>by tonight.
          </h2>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.85)', margin: '0 0 30px', maxWidth: 520, marginInline: 'auto' }}>
            Start free, no card required. Bring your menu — or let our AI build it for you.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#" className="btn btn-lg" style={{ textDecoration: 'none', background: '#fff', color: 'var(--fg)', borderColor: '#fff' }}>Start free <Icon name="arrow-right" size={16}/></a>
            <a href="#" className="btn btn-lg" style={{ textDecoration: 'none', background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.5)' }}>Talk to sales</a>
          </div>
        </div>
      </div>
    </div>
  </section>
);

/* ── Footer ── */
const Footer = () => {
  const cols = [
    ['Product', ['Guest ordering', 'Kitchen board', 'Menu management', 'Analytics', 'AI import']],
    ['Solutions', ['Cafés', 'Fine dining', 'Bars', 'Multi-venue groups', 'Franchises']],
    ['Company', ['About', 'Customers', 'Careers', 'Blog', 'Contact']],
    ['Legal', ['Privacy', 'Terms', 'Security', 'DPA', 'Status']],
  ];
  return (
    <footer style={{ background: 'var(--fg)', color: 'var(--bg)', paddingTop: 64 }}>
      <div className="lp-wrap-wide" style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 1fr 1fr 1fr', gap: 32, paddingBottom: 56 }}>
        <div>
          <Mesa size={22} color="var(--bg)"/>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.55)', lineHeight: 1.6, margin: '16px 0 0', maxWidth: 260 }}>
            The table-side operating system for modern restaurants.
          </p>
        </div>
        {cols.map(([h, items]) => (
          <div key={h}>
            <div className="mono" style={{ fontSize: 10, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.4)', marginBottom: 14 }}>{h.toUpperCase()}</div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {items.map(it => <li key={it}><a href="#" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontSize: 14 }}>{it}</a></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="lp-wrap-wide" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '22px 32px', flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>© 2026 Mesa, Inc. · A fictional demo brand.</span>
          <span className="mono" style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>MADE FOR RESTAURANTS · SOC 2 TYPE II</span>
        </div>
      </div>
    </footer>
  );
};

/* ── Landing tweaks ── */
const LP_FONTS = {
  editorial: { serif: '"Instrument Serif", Georgia, serif', sans: '"Geist", sans-serif', track: '-0.025em' },
  modernist: { serif: '"DM Serif Display", Georgia, serif', sans: '"Space Grotesk", sans-serif', track: '-0.015em' },
  classic:   { serif: '"Playfair Display", Georgia, serif', sans: '"Manrope", sans-serif', track: '-0.02em' },
  romantic:  { serif: '"Cormorant Garamond", Georgia, serif', sans: '"Onest", sans-serif', track: '-0.015em' },
};
const LandingTweaks = () => {
  const [t, setTweak] = useTweaks(window.TWEAK_DEFAULTS);
  React.useEffect(() => {
    document.documentElement.style.setProperty('--accent', t.accent);
    const f = LP_FONTS[t.fontPair] || LP_FONTS.editorial;
    document.documentElement.style.setProperty('--font-serif', f.serif);
    document.documentElement.style.setProperty('--font-sans', f.sans);
    document.documentElement.style.setProperty('--serif-track', f.track);
  }, [t.accent, t.fontPair]);
  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Accent color"/>
      <TweakColor label="Accent" value={t.accent} onChange={(v) => setTweak('accent', v)}
        options={['#D95D39', '#2D6CA2', '#5E7C4A', '#8B3A3A']}/>
      <TweakSection label="Type pairing"/>
      <TweakSelect label="Pair" value={t.fontPair} onChange={(v) => setTweak('fontPair', v)}
        options={[{value:'editorial',label:'Editorial — Instrument + Geist'},{value:'modernist',label:'Modernist — DM Serif + Space Grotesk'},{value:'classic',label:'Classic — Playfair + Manrope'},{value:'romantic',label:'Romantic — Cormorant + Onest'}]}/>
    </TweaksPanel>
  );
};

/* ── App ── */
const LandingApp = () => {
  useReveal();
  return (
    <>
      <LandingTweaks/>
      <LandingNav/>
      <Hero/>
      <Trust/>
      <StatsBand/>
      <ProductShowcase/>
      <FeatureGrid/>
      <KitchenShowcase/>
      <HowItWorks/>
      <AIBand/>
      <Enterprise/>
      <Pricing/>
      <Testimonial/>
      <FinalCTA/>
      <Footer/>
    </>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<LandingApp/>);
