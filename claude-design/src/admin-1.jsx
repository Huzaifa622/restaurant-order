/* Admin: shared shell + Onboarding + Menu Management + Tables/QR
   Mobile-first web — designed at 1280×800 desktop in browser frame,
   but layouts collapse cleanly. */

const AdminSidebar = ({ active }) => {
  const items = [
    { k: 'orders', label: 'Live orders', icon: 'kitchen', badge: 4 },
    { k: 'menu', label: 'Menu', icon: 'utensils' },
    { k: 'tables', label: 'Tables & QR', icon: 'table' },
    { k: 'analytics', label: 'Analytics', icon: 'chart' },
    { k: 'staff', label: 'Staff', icon: 'users' },
    { k: 'settings', label: 'Settings', icon: 'settings' },
  ];
  return (
    <aside style={{
      width: 220, flex: '0 0 220px', borderRight: '1px solid var(--hairline)',
      background: 'var(--bg)', display: 'flex', flexDirection: 'column',
      padding: '20px 14px',
    }}>
      <div style={{ padding: '4px 8px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Wordmark size={20}/>
        <span className="badge" style={{ fontSize: 9 }}>ADMIN</span>
      </div>
      <div style={{ padding: '8px', borderRadius: 'var(--r-md)', background: 'var(--bg-2)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: 'var(--r-sm)', background: 'var(--fg)', color: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-serif)', fontSize: 18 }}>Q</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 500 }}>Quinta · Bowery</div>
          <div style={{ fontSize: 10, color: 'var(--fg-3)' }} className="mono">PLAN · PRO</div>
        </div>
        <Icon name="chevron-down" size={14}/>
      </div>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {items.map(it => (
          <div key={it.k} style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px',
            borderRadius: 'var(--r-sm)', fontSize: 13,
            background: active === it.k ? 'var(--surface)' : 'transparent',
            color: active === it.k ? 'var(--fg)' : 'var(--fg-2)',
            fontWeight: active === it.k ? 500 : 400,
            border: active === it.k ? '1px solid var(--hairline)' : '1px solid transparent',
            cursor: 'pointer',
          }}>
            <Icon name={it.icon} size={15}/>
            <span style={{ flex: 1 }}>{it.label}</span>
            {it.badge && <span className="badge accent" style={{ padding: '1px 6px', fontSize: 10 }}>{it.badge}</span>}
          </div>
        ))}
      </nav>
      <div style={{ marginTop: 'auto', padding: 12, background: 'var(--bg-2)', borderRadius: 'var(--r-md)' }}>
        <div style={{ fontSize: 11, color: 'var(--fg-3)', marginBottom: 4 }}>Tonight</div>
        <div className="display" style={{ fontSize: 22, lineHeight: 1 }}>$1,847</div>
        <div style={{ fontSize: 11, color: 'var(--ok)', marginTop: 2 }}>↑ 12% vs last Fri</div>
      </div>
    </aside>
  );
};

const AdminTopbar = ({ title, subtitle, actions }) => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '20px 28px', borderBottom: '1px solid var(--hairline)',
  }}>
    <div>
      <h1 className="display" style={{ fontSize: 32, margin: 0, lineHeight: 1 }}>{title}</h1>
      {subtitle && <div style={{ fontSize: 13, color: 'var(--fg-3)', marginTop: 4 }}>{subtitle}</div>}
    </div>
    {actions && <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{actions}</div>}
  </div>
);

