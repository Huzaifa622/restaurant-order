/* Admin: Kitchen Orders Dashboard + Analytics */

/* ─────────────── Kitchen / Live Orders ─────────────── */
const ScreenAdminKitchen = () => {
  const orders = [
    {
      id: 'Q-2151', table: 14, area: 'Patio', placed: '4m ago', eta: '10m',
      status: 'pending', items: [
        { q: 1, n: 'Funghi & truffle (14")', mods: 'Extra truffle, Burrata center' },
        { q: 1, n: 'Burrata, peach, basil' },
        { q: 1, n: 'Cacio e pepe', mods: 'Light pepper' },
      ], total: 64.07, note: 'Birthday — bring with sparkler',
    },
    {
      id: 'Q-2150', table: 3, area: 'Window', placed: '6m ago', eta: '8m',
      status: 'pending', items: [
        { q: 2, n: 'Margherita' },
        { q: 1, n: 'Caesar salad' },
      ], total: 48.50,
    },
    {
      id: 'Q-2149', table: 7, area: 'Bar', placed: '8m ago', eta: '4m',
      status: 'prep', items: [
        { q: 1, n: 'Branzino al forno' },
        { q: 1, n: 'Focaccia' },
        { q: 2, n: 'Vermentino glass' },
      ], total: 86.00,
    },
    {
      id: 'Q-2148', table: 11, area: 'Main', placed: '14m ago', eta: 'now',
      status: 'prep', items: [
        { q: 1, n: 'Pappardelle al ragù' },
        { q: 1, n: 'Funghi & truffle (12")' },
        { q: 2, n: 'House red' },
        { q: 1, n: 'Affogato' },
      ], total: 124.20, urgent: true,
    },
    {
      id: 'Q-2147', table: 2, area: 'Window', placed: '18m ago', eta: 'ready',
      status: 'ready', items: [
        { q: 1, n: 'Margherita' },
        { q: 1, n: 'Sparkling water' },
      ], total: 22.00,
    },
    {
      id: 'Q-2146', table: 9, area: 'Main', placed: '21m ago', eta: 'ready',
      status: 'ready', items: [
        { q: 1, n: 'Cacio e pepe' },
        { q: 1, n: 'Tiramisu' },
      ], total: 32.50,
    },
    {
      id: 'Q-2145', table: 5, area: 'Bar', placed: '28m ago', eta: 'delivered',
      status: 'delivered', items: [
        { q: 1, n: 'Diavola' },
      ], total: 18.00,
    },
  ];

  const columns = [
    { k: 'pending', label: 'Pending', color: 'var(--accent)' },
    { k: 'prep', label: 'Preparing', color: 'oklch(0.55 0.13 75)' },
    { k: 'ready', label: 'Ready', color: 'var(--ok)' },
    { k: 'delivered', label: 'Delivered', color: 'var(--fg-4)' },
  ];

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      {/* Custom topbar with KPIs */}
      <div style={{ padding: '16px 28px', borderBottom: '1px solid var(--hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="display" style={{ fontSize: 28, margin: 0, lineHeight: 1 }}>Live orders</h1>
          <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 4 }} className="mono">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: 999, background: 'var(--ok)', boxShadow: '0 0 0 3px oklch(0.55 0.10 150 / .2)' }}></span>
              LIVE · FRI 8:14 PM · 7 ACTIVE
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          {[
            { l: 'Avg prep', v: '12m', d: '-2m' },
            { l: 'In queue', v: '4', d: null },
            { l: 'Tonight', v: '$1,847', d: '↑12%' },
          ].map(k => (
            <div key={k.l} style={{ textAlign: 'right' }}>
              <div className="mono" style={{ fontSize: 10, color: 'var(--fg-3)', letterSpacing: '0.1em' }}>{k.l.toUpperCase()}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, justifyContent: 'flex-end' }}>
                <span className="display" style={{ fontSize: 22, lineHeight: 1 }}>{k.v}</span>
                {k.d && <span style={{ fontSize: 11, color: 'var(--ok)' }}>{k.d}</span>}
              </div>
            </div>
          ))}
          <div style={{ width: 1, height: 32, background: 'var(--hairline)' }}></div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn" style={{ padding: 8 }}><Icon name="bell" size={15}/></button>
            <button className="btn" style={{ padding: 8 }}><Icon name="grid" size={15}/></button>
          </div>
        </div>
      </div>

      {/* Kanban */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: 'var(--hairline)', minHeight: 0 }}>
        {columns.map(col => {
          const colOrders = orders.filter(o => o.status === col.k);
          return (
            <div key={col.k} style={{ background: 'var(--bg)', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div style={{ padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--hairline)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 7, height: 7, borderRadius: 999, background: col.color }}></span>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{col.label}</span>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)' }}>{colOrders.length}</span>
                </div>
                <Icon name="chevron-down" size={14} style={{ color: 'var(--fg-3)' }}/>
              </div>
              <div className="scroll" style={{ flex: 1, padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {colOrders.map(o => (
                  <div key={o.id} style={{
                    background: 'var(--surface)', border: '1px solid var(--hairline)',
                    borderRadius: 'var(--r-md)', padding: 12, position: 'relative',
                    boxShadow: o.urgent ? '0 0 0 2px var(--accent), 0 4px 16px rgba(217,93,57,0.2)' : 'var(--shadow-sm)',
                  }}>
                    {o.urgent && (
                      <div style={{ position: 'absolute', top: -8, left: 10, background: 'var(--accent)', color: 'var(--bg)',
                        fontSize: 9, padding: '2px 7px', borderRadius: 999, fontWeight: 600, letterSpacing: '0.06em' }} className="mono">
                        OVERDUE
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                          <span className="display" style={{ fontSize: 22, lineHeight: 1 }}>T·{String(o.table).padStart(2, '0')}</span>
                          <span style={{ fontSize: 10, color: 'var(--fg-3)' }} className="mono">{o.area.toUpperCase()}</span>
                        </div>
                        <div className="mono" style={{ fontSize: 10, color: 'var(--fg-3)', marginTop: 1 }}>{o.id} · {o.placed}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{
                          fontSize: 11, padding: '2px 7px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 4,
                          background: o.eta === 'now' || o.urgent ? 'var(--accent)' : 'var(--bg-2)',
                          color: o.eta === 'now' || o.urgent ? 'var(--bg)' : 'var(--fg-2)',
                        }} className="mono">
                          <Icon name="clock" size={10} stroke={2}/> {o.eta}
                        </div>
                      </div>
                    </div>

                    <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {o.items.map((it, i) => (
                        <li key={i} style={{ fontSize: 13, lineHeight: 1.35, display: 'flex', gap: 8 }}>
                          <span className="mono" style={{ color: 'var(--fg-3)', minWidth: 14, fontSize: 11, paddingTop: 1 }}>{it.q}×</span>
                          <span style={{ flex: 1 }}>
                            <span>{it.n}</span>
                            {it.mods && <span style={{ display: 'block', fontSize: 11, color: 'var(--fg-3)', marginTop: 1 }}>+ {it.mods}</span>}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {o.note && (
                      <div style={{ marginTop: 10, padding: '6px 10px', background: 'var(--accent-soft)', color: 'var(--accent)', borderRadius: 'var(--r-sm)', fontSize: 11, display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                        <Icon name="flame" size={11} style={{ flexShrink: 0, marginTop: 1 }}/>
                        <span>{o.note}</span>
                      </div>
                    )}

                    <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px dashed var(--hairline)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)' }}>${o.total.toFixed(2)}</span>
                      {col.k === 'pending' && <button className="btn btn-primary" style={{ padding: '5px 10px', fontSize: 12 }}>Start →</button>}
                      {col.k === 'prep' && <button className="btn btn-accent" style={{ padding: '5px 10px', fontSize: 12 }}>Mark ready →</button>}
                      {col.k === 'ready' && <button className="btn" style={{ padding: '5px 10px', fontSize: 12, background: 'var(--fg)', color: 'var(--bg)', borderColor: 'var(--fg)' }}>Delivered →</button>}
                      {col.k === 'delivered' && <span style={{ fontSize: 11, color: 'var(--fg-3)' }}><Icon name="check" size={11}/> Closed</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ─────────────── Analytics ─────────────── */
const Sparkline = ({ data, color = 'var(--fg)', height = 40, width = 140, fill = true }) => {
  const max = Math.max(...data), min = Math.min(...data);
  const range = Math.max(max - min, 1);
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * width,
    height - ((v - min) / range) * height * 0.85 - 3
  ]);
  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {fill && <path d={`${path} L ${width} ${height} L 0 ${height} Z`} fill={color} opacity={0.08}/>}
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.5" fill={color}/>
    </svg>
  );
};

const ScreenAdminAnalytics = () => {
  const hourly = [3, 5, 8, 12, 18, 24, 28, 22, 30, 38, 42, 36, 28, 32, 24, 18];
  const labels = ['11a', '12p', '1p', '2p', '3p', '4p', '5p', '6p', '7p', '8p', '9p', '10p'];

  const top = [
    { n: 'Margherita', orders: 142, rev: 2272, trend: [12, 14, 13, 18, 16, 22, 24] },
    { n: 'Funghi & truffle', orders: 98, rev: 1862, trend: [8, 10, 12, 11, 14, 16, 18] },
    { n: 'Cacio e pepe', orders: 87, rev: 1566, trend: [10, 12, 11, 9, 14, 13, 15] },
    { n: 'Branzino al forno', orders: 64, rev: 2048, trend: [6, 8, 7, 9, 10, 11, 12] },
    { n: 'Tiramisu', orders: 58, rev: 638, trend: [5, 7, 9, 8, 10, 11, 9] },
  ];

  const weak = [
    { n: 'Quattro formaggi', orders: 12, rev: 240, drop: -34 },
    { n: 'Calabrese', orders: 22, rev: 462, drop: -18 },
    { n: 'Insalata di mare', orders: 8, rev: 192, drop: -42 },
  ];

  return (
    <div style={{ height: '100%', overflow: 'auto', background: 'var(--bg)' }}>
      <AdminTopbar
        title="Analytics"
        subtitle="Last 7 days · compared to previous week"
        actions={(<>
          <button className="btn"><Icon name="clock" size={14}/> Last 7 days <Icon name="chevron-down" size={12}/></button>
          <button className="btn"><Icon name="download" size={14}/> Export</button>
        </>)}
      />

      <div style={{ padding: 28, display: 'grid', gap: 20 }}>
        {/* KPI row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { l: 'Revenue', v: '$12,840', d: '+18.2%', up: true, tr: [80, 90, 85, 100, 95, 110, 124] },
            { l: 'Orders', v: '487', d: '+12.4%', up: true, tr: [40, 45, 42, 50, 55, 58, 62] },
            { l: 'Avg ticket', v: '$26.36', d: '+5.1%', up: true, tr: [22, 24, 23, 25, 24, 26, 26] },
            { l: 'Repeat scans', v: '38%', d: '-2.1%', up: false, tr: [42, 40, 41, 39, 40, 38, 38] },
          ].map(k => (
            <div key={k.l} className="card" style={{ padding: 18 }}>
              <div className="mono" style={{ fontSize: 10, color: 'var(--fg-3)', letterSpacing: '0.12em' }}>{k.l.toUpperCase()}</div>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 8 }}>
                <span className="display" style={{ fontSize: 36, lineHeight: 1, letterSpacing: '-0.02em' }}>{k.v}</span>
                <Sparkline data={k.tr} width={70} height={32}/>
              </div>
              <div style={{ fontSize: 12, color: k.up ? 'var(--ok)' : 'var(--danger)', marginTop: 6 }}>
                {k.d} <span style={{ color: 'var(--fg-3)' }}>vs prev week</span>
              </div>
            </div>
          ))}
        </div>

        {/* Peak hours + AI insights */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 16 }}>
          <div className="card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>Order volume by hour</h3>
                <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 4 }} className="mono">FRIDAY · ALL TABLES</div>
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: 11, color: 'var(--fg-3)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, background: 'var(--fg)' }}></span>This Fri</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, background: 'var(--bg-3)' }}></span>Last Fri</span>
              </div>
            </div>
            {/* Bars */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 160, position: 'relative' }}>
              {hourly.map((v, i) => {
                const peak = v === Math.max(...hourly);
                return (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                    <div style={{ width: '100%', position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', height: '100%' }}>
                      {peak && <span className="mono" style={{ position: 'absolute', top: -4, fontSize: 10, color: 'var(--accent)', whiteSpace: 'nowrap' }}>PEAK · {v}</span>}
                      <div style={{ width: '70%', height: `${(v / Math.max(...hourly)) * 88}%`, background: peak ? 'var(--accent)' : 'var(--fg)', borderRadius: '3px 3px 0 0' }}></div>
                      <div style={{ width: '40%', height: `${(v * 0.85 / Math.max(...hourly)) * 88}%`, background: 'var(--bg-3)', borderRadius: '3px 3px 0 0', marginLeft: 2 }}></div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', marginTop: 8, gap: 4 }}>
              {hourly.map((v, i) => (
                <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: 10, color: 'var(--fg-3)' }} className="mono">{labels[i] || ''}</div>
              ))}
            </div>
          </div>

          {/* AI insights */}
          <div className="card" style={{ padding: 22, background: 'var(--fg)', color: 'var(--bg)', border: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Icon name="flame" size={14} style={{ color: 'var(--accent)' }}/>
              <span className="mono" style={{ fontSize: 10, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.6)' }}>AI INSIGHTS · 3 NEW</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 14 }}>
              {[
                { t: 'Pair the truffle pizza with Vermentino', d: 'Tables that order both spend 31% more. Suggest it at item view.', cta: 'Try suggestion' },
                { t: 'Cacio e pepe is selling out Thursdays', d: 'You ran out 3 of last 4 weeks at ~9pm. Prep 18% more.', cta: 'Adjust prep' },
                { t: 'Insalata di mare is dragging', d: 'Down 42% — consider rotating off the menu or refresh the photo.', cta: null },
              ].map((ins, i) => (
                <div key={i} style={{ paddingBottom: i < 2 ? 14 : 0, borderBottom: i < 2 ? '1px solid rgba(255,255,255,0.08)' : 'none' }}>
                  <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.3 }}>{ins.t}</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 4, lineHeight: 1.45 }}>{ins.d}</div>
                  {ins.cta && <button className="btn" style={{ marginTop: 8, padding: '4px 10px', fontSize: 11, background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.16)', color: 'var(--bg)' }}>{ins.cta} →</button>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top & weak items */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 16 }}>
          <div className="card" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>Top-selling items</h3>
              <button className="btn btn-ghost" style={{ fontSize: 12 }}>See all <Icon name="chevron-right" size={12}/></button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ color: 'var(--fg-3)', fontSize: 10, letterSpacing: '0.1em' }} className="mono">
                  <th style={{ textAlign: 'left', padding: '6px 0', fontWeight: 400 }}>#</th>
                  <th style={{ textAlign: 'left', padding: '6px 0', fontWeight: 400 }}>ITEM</th>
                  <th style={{ textAlign: 'right', padding: '6px 0', fontWeight: 400 }}>ORDERS</th>
                  <th style={{ textAlign: 'right', padding: '6px 0', fontWeight: 400 }}>REVENUE</th>
                  <th style={{ textAlign: 'right', padding: '6px 0', fontWeight: 400, width: 100 }}>TREND</th>
                </tr>
              </thead>
              <tbody>
                {top.map((it, i) => (
                  <tr key={it.n} style={{ borderTop: '1px solid var(--hairline)' }}>
                    <td style={{ padding: '14px 0', color: 'var(--fg-3)' }} className="mono">{String(i + 1).padStart(2, '0')}</td>
                    <td style={{ padding: '14px 0', fontWeight: 500 }}>{it.n}</td>
                    <td style={{ padding: '14px 0', textAlign: 'right' }} className="mono">{it.orders}</td>
                    <td style={{ padding: '14px 0', textAlign: 'right' }} className="mono">${it.rev.toLocaleString()}</td>
                    <td style={{ padding: '14px 0', textAlign: 'right' }}>
                      <Sparkline data={it.trend} width={80} height={24} fill={false} color="var(--ok)"/>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>Watch list</h3>
            <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 4 }}>Items losing ground this week</div>
            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 0 }}>
              {weak.map((it, i) => (
                <div key={it.n} style={{ padding: '12px 0', borderTop: i ? '1px solid var(--hairline)' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{it.n}</div>
                    <div className="mono" style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 2 }}>{it.orders} ORDERS · ${it.rev}</div>
                  </div>
                  <span className="badge" style={{ background: 'oklch(0.55 0.18 25 / .12)', color: 'var(--danger)', borderColor: 'transparent' }}>
                    {it.drop}%
                  </span>
                </div>
              ))}
            </div>
            <button className="btn btn-block" style={{ marginTop: 16, fontSize: 12 }}>
              <Icon name="flame" size={13}/> Get AI suggestions to fix
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { ScreenAdminKitchen, ScreenAdminAnalytics, Sparkline });
