/* Customer mobile flow: 5 screens
   1. Welcome (QR scan landing) — Table 14 greeting
   2. Menu browse — categories + items
   3. Item detail — variants & extras
   4. Cart
   5. Order placed — live status
*/

const MENU = {
  categories: ['Starters', 'Mains', 'Pizza', 'Pasta', 'Sides', 'Drinks', 'Dessert'],
  items: [
    { id: 'i1', cat: 'Starters', name: 'Burrata, peach, basil', price: 14, tag: 'Seasonal',
      desc: 'Creamy burrata over white peach, torn basil, aged balsamic, sea salt.', tone: '#e8d8b8' },
    { id: 'i2', cat: 'Starters', name: 'Focaccia & olive oil', price: 7,
      desc: 'House sourdough focaccia, rosemary, Sicilian olive oil.', tone: '#d9c79a' },
    { id: 'i3', cat: 'Mains', name: 'Branzino al forno', price: 32, tag: 'Chef pick',
      desc: 'Whole Mediterranean sea bass, lemon, fennel, capers, salsa verde.', tone: '#cfd8c8' },
    { id: 'i4', cat: 'Pizza', name: 'Margherita',  price: 16,
      desc: 'San Marzano tomato, fior di latte, basil, 24h cold-fermented dough.', tone: '#e6b7a3' },
    { id: 'i5', cat: 'Pizza', name: 'Funghi & truffle', price: 19, tag: 'Popular',
      desc: 'Cremini, shiitake, fontina, black truffle pecorino, thyme.', tone: '#c9b896' },
    { id: 'i6', cat: 'Pasta', name: 'Cacio e pepe', price: 18,
      desc: 'Tonnarelli, Pecorino Romano DOP, Tellicherry pepper.', tone: '#e9d9b3' },
    { id: 'i7', cat: 'Pasta', name: 'Pappardelle al ragù', price: 22,
      desc: '8-hour slow-braised short rib, red wine, soffritto.', tone: '#c69e7a' },
  ],
};