/* ─────────────── Onboarding ─────────────── */
const ScreenOnboarding = () => {
  const [step, setStep] = React.useState(1);
  const steps = [
    { n: 1, label: 'Account' },
    { n: 2, label: 'Restaurant' },
    { n: 3, label: 'Menu' },
    { n: 4, label: 'Live' },
  ];
  return (
    <div style={{ height: '100%', display: 'flex', background: 'var(--bg)' }}>
      {/* Left rail */}
      <div style={{ width: 340, flex: '0 0 340px', background: 'var(--fg)', color: 'var(--bg)', padding: '36px 32px', display: 'flex', flexDirection: 'column' }}>
        <Wordmark size={22} color="var(--bg)" />
        <h2 className="display" style={{ fontSize: 36, lineHeight: 1.05, margin: '60px 0 16px', letterSpacing: '-0.02em' }}>
          A digital menu,<br/><em style={{ color: 'var(--accent)', fontStyle: 'italic' }}>up in ten minutes.</em>
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, lineHeight: 1.55, marginBottom: 28 }}>
          Add your menu, print your QRs, start taking orders. We handle the rest.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 24 }}>
          {steps.map(s => {
            const done = s.n < step, active = s.n === step;
            return (
              <div key={s.n} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', opacity: done || active ? 1 : 0.45 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: 999,
                  border: '1.5px solid ' + (active || done ? 'var(--accent)' : 'rgba(255,255,255,0.3)'),
                  background: done ? 'var(--accent)' : 'transparent',
                  color: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 600, fontFamily: 'var(--font-mono)',
                }}>{done ? <Icon name="check" size={12} stroke={3}/> : s.n}</div>
                <span style={{ fontSize: 14, fontWeight: active ? 500 : 400 }}>{s.label}</span>
              </div>
            );
          })}
        </div>

        <div style={{ marginTop: 'auto', fontSize: 11, color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-mono)' }}>
          STEP {step} OF 4 · NO CARD REQUIRED
        </div>
      </div>

      {/* Right form */}
      <div style={{ flex: 1, padding: '64px 56px', overflow: 'auto' }}>
        <div style={{ maxWidth: 480 }}>
          <div className="mono" style={{ fontSize: 11, color: 'var(--fg-3)', letterSpacing: '0.12em' }}>STEP 2 · RESTAURANT</div>
          <h1 className="display" style={{ fontSize: 40, margin: '10px 0 8px', lineHeight: 1.05 }}>Tell us about the place.</h1>
          <p style={{ color: 'var(--fg-3)', fontSize: 14, margin: 0, lineHeight: 1.5 }}>
            This is how customers will see your menu when they scan.
          </p>

          <div style={{ marginTop: 32, display: 'grid', gap: 16 }}>
            <div>
              <label className="label">Restaurant name</label>
              <input className="input" defaultValue="Quinta"/>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="label">Cuisine</label>
                <select className="select"><option>Mediterranean</option><option>Italian</option></select>
              </div>
              <div>
                <label className="label">Price range</label>
                <select className="select"><option>$$ — Casual</option><option>$$$ — Mid</option></select>
              </div>
            </div>
            <div>
              <label className="label">Logo</label>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 64, height: 64, borderRadius: 'var(--r-md)', background: 'var(--fg)', color: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-serif)', fontSize: 32 }}>Q</div>
                <div style={{ flex: 1 }}>
                  <button className="btn">Upload logo</button>
                  <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 6 }}>PNG or SVG · square works best</div>
                </div>
              </div>
            </div>
            <div>
              <label className="label">Address</label>
              <input className="input" defaultValue="84 Bowery, New York, NY 10013"/>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="label">Opens</label>
                <input className="input" defaultValue="5:00 PM"/>
              </div>
              <div>
                <label className="label">Closes</label>
                <input className="input" defaultValue="11:00 PM"/>
              </div>
            </div>

            {/* AI shortcut */}
            <div style={{ padding: 14, border: '1px dashed var(--hairline-2)', borderRadius: 'var(--r-md)', background: 'var(--surface)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <div style={{ width: 32, height: 32, borderRadius: 'var(--r-sm)', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="flame" size={16}/>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>Skip the typing — drop your existing menu</div>
                <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 2 }}>Upload a PDF or photo. We'll extract items, prices, and categories for you.</div>
              </div>
              <button className="btn" style={{ fontSize: 12 }}>Try it</button>
            </div>
          </div>

          <div style={{ marginTop: 36, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button className="btn btn-ghost">← Back</button>
            <button className="btn btn-accent btn-lg">Continue <Icon name="arrow-right" size={15}/></button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────── Menu Management ─────────────── */
const ScreenAdminMenu = () => {
  const [selected, setSelected] = React.useState('i5');
  const categories = [
    { name: 'Starters', count: 6, active: false },
    { name: 'Mains', count: 8, active: false },
    { name: 'Pizza', count: 11, active: true },
    { name: 'Pasta', count: 7, active: false },
    { name: 'Sides', count: 5, active: false },
    { name: 'Drinks', count: 14, active: false },
    { name: 'Dessert', count: 4, active: false },
  ];
  const items = [
    { id: 'i4', name: 'Margherita', price: 16, status: 'live', orders: 142 },
    { id: 'i5', name: 'Funghi & truffle', price: 19, status: 'live', orders: 98, tag: 'Popular' },
    { id: 'i8', name: 'Diavola', price: 18, status: 'live', orders: 76 },
    { id: 'i9', name: 'Quattro formaggi', price: 20, status: 'live', orders: 54 },
    { id: 'i10', name: 'Bianca tartufata', price: 24, status: 'draft', orders: 0 },
    { id: 'i11', name: 'Capricciosa', price: 19, status: 'live', orders: 41 },
    { id: 'i12', name: 'Calabrese', price: 21, status: 'paused', orders: 22 },
  ];
  const cur = items.find(i => i.id === selected) || items[1];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <AdminTopbar
        title="Menu"
        subtitle="55 items across 7 categories · last edit 2h ago by Sofia"
        actions={(<>
          <button className="btn"><Icon name="download" size={14}/> Export</button>
          <button className="btn"><Icon name="flame" size={14}/> Import via AI</button>
          <button className="btn btn-primary"><Icon name="plus" size={14}/> New item</button>
        </>)}
      />
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '200px 1fr 380px', minHeight: 0 }}>
        {/* Categories */}
        <div style={{ borderRight: '1px solid var(--hairline)', padding: '16px 12px', overflow: 'auto' }}>
          <div style={{ fontSize: 11, color: 'var(--fg-3)', padding: '4px 8px 8px', letterSpacing: '0.12em' }} className="mono">CATEGORIES</div>
          {categories.map(c => (
            <div key={c.name} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '8px 10px', borderRadius: 'var(--r-sm)', fontSize: 13,
              background: c.active ? 'var(--surface)' : 'transparent',
              border: c.active ? '1px solid var(--hairline)' : '1px solid transparent',
              cursor: 'pointer', marginBottom: 2,
            }}>
              <span style={{ fontWeight: c.active ? 500 : 400 }}>{c.name}</span>
              <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)' }}>{c.count}</span>
            </div>
          ))}
          <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', marginTop: 8, fontSize: 12, color: 'var(--fg-3)' }}>
            <Icon name="plus" size={13}/> Add category
          </button>
        </div>

        {/* Item list */}
        <div style={{ overflow: 'auto' }}>
          <div style={{ padding: '12px 20px', display: 'flex', gap: 8, alignItems: 'center', borderBottom: '1px solid var(--hairline)' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Icon name="search" size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--fg-3)' }}/>
              <input className="input" placeholder="Search items…" style={{ paddingLeft: 34, fontSize: 13 }}/>
            </div>
            <button className="btn" style={{ fontSize: 12 }}>All status <Icon name="chevron-down" size={12}/></button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ color: 'var(--fg-3)', fontSize: 11, letterSpacing: '0.08em' }} className="mono">
                <th style={{ textAlign: 'left', padding: '10px 20px', fontWeight: 400 }}>ITEM</th>
                <th style={{ textAlign: 'right', padding: '10px 12px', fontWeight: 400, width: 80 }}>PRICE</th>
                <th style={{ textAlign: 'right', padding: '10px 12px', fontWeight: 400, width: 90 }}>30D</th>
                <th style={{ textAlign: 'center', padding: '10px 12px', fontWeight: 400, width: 80 }}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {items.map(it => {
                const sel = it.id === selected;
                return (
                  <tr key={it.id} onClick={() => setSelected(it.id)}
                    style={{
                      borderTop: '1px solid var(--hairline)', cursor: 'pointer',
                      background: sel ? 'var(--surface)' : 'transparent',
                    }}>
                    <td style={{ padding: '12px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 'var(--r-sm)', background: 'var(--bg-3)' }}></div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontWeight: sel ? 500 : 400 }}>{it.name}</span>
                            {it.tag && <span className="badge accent" style={{ fontSize: 9, padding: '1px 6px' }}>{it.tag}</span>}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--fg-3)' }} className="mono">SKU-{it.id.toUpperCase()}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 12px', textAlign: 'right' }} className="mono">${it.price}</td>
                    <td style={{ padding: '12px 12px', textAlign: 'right', color: 'var(--fg-3)' }} className="mono">{it.orders || '—'}</td>
                    <td style={{ padding: '12px 12px', textAlign: 'center' }}>
                      <span className={'badge ' + (it.status === 'live' ? 'ok' : it.status === 'paused' ? 'warn' : '')}>
                        <span className="badge-dot"></span>{it.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Item editor */}
        <div style={{ borderLeft: '1px solid var(--hairline)', background: 'var(--surface)', overflow: 'auto' }}>
          <div style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)', letterSpacing: '0.12em' }}>EDIT ITEM</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button className="btn btn-ghost" style={{ padding: 6 }}><Icon name="eye" size={15}/></button>
                <button className="btn btn-ghost" style={{ padding: 6 }}><Icon name="trash" size={15}/></button>
              </div>
            </div>

            <div style={{ height: 140, borderRadius: 'var(--r-md)', background: '#c9b896', position: 'relative', overflow: 'hidden', marginBottom: 16 }}>
              <div className="placeholder-img" style={{ position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.4 }}>{cur.name}</div>
              <button className="btn" style={{ position: 'absolute', bottom: 8, right: 8, fontSize: 11, padding: '4px 8px' }}>
                <Icon name="flame" size={11}/> Enhance with AI
              </button>
            </div>

            <label className="label">Name</label>
            <input className="input" defaultValue={cur.name}/>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}>
              <div><label className="label">Price</label><input className="input mono" defaultValue={cur.price}/></div>
              <div><label className="label">Category</label><select className="select"><option>Pizza</option></select></div>
            </div>

            <label className="label" style={{ marginTop: 12 }}>Description</label>
            <textarea className="textarea" rows={3} defaultValue="Cremini, shiitake, fontina, black truffle pecorino, thyme." style={{ resize: 'none' }}/>

            <div style={{ marginTop: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 500 }}>Variants</span>
                <button className="btn btn-ghost" style={{ fontSize: 11, padding: '2px 6px' }}><Icon name="plus" size={11}/> Add</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[{ n: '12"', p: 0 }, { n: '14"', p: 4 }].map(v => (
                  <div key={v.n} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg-2)', borderRadius: 'var(--r-sm)', fontSize: 13 }}>
                    <span>{v.n}</span>
                    <span className="mono" style={{ color: 'var(--fg-3)' }}>{v.p ? `+$${v.p}` : 'base'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 500 }}>Extras</span>
                <button className="btn btn-ghost" style={{ fontSize: 11, padding: '2px 6px' }}><Icon name="plus" size={11}/> Add</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[{ n: 'Extra truffle', p: 3 }, { n: 'Burrata center', p: 5 }, { n: 'White anchovies', p: 2 }].map(v => (
                  <div key={v.n} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg-2)', borderRadius: 'var(--r-sm)', fontSize: 13 }}>
                    <span>{v.n}</span>
                    <span className="mono" style={{ color: 'var(--fg-3)' }}>+${v.p}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: 22, display: 'flex', gap: 8 }}>
              <button className="btn" style={{ flex: 1 }}>Discard</button>
              <button className="btn btn-primary" style={{ flex: 1 }}>Save changes</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────── Tables & QR ─────────────── */
