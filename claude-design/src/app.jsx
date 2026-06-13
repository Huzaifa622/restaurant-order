/* App: assembles everything into a design canvas */

const BrowserChrome = ({ url, title, children, width, height }) => (
  <div style={{ width, background: 'var(--surface)', borderRadius: 'var(--r-md)', overflow: 'hidden', border: '1px solid var(--hairline-2)', boxShadow: 'var(--shadow-md)', display: 'flex', flexDirection: 'column' }}>
    <div style={{ background: 'var(--bg-2)', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid var(--hairline)', flex: '0 0 auto' }}>
      <div style={{ display: 'flex', gap: 6 }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map(c => (
          <span key={c} style={{ width: 11, height: 11, borderRadius: 999, background: c }}></span>
        ))}
      </div>
      <div style={{ flex: 1, padding: '4px 12px', borderRadius: 6, background: 'var(--surface)', border: '1px solid var(--hairline)', fontSize: 11, color: 'var(--fg-2)', textAlign: 'center', margin: '0 16px' }} className="mono">
        {url}
      </div>
      <div style={{ width: 60 }}></div>
    </div>
    <div style={{ flex: 1, minHeight: 0, height: height - 38 }}>{children}</div>
  </div>
);

/* Live customer prototype — fully clickable, persisted on its own */
const CustomerPrototype = () => {
  const [screen, setScreen] = React.useState('welcome');
  const [cartCount, setCartCount] = React.useState(2);
  const [activeItem, setActiveItem] = React.useState(null);

  const go = (s) => setScreen(s);
  const openItem = (it) => { setActiveItem(it); setScreen('item'); };
  const add = () => { setCartCount(c => c + 1); setScreen('menu'); };

  switch (screen) {
    case 'menu':   return <ScreenMenu onItem={openItem} cartCount={cartCount} onCart={() => go('cart')}/>;
    case 'item':   return <ScreenItem item={activeItem} onBack={() => go('menu')} onAdd={add}/>;
    case 'cart':   return <ScreenCart onBack={() => go('menu')} onPlace={() => go('status')}/>;
    case 'status': return <ScreenStatus onBack={() => go('menu')}/>;
    default:       return <ScreenWelcome onStart={() => go('menu')}/>;
  }
};

/* Intro card — design system declaration */
const IntroCard = () => (
  <div style={{ width: 920, padding: '48px 56px', background: 'var(--surface)', borderRadius: 'var(--r-lg)', border: '1px solid var(--hairline)', boxShadow: 'var(--shadow-sm)', display: 'flex', gap: 56 }}>
    <div style={{ flex: 1 }}>
      <div className="mono" style={{ fontSize: 11, color: 'var(--fg-3)', letterSpacing: '0.12em' }}>QUINTA · DESIGN OVERVIEW</div>
      <h1 className="display" style={{ fontSize: 64, lineHeight: 0.95, margin: '12px 0 18px', letterSpacing: '-0.025em' }}>
        Restaurant QR<br/>ordering<span style={{ color: 'var(--accent)' }}>,</span><br/><em>made simple.</em>
      </h1>
      <p style={{ fontSize: 15, color: 'var(--fg-2)', lineHeight: 1.55, maxWidth: 480, margin: 0 }}>
        Eight surfaces across one platform: the customer flow that opens when a diner scans, plus the admin tools restaurants use to run service. Premium minimal — mostly mono, big serif moments, a single warm accent.
      </p>

      <div style={{ marginTop: 32, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, maxWidth: 480 }}>
        {[
          { l: 'Customer', d: '5 mobile screens: scan → menu → item → cart → status' },
          { l: 'Admin', d: '5 desktop screens: onboarding, menu, tables/QR, kitchen, analytics' },
          { l: 'System', d: 'Geist + Instrument Serif, warm cream, single terracotta accent' },
          { l: 'Tweakable', d: 'Toggle accent color and density via the Tweaks panel' },
        ].map(b => (
          <div key={b.l} style={{ padding: '14px 16px', background: 'var(--bg-2)', borderRadius: 'var(--r-md)' }}>
            <div className="mono" style={{ fontSize: 10, color: 'var(--fg-3)', letterSpacing: '0.1em' }}>{b.l.toUpperCase()}</div>
            <div style={{ fontSize: 12, color: 'var(--fg-2)', marginTop: 4, lineHeight: 1.4 }}>{b.d}</div>
          </div>
        ))}
      </div>
    </div>

    <div style={{ flex: '0 0 200px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Type sample */}
      <div>
        <div className="mono" style={{ fontSize: 9, color: 'var(--fg-3)', letterSpacing: '0.12em', marginBottom: 6 }}>TYPE</div>
        <div className="display" style={{ fontSize: 36, lineHeight: 0.9 }}>Aa</div>
        <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 4 }}>Instrument Serif · display</div>
        <div style={{ fontSize: 22, marginTop: 12, fontWeight: 500 }}>Aa</div>
        <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 2 }}>Geist · UI</div>
      </div>
      {/* Color swatches */}
      <div>
        <div className="mono" style={{ fontSize: 9, color: 'var(--fg-3)', letterSpacing: '0.12em', marginBottom: 8 }}>COLOR</div>
        <div style={{ display: 'flex', gap: 6 }}>
          {[
            { c: 'var(--fg)', l: 'Ink' },
            { c: 'var(--accent)', l: 'Accent' },
            { c: 'var(--bg)', l: 'Cream', border: true },
            { c: 'var(--bg-3)', l: 'Sand', border: true },
          ].map(s => (
            <div key={s.l} style={{ flex: 1 }}>
              <div style={{ aspectRatio: '1', background: s.c, borderRadius: 'var(--r-sm)', border: s.border ? '1px solid var(--hairline)' : 'none' }}></div>
              <div style={{ fontSize: 9, color: 'var(--fg-3)', marginTop: 4 }} className="mono">{s.l.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </div>
      {/* Brand mark */}
      <div>
        <div className="mono" style={{ fontSize: 9, color: 'var(--fg-3)', letterSpacing: '0.12em', marginBottom: 8 }}>BRAND</div>
        <div style={{ padding: 16, background: 'var(--fg)', borderRadius: 'var(--r-md)', textAlign: 'center' }}>
          <Wordmark size={28} color="var(--bg)"/>
          <div className="mono" style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', marginTop: 6 }}>FICTIONAL DEMO</div>
        </div>
      </div>
    </div>
  </div>
);

/* Quinta tweaks panel */
const FONT_PAIRS = {
  editorial: {
    label: 'Editorial — Instrument + Geist',
    serif: '"Instrument Serif", Georgia, serif',
    sans: '"Geist", -apple-system, BlinkMacSystemFont, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
    serifTrack: '-0.025em',
    sansTrack: '-0.005em',
  },
  modernist: {
    label: 'Modernist — DM Serif + Space Grotesk',
    serif: '"DM Serif Display", Georgia, serif',
    sans: '"Space Grotesk", -apple-system, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
    serifTrack: '-0.015em',
    sansTrack: '-0.01em',
  },
  classic: {
    label: 'Classic — Playfair + Manrope',
    serif: '"Playfair Display", Georgia, serif',
    sans: '"Manrope", -apple-system, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
    serifTrack: '-0.02em',
    sansTrack: '-0.01em',
  },
  technical: {
    label: 'Technical — IBM Plex',
    serif: '"IBM Plex Serif", Georgia, serif',
    sans: '"IBM Plex Sans", -apple-system, sans-serif',
    mono: '"IBM Plex Mono", ui-monospace, monospace',
    serifTrack: '-0.015em',
    sansTrack: '-0.005em',
  },
  romantic: {
    label: 'Romantic — Cormorant + Onest',
    serif: '"Cormorant Garamond", Georgia, serif',
    sans: '"Onest", -apple-system, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
    serifTrack: '-0.015em',
    sansTrack: '-0.005em',
  },
};

const QuintaTweaks = () => {
  const [t, setTweak] = useTweaks(window.TWEAK_DEFAULTS);

  React.useEffect(() => {
    document.documentElement.style.setProperty('--accent', t.accent);
    document.documentElement.setAttribute('data-density', t.density);
    const pair = FONT_PAIRS[t.fontPair] || FONT_PAIRS.editorial;
    document.documentElement.style.setProperty('--font-serif', pair.serif);
    document.documentElement.style.setProperty('--font-sans', pair.sans);
    document.documentElement.style.setProperty('--font-mono', pair.mono);
    document.documentElement.style.setProperty('--serif-track', pair.serifTrack);
    document.documentElement.style.setProperty('--sans-track', pair.sansTrack);
  }, [t.accent, t.density, t.fontPair]);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Type pairing"/>
      <TweakSelect
        label="Pair"
        value={t.fontPair}
        onChange={(v) => setTweak('fontPair', v)}
        options={Object.keys(FONT_PAIRS).map(k => ({ value: k, label: FONT_PAIRS[k].label }))}
      />
      <TweakSection label="Accent color"/>
      <TweakColor
        label="Accent"
        value={t.accent}
        onChange={(v) => setTweak('accent', v)}
        options={['#D95D39', '#2D6CA2', '#5E7C4A', '#8B3A3A']}
      />
      <TweakSection label="Density"/>
      <TweakRadio
        label="UI"
        value={t.density}
        onChange={(v) => setTweak('density', v)}
        options={['comfortable', 'compact']}
      />
    </TweaksPanel>
  );
};

const App = () => (
  <>
    <QuintaTweaks/>
    <DesignCanvas initialZoom={0.7}>

      <DCSection id="intro" title="Quinta" subtitle="Premium-minimal restaurant QR ordering · all surfaces">
        <DCArtboard id="intro" label="Overview" width={920} height={520}
          style={{ background: 'var(--bg)' }}>
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IntroCard/>
          </div>
        </DCArtboard>
      </DCSection>

      <DCSection id="customer" title="Customer flow" subtitle="Mobile-first web · phone-sized · interactive — click through the prototype on the right">
        <DCArtboard id="cust-1" label="1 · Scan landing" width={390} height={800} style={{ background: 'transparent', padding: 0 }}>
          <ScreenWelcome onStart={() => {}}/>
        </DCArtboard>
        <DCArtboard id="cust-2" label="2 · Menu" width={390} height={800} style={{ background: 'transparent', padding: 0 }}>
          <ScreenMenu onItem={() => {}} cartCount={3} onCart={() => {}}/>
        </DCArtboard>
        <DCArtboard id="cust-3" label="3 · Item · variants & extras" width={390} height={800} style={{ background: 'transparent', padding: 0 }}>
          <ScreenItem item={MENU.items.find(i => i.id === 'i5')} onBack={() => {}} onAdd={() => {}}/>
        </DCArtboard>
        <DCArtboard id="cust-4" label="4 · Cart" width={390} height={800} style={{ background: 'transparent', padding: 0 }}>
          <ScreenCart onBack={() => {}} onPlace={() => {}}/>
        </DCArtboard>
        <DCArtboard id="cust-5" label="5 · Order status" width={390} height={800} style={{ background: 'transparent', padding: 0 }}>
          <ScreenStatus onBack={() => {}}/>
        </DCArtboard>
        <DCArtboard id="cust-proto" label="◉ Live prototype · clickable" width={390} height={800} style={{ background: 'transparent', padding: 0 }}>
          <CustomerPrototype/>
        </DCArtboard>
      </DCSection>

      <DCSection id="onboarding" title="Restaurant onboarding" subtitle="4-step setup · skip the typing with AI menu import">
        <DCArtboard id="onb" label="Onboarding · Step 2 · Restaurant details" width={1280} height={760}
          style={{ background: 'var(--bg)', padding: 0, overflow: 'hidden' }}>
          <BrowserChrome url="quinta.app/onboarding/2" width={1280} height={760}>
            <ScreenOnboarding/>
          </BrowserChrome>
        </DCArtboard>
      </DCSection>

      <DCSection id="admin-menu" title="Menu management" subtitle="Categories · items · variants & extras · AI photo enhance">
        <DCArtboard id="menu-admin" label="Menu · Pizza category" width={1440} height={820}
          style={{ background: 'var(--bg)', padding: 0, overflow: 'hidden' }}>
          <BrowserChrome url="quinta.app/admin/menu" width={1440} height={820}>
            <div style={{ display: 'flex', height: '100%' }}>
              <AdminSidebar active="menu"/>
              <div style={{ flex: 1, minWidth: 0 }}><ScreenAdminMenu/></div>
            </div>
          </BrowserChrome>
        </DCArtboard>
      </DCSection>

      <DCSection id="admin-tables" title="Tables & QR" subtitle="Floor grid · per-table QR · print tent cards">
        <DCArtboard id="tables-admin" label="Tables · Floor view + QR detail" width={1440} height={820}
          style={{ background: 'var(--bg)', padding: 0, overflow: 'hidden' }}>
          <BrowserChrome url="quinta.app/admin/tables" width={1440} height={820}>
            <div style={{ display: 'flex', height: '100%' }}>
              <AdminSidebar active="tables"/>
              <div style={{ flex: 1, minWidth: 0 }}><ScreenAdminTables/></div>
            </div>
          </BrowserChrome>
        </DCArtboard>
      </DCSection>

      <DCSection id="admin-kitchen" title="Kitchen · Live orders" subtitle="Kanban by status · OVERDUE highlight · per-card actions">
        <DCArtboard id="kitchen-admin" label="Kitchen · Friday 8:14 PM" width={1440} height={820}
          style={{ background: 'var(--bg)', padding: 0, overflow: 'hidden' }}>
          <BrowserChrome url="quinta.app/admin/orders" width={1440} height={820}>
            <div style={{ display: 'flex', height: '100%' }}>
              <AdminSidebar active="orders"/>
              <div style={{ flex: 1, minWidth: 0 }}><ScreenAdminKitchen/></div>
            </div>
          </BrowserChrome>
        </DCArtboard>
      </DCSection>

      <DCSection id="admin-analytics" title="Analytics" subtitle="KPIs · peak hours · top sellers · AI insights">
        <DCArtboard id="analytics-admin" label="Analytics · Last 7 days" width={1440} height={1100}
          style={{ background: 'var(--bg)', padding: 0, overflow: 'hidden' }}>
          <BrowserChrome url="quinta.app/admin/analytics" width={1440} height={1100}>
            <div style={{ display: 'flex', height: '100%' }}>
              <AdminSidebar active="analytics"/>
              <div style={{ flex: 1, minWidth: 0 }}><ScreenAdminAnalytics/></div>
            </div>
          </BrowserChrome>
        </DCArtboard>
      </DCSection>

    </DesignCanvas>
  </>
);

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