/* Screen 1 — Welcome / QR landing */
const ScreenWelcome = ({ onStart }) => (
  <div className="phone">
    <div className="notch"></div>
    <StatusBar />
    <div className="body" style={{ background: 'var(--surface)' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px 28px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Wordmark size={24} />
          <span className="badge"><span className="badge-dot" style={{ background: 'var(--ok)' }}></span>Open · til 11pm</span>
        </div>
        <div style={{ marginTop: 60 }}>
          <div className="mono" style={{ fontSize: 11, color: 'var(--fg-3)', letterSpacing: '0.15em' }}>TABLE 14 · INDOOR</div>
          <h1 className="display" style={{ fontSize: 52, lineHeight: 0.98, margin: '14px 0 18px', letterSpacing: '-0.03em' }}>
            Good evening,<br/><span style={{ fontStyle: 'italic', color: 'var(--accent)' }}>buon&nbsp;appetito.</span>
          </h1>
          <p style={{ fontSize: 15, color: 'var(--fg-2)', lineHeight: 1.5, maxWidth: 300, margin: 0 }}>
            Browse the menu, order from your phone, and we'll bring it to your table — no waiting, no app.
          </p>
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 24 }}>
          <div style={{ display: 'flex', gap: 10, color: 'var(--fg-3)', fontSize: 12 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="clock" size={13}/> 14 min avg</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="leaf" size={13}/> Veg options</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="flame" size={13}/> 87 today</span>
          </div>
          <button className="btn btn-lg btn-accent btn-block" onClick={onStart}>
            View menu <Icon name="arrow-right" size={16}/>
          </button>
          <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--fg-3)' }} className="mono">
            QUINTA · 84 BOWERY · ESTABLISHED 2021
          </div>
        </div>
      </div>
      <div className="home-indicator"></div>
    </div>
  </div>
);

/* Screen 2 — Menu browse */
const ScreenMenu = ({ onItem, cartCount, onCart }) => {
  const [active, setActive] = React.useState('Mains');
  const filtered = MENU.items.filter(i => i.cat === active || active === 'All');
  return (
    <div className="phone">
      <div className="notch"></div>
      <StatusBar />
      <div className="body" style={{ background: 'var(--surface)' }}>
        {/* Header */}
        <div style={{ padding: '14px 24px 12px', borderBottom: '1px solid var(--hairline)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--fg-3)', letterSpacing: '0.12em' }}>TABLE 14</div>
              <Wordmark size={20} />
            </div>
            <button className="btn btn-ghost" style={{ padding: 8 }}><Icon name="search" size={18}/></button>
          </div>
        </div>
        {/* Category bar */}
        <div className="no-scrollbar" style={{ display: 'flex', gap: 4, overflowX: 'auto', padding: '12px 24px', borderBottom: '1px solid var(--hairline)' }}>
          {MENU.categories.map(c => (
            <button key={c} onClick={() => setActive(c)}
              className="btn"
              style={{
                padding: '7px 14px', borderRadius: 999, fontSize: 13,
                background: active === c ? 'var(--fg)' : 'transparent',
                color: active === c ? 'var(--bg)' : 'var(--fg-2)',
                borderColor: active === c ? 'var(--fg)' : 'var(--hairline)',
                whiteSpace: 'nowrap', flex: '0 0 auto',
              }}>{c}</button>
          ))}
        </div>
        {/* Items */}
        <div className="scroll" style={{ flex: 1, padding: '16px 24px 100px' }}>
          <div className="display" style={{ fontSize: 28, marginBottom: 4 }}>{active}</div>
          <div style={{ fontSize: 12, color: 'var(--fg-3)' }} className="mono">{filtered.length} ITEMS</div>
          <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {filtered.map(it => (
              <div key={it.id} onClick={() => onItem(it)}
                style={{ display: 'flex', gap: 14, cursor: 'pointer', alignItems: 'flex-start' }}>
                <div style={{ flex: 1, paddingTop: 2 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>{it.name}</h3>
                    {it.tag && <span className="badge accent">{it.tag}</span>}
                  </div>
                  <p style={{ margin: '4px 0 8px', fontSize: 13, color: 'var(--fg-3)', lineHeight: 1.45 }}>{it.desc}</p>
                  <div className="mono" style={{ fontSize: 13, color: 'var(--fg)' }}>${it.price}</div>
                </div>
                <div style={{ flex: '0 0 84px', height: 84, borderRadius: 'var(--r-md)', background: it.tone, position: 'relative', overflow: 'hidden' }}>
                  <div className="placeholder-img" style={{ width: '100%', height: '100%', mixBlendMode: 'multiply', opacity: 0.5 }}>
                    {it.name.split(' ')[0]}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* Sticky cart */}
        {cartCount > 0 && (
          <div style={{ position: 'absolute', left: 16, right: 16, bottom: 24, zIndex: 40 }}>
            <button onClick={onCart} className="btn btn-block"
              style={{ background: 'var(--fg)', color: 'var(--bg)', borderColor: 'var(--fg)', padding: '14px 18px', justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ background: 'var(--accent)', color: 'var(--bg)', borderRadius: 6, fontSize: 12, padding: '2px 7px', fontWeight: 600 }}>{cartCount}</span>
                Review order
              </span>
              <span className="mono" style={{ fontSize: 13 }}>$54.00</span>
            </button>
          </div>
        )}
      </div>
      <div className="home-indicator"></div>
    </div>
  );
};

/* Screen 3 — Item detail with variants/extras */
const ScreenItem = ({ item, onBack, onAdd }) => {
  const it = item || MENU.items.find(i => i.id === 'i5');
  const [size, setSize] = React.useState('12"');
  const [extras, setExtras] = React.useState({ truffle: true });
  const [qty, setQty] = React.useState(1);
  const sizeUp = size === '14"' ? 4 : 0;
  const extrasTotal = (extras.truffle ? 3 : 0) + (extras.burrata ? 5 : 0) + (extras.anchovy ? 2 : 0);
  const total = ((it.price + sizeUp + extrasTotal) * qty).toFixed(2);

  return (
    <div className="phone">
      <div className="notch"></div>
      <StatusBar />
      <div className="body" style={{ background: 'var(--surface)' }}>
        {/* Image hero */}
        <div style={{ position: 'relative', height: 260, flex: '0 0 260px', background: it.tone, overflow: 'hidden' }}>
          <div className="placeholder-img" style={{ position: 'absolute', inset: 0, opacity: 0.4, mixBlendMode: 'multiply' }}>
            {it.name}
          </div>
          <button onClick={onBack} className="btn" style={{ position: 'absolute', top: 14, left: 16, padding: 8, borderRadius: 999, background: 'var(--surface)', border: 'none' }}>
            <Icon name="arrow-left" size={18}/>
          </button>
          <span className="badge accent" style={{ position: 'absolute', bottom: 16, left: 16, background: 'rgba(255,255,255,0.95)', color: 'var(--accent)' }}>{it.tag || 'Specialty'}</span>
        </div>
        {/* Body */}
        <div className="scroll" style={{ flex: 1, padding: '20px 24px 130px' }}>
          <h1 className="display" style={{ fontSize: 32, lineHeight: 1, margin: '0 0 6px' }}>{it.name}</h1>
          <div className="mono" style={{ fontSize: 12, color: 'var(--fg-3)' }}>${it.price.toFixed(2)} · 740 KCAL · 14 MIN</div>
          <p style={{ fontSize: 14, color: 'var(--fg-2)', lineHeight: 1.55, marginTop: 14 }}>{it.desc}</p>

          {/* Size */}
          <section style={{ marginTop: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 14, fontWeight: 500 }}>Size</span>
              <span style={{ fontSize: 12, color: 'var(--fg-3)' }}>Required</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { v: '12"', p: 0, sub: 'Personal' },
                { v: '14"', p: 4, sub: 'For two' },
              ].map(s => (
                <button key={s.v} onClick={() => setSize(s.v)}
                  className="btn"
                  style={{
                    flexDirection: 'column', alignItems: 'flex-start', padding: 12,
                    gap: 0, borderColor: size === s.v ? 'var(--fg)' : 'var(--hairline-2)',
                    background: size === s.v ? 'var(--bg-2)' : 'var(--surface)',
                  }}>
                  <span style={{ fontSize: 15, fontWeight: 500 }}>{s.v}</span>
                  <span style={{ fontSize: 11, color: 'var(--fg-3)' }}>{s.sub} {s.p ? `· +$${s.p}` : ''}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Extras */}
          <section style={{ marginTop: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 14, fontWeight: 500 }}>Extras</span>
              <span style={{ fontSize: 12, color: 'var(--fg-3)' }}>Optional</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0, border: '1px solid var(--hairline)', borderRadius: 'var(--r-md)', overflow: 'hidden' }}>
              {[
                { k: 'truffle', name: 'Extra black truffle', price: 3 },
                { k: 'burrata', name: 'Burrata center', price: 5 },
                { k: 'anchovy', name: 'White anchovies', price: 2 },
              ].map((ex, i) => (
                <label key={ex.k}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 14px', cursor: 'pointer',
                    borderTop: i ? '1px solid var(--hairline)' : 'none',
                    background: extras[ex.k] ? 'var(--bg-2)' : 'transparent' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{
                      width: 18, height: 18, borderRadius: 4,
                      border: '1.5px solid ' + (extras[ex.k] ? 'var(--fg)' : 'var(--hairline-2)'),
                      background: extras[ex.k] ? 'var(--fg)' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--bg)'
                    }}>
                      {extras[ex.k] && <Icon name="check" size={12} stroke={3}/>}
                    </span>
                    <span style={{ fontSize: 14 }}>{ex.name}</span>
                  </span>
                  <span className="mono" style={{ fontSize: 13, color: 'var(--fg-2)' }}>+${ex.price}</span>
                  <input type="checkbox" checked={!!extras[ex.k]} onChange={() => setExtras({...extras, [ex.k]: !extras[ex.k]})} style={{ display: 'none' }}/>
                </label>
              ))}
            </div>
          </section>

          {/* Note */}
          <section style={{ marginTop: 24 }}>
            <label className="label">Special request</label>
            <textarea className="textarea" rows={2} placeholder="e.g. light on the salt, allergies…" style={{ resize: 'none' }}/>
          </section>
        </div>

        {/* Sticky add bar */}
        <div style={{ position: 'absolute', left: 16, right: 16, bottom: 24, zIndex: 40, display: 'flex', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--surface)', border: '1px solid var(--hairline-2)', borderRadius: 'var(--r-lg)' }}>
            <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ background: 'transparent', border: 'none', padding: '14px 12px', cursor: 'pointer' }}><Icon name="minus" size={16}/></button>
            <span className="mono" style={{ minWidth: 18, textAlign: 'center', fontSize: 14 }}>{qty}</span>
            <button onClick={() => setQty(qty + 1)} style={{ background: 'transparent', border: 'none', padding: '14px 12px', cursor: 'pointer' }}><Icon name="plus" size={16}/></button>
          </div>
          <button onClick={() => onAdd({ ...it, qty, total })}
            className="btn btn-lg btn-accent"
            style={{ flex: 1, justifyContent: 'space-between' }}>
            Add to order <span className="mono" style={{ fontSize: 13 }}>${total}</span>
          </button>
        </div>
      </div>
      <div className="home-indicator"></div>
    </div>
  );
};