const ScreenAdminTables = () => {
  const tables = [
    { n: 1, seats: 2, status: 'free', area: 'Window' },
    { n: 2, seats: 2, status: 'active', orders: 2, total: 47, time: '22m', area: 'Window' },
    { n: 3, seats: 4, status: 'active', orders: 3, total: 124, time: '48m', area: 'Window' },
    { n: 4, seats: 4, status: 'free', area: 'Window' },
    { n: 5, seats: 2, status: 'active', orders: 1, total: 28, time: '8m', area: 'Bar' },
    { n: 6, seats: 2, status: 'free', area: 'Bar' },
    { n: 7, seats: 2, status: 'active', orders: 4, total: 86, time: '1h 12m', area: 'Bar' },
    { n: 8, seats: 6, status: 'reserved', area: 'Main' },
    { n: 9, seats: 4, status: 'active', orders: 2, total: 52, time: '14m', area: 'Main' },
    { n: 10, seats: 4, status: 'free', area: 'Main' },
    { n: 11, seats: 8, status: 'active', orders: 6, total: 218, time: '34m', area: 'Main' },
    { n: 12, seats: 2, status: 'free', area: 'Patio' },
    { n: 13, seats: 4, status: 'free', area: 'Patio' },
    { n: 14, seats: 4, status: 'active', orders: 3, total: 64, time: '4m', area: 'Patio', hot: true },
    { n: 15, seats: 2, status: 'reserved', area: 'Patio' },
    { n: 16, seats: 2, status: 'free', area: 'Patio' },
  ];
  const statusColor = {
    free: { bg: 'var(--bg-2)', fg: 'var(--fg-3)', dot: 'var(--fg-4)' },
    active: { bg: 'var(--accent-soft)', fg: 'var(--accent)', dot: 'var(--accent)' },
    reserved: { bg: 'oklch(0.70 0.13 75 / .15)', fg: 'oklch(0.45 0.13 75)', dot: 'oklch(0.55 0.13 75)' },
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <AdminTopbar
        title="Tables & QR"
        subtitle="16 tables · 9 active · 2 reserved"
        actions={(<>
          <button className="btn"><Icon name="printer" size={14}/> Print all QRs</button>
          <button className="btn btn-primary"><Icon name="plus" size={14}/> New table</button>
        </>)}
      />
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 400px', minHeight: 0 }}>
        {/* Floor grid */}
        <div style={{ padding: 24, overflow: 'auto' }}>
          {/* Filters */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 18, fontSize: 12 }}>
            {['All areas · 16', 'Window · 4', 'Bar · 3', 'Main · 4', 'Patio · 5'].map((f, i) => (
              <button key={f} className="btn" style={{
                background: i === 0 ? 'var(--fg)' : 'transparent',
                color: i === 0 ? 'var(--bg)' : 'var(--fg-2)',
                borderColor: i === 0 ? 'var(--fg)' : 'var(--hairline)',
                fontSize: 12, padding: '6px 12px',
              }}>{f}</button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {tables.map(t => {
              const c = statusColor[t.status];
              return (
                <div key={t.n} style={{
                  background: 'var(--surface)', border: '1px solid var(--hairline)',
                  borderRadius: 'var(--r-md)', padding: 14, position: 'relative',
                  cursor: 'pointer',
                  outline: t.hot ? '2px solid var(--accent)' : 'none',
                  outlineOffset: t.hot ? '-2px' : 0,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div className="mono" style={{ fontSize: 10, color: 'var(--fg-3)', letterSpacing: '0.1em' }}>{t.area.toUpperCase()}</div>
                      <div className="display" style={{ fontSize: 28, lineHeight: 1, marginTop: 2 }}>T·{String(t.n).padStart(2, '0')}</div>
                    </div>
                    <div style={{ width: 30, height: 30, background: 'var(--surface)', border: '1px solid var(--hairline)', borderRadius: 4, padding: 3 }}>
                      <QRBlock size={22} seed={t.n + 7}/>
                    </div>
                  </div>
                  <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{
                      fontSize: 11, padding: '3px 8px', borderRadius: 999,
                      background: c.bg, color: c.fg, display: 'inline-flex', alignItems: 'center', gap: 5,
                    }}>
                      <span style={{ width: 5, height: 5, borderRadius: 999, background: c.dot }}></span>
                      {t.status}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--fg-3)' }}><Icon name="users" size={11} style={{ verticalAlign: '-2px' }}/> {t.seats}</span>
                  </div>
                  {t.status === 'active' && (
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed var(--hairline)', fontSize: 11, color: 'var(--fg-2)', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{t.orders} {t.orders === 1 ? 'order' : 'orders'} · {t.time}</span>
                      <span className="mono">${t.total}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* QR detail panel */}
        <div style={{ borderLeft: '1px solid var(--hairline)', background: 'var(--surface)', overflow: 'auto', padding: 28 }}>
          <div className="mono" style={{ fontSize: 11, color: 'var(--fg-3)', letterSpacing: '0.12em' }}>TABLE 14 · PATIO</div>
          <h2 className="display" style={{ fontSize: 32, margin: '6px 0 4px' }}>Your QR code</h2>
          <div style={{ fontSize: 12, color: 'var(--fg-3)' }}>Scans open the menu, pre-set to this table.</div>

          {/* QR card */}
          <div style={{
            marginTop: 20, padding: 24, background: 'var(--bg)', border: '1px solid var(--hairline)',
            borderRadius: 'var(--r-lg)', display: 'flex', flexDirection: 'column', alignItems: 'center'
          }}>
            <div style={{ background: 'var(--surface)', padding: 12, borderRadius: 'var(--r-md)' }}>
              <QRBlock size={180} seed={14}/>
            </div>
            <div className="display" style={{ fontSize: 24, marginTop: 14, letterSpacing: '-0.02em' }}>Table 14</div>
            <div style={{ fontSize: 11, color: 'var(--fg-3)', fontFamily: 'var(--font-mono)', marginTop: 2 }}>quinta.app/q/4f8a2</div>
          </div>

          <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button className="btn"><Icon name="download" size={13}/> PNG</button>
            <button className="btn"><Icon name="download" size={13}/> PDF</button>
            <button className="btn" style={{ gridColumn: 'span 2' }}><Icon name="printer" size={13}/> Print tent card</button>
          </div>

          <hr className="hr" style={{ margin: '24px 0' }}/>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="label">Display name</label>
              <input className="input" defaultValue="Table 14"/>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div><label className="label">Seats</label><input className="input mono" defaultValue="4"/></div>
              <div><label className="label">Area</label><select className="select"><option>Patio</option></select></div>
            </div>
            <div>
              <label className="label">Branding</label>
              <div style={{ display: 'flex', gap: 6, fontSize: 12 }}>
                {['Mono', 'Logo center', 'Tent card'].map((b, i) => (
                  <button key={b} className="btn" style={{ flex: 1, padding: '8px 6px', fontSize: 12,
                    background: i === 1 ? 'var(--bg-2)' : 'transparent',
                    borderColor: i === 1 ? 'var(--fg)' : 'var(--hairline)' }}>{b}</button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 22, fontSize: 11, color: 'var(--fg-3)' }} className="mono">
            247 SCANS · 14 DAYS · LAST 4 MIN AGO
          </div>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { ScreenOnboarding, ScreenAdminMenu, ScreenAdminTables, AdminSidebar, AdminTopbar });