/* Screen 4 — Cart */
const ScreenCart = ({ onBack, onPlace }) => {
  const items = [
    { name: 'Funghi & truffle (14")', mods: ['Extra truffle', 'Burrata center'], qty: 1, price: 27 },
    { name: 'Burrata, peach, basil', mods: [], qty: 1, price: 14 },
    { name: 'Cacio e pepe', mods: ['Light pepper'], qty: 1, price: 18 },
  ];
  const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = +(sub * 0.0875).toFixed(2);
  const total = (sub + tax).toFixed(2);

  return (
    <div className="phone">
      <div className="notch"></div>
      <StatusBar />
      <div className="body" style={{ background: 'var(--surface)' }}>
        <div style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid var(--hairline)' }}>
          <button onClick={onBack} className="btn btn-ghost" style={{ padding: 6 }}><Icon name="arrow-left" size={18}/></button>
          <div>
            <div className="display" style={{ fontSize: 22, lineHeight: 1 }}>Your order</div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 2 }}>TABLE 14 · 3 ITEMS</div>
          </div>
        </div>

        <div className="scroll" style={{ flex: 1, padding: '8px 20px 200px' }}>
          {items.map((it, idx) => (
            <div key={idx} style={{ padding: '14px 0', borderBottom: idx < items.length - 1 ? '1px solid var(--hairline)' : 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 500 }}>{it.name}</div>
                  {it.mods.length > 0 && (
                    <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 2 }}>+ {it.mods.join(' · ')}</div>
                  )}
                </div>
                <div className="mono" style={{ fontSize: 13 }}>${(it.price * it.qty).toFixed(2)}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 0, border: '1px solid var(--hairline)', borderRadius: 999 }}>
                  <button style={{ background: 'transparent', border: 'none', padding: '6px 10px', cursor: 'pointer' }}><Icon name="minus" size={13}/></button>
                  <span className="mono" style={{ minWidth: 16, textAlign: 'center', fontSize: 13 }}>{it.qty}</span>
                  <button style={{ background: 'transparent', border: 'none', padding: '6px 10px', cursor: 'pointer' }}><Icon name="plus" size={13}/></button>
                </div>
                <button className="btn btn-ghost" style={{ fontSize: 12, padding: '4px 8px', color: 'var(--fg-3)' }}>
                  <Icon name="edit" size={12}/> Edit
                </button>
              </div>
            </div>
          ))}

          <button className="btn btn-block" style={{ marginTop: 16, justifyContent: 'flex-start' }}>
            <Icon name="plus" size={16}/> Add more items
          </button>

          {/* Notes */}
          <div style={{ marginTop: 24 }}>
            <label className="label">Notes for the kitchen</label>
            <textarea className="textarea" rows={2} placeholder="Allergies, timing, anything else…" style={{ resize: 'none' }}/>
          </div>

          {/* Summary */}
          <div style={{ marginTop: 24, padding: 16, background: 'var(--bg-2)', borderRadius: 'var(--r-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--fg-2)' }}><span>Subtotal</span><span className="mono">${sub.toFixed(2)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--fg-2)', marginTop: 6 }}><span>Tax</span><span className="mono">${tax.toFixed(2)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 500, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--hairline)' }}><span>Total</span><span className="mono">${total}</span></div>
          </div>
        </div>

        {/* Place bar */}
        <div style={{ position: 'absolute', left: 16, right: 16, bottom: 24, zIndex: 40, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn" style={{ flex: 1, fontSize: 13 }}>Pay now</button>
            <button className="btn" style={{ flex: 1, fontSize: 13, background: 'var(--bg-2)' }}>Pay at table</button>
          </div>
          <button onClick={onPlace} className="btn btn-lg btn-accent btn-block" style={{ justifyContent: 'space-between' }}>
            Send to kitchen <span className="mono" style={{ fontSize: 13 }}>${total}</span>
          </button>
        </div>
      </div>
      <div className="home-indicator"></div>
    </div>
  );
};

/* Screen 5 — Order placed / live status */
const ScreenStatus = ({ onBack }) => {
  const steps = [
    { k: 'pending', label: 'Order received', time: '7:42 PM', done: true },
    { k: 'prep', label: 'In the kitchen', time: '7:43 PM', done: true, active: true },
    { k: 'ready', label: 'Ready', time: '~7:56 PM', done: false },
    { k: 'delivered', label: 'At your table', time: '', done: false },
  ];
  return (
    <div className="phone">
      <div className="notch"></div>
      <StatusBar />
      <div className="body" style={{ background: 'var(--surface)' }}>
        <div style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={onBack} className="btn btn-ghost" style={{ padding: 6 }}><Icon name="arrow-left" size={18}/></button>
          <Wordmark size={20} />
        </div>

        <div className="scroll" style={{ flex: 1, padding: '0 24px 40px' }}>
          {/* Hero */}
          <div style={{ marginTop: 12 }}>
            <div className="mono" style={{ fontSize: 11, color: 'var(--fg-3)', letterSpacing: '0.12em' }}>ORDER #Q-2148 · TABLE 14</div>
            <h1 className="display" style={{ fontSize: 44, lineHeight: 1, margin: '12px 0 8px' }}>
              We've got it<span style={{ color: 'var(--accent)' }}>.</span>
            </h1>
            <p style={{ margin: 0, color: 'var(--fg-2)', fontSize: 14, lineHeight: 1.5 }}>
              Estimated <strong style={{ color: 'var(--fg)' }}>14 minutes</strong>. Sit tight — your server will check in shortly.
            </p>
          </div>

          {/* Timeline */}
          <div style={{ marginTop: 28, position: 'relative' }}>
            <div style={{ position: 'absolute', left: 11, top: 6, bottom: 6, width: 1, background: 'var(--hairline-2)' }}></div>
            {steps.map((s, i) => (
              <div key={s.k} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '10px 0', position: 'relative' }}>
                <div style={{
                  width: 22, height: 22, borderRadius: 999, flexShrink: 0,
                  border: '1.5px solid ' + (s.done ? 'var(--fg)' : 'var(--hairline-2)'),
                  background: s.done ? 'var(--fg)' : 'var(--surface)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--bg)', zIndex: 1,
                  boxShadow: s.active ? '0 0 0 6px rgba(26,24,22,0.08)' : 'none',
                }}>
                  {s.done && !s.active && <Icon name="check" size={11} stroke={3}/>}
                  {s.active && <span style={{ width: 8, height: 8, background: 'var(--accent)', borderRadius: 999 }}></span>}
                </div>
                <div style={{ flex: 1, paddingTop: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 15, fontWeight: s.active ? 500 : 400, color: s.done ? 'var(--fg)' : 'var(--fg-3)' }}>{s.label}</span>
                    <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)' }}>{s.time}</span>
                  </div>
                  {s.active && (
                    <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 2 }}>Chef Marco is on it</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Order summary card */}
          <div className="card" style={{ marginTop: 28, padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 500 }}>Order summary</span>
              <button className="btn btn-ghost" style={{ fontSize: 12, padding: '4px 6px' }}>Receipt <Icon name="chevron-right" size={13}/></button>
            </div>
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {['1 × Funghi & truffle (14")', '1 × Burrata, peach, basil', '1 × Cacio e pepe'].map(t => (
                <div key={t} style={{ fontSize: 13, color: 'var(--fg-2)' }}>{t}</div>
              ))}
            </div>
            <hr className="hr" style={{ margin: '12px 0' }}/>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span>Total</span><span className="mono">$64.07</span>
            </div>
          </div>

          <button className="btn btn-block" style={{ marginTop: 16 }}>
            <Icon name="bell" size={15}/> Call your server
          </button>
        </div>
      </div>
      <div className="home-indicator"></div>
    </div>
  );
};

Object.assign(window, { ScreenWelcome, ScreenMenu, ScreenItem, ScreenCart, ScreenStatus, MENU });
