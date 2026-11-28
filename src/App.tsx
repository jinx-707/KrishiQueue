import { useEffect, useMemo, useState } from 'react'

type Role = 'farmer' | 'officer' | 'admin'
type View = 'dashboard' | 'centres' | 'book' | 'tokens' | 'queue' | 'history' | 'notifications' | 'profile' | 'bookings' | 'slots' | 'inspection' | 'users' | 'crops' | 'reports'
type BookingStatus = 'Confirmed' | 'Waiting' | 'Called' | 'In procurement' | 'Completed' | 'Cancelled'

type Booking = {
  id: string
  token: string
  farmer: string
  centre: string
  crop: string
  quantity: number
  date: string
  time: string
  status: BookingStatus
  position: number
}

type Notice = { id: number; title: string; body: string; time: string; read: boolean }

const centres = [
  { name: 'Mandya Agricultural Procurement Centre', short: 'Mandya APC', place: 'Mandya, Karnataka', crops: ['Ragi', 'Paddy', 'Maize'], slots: 8, capacity: 120, queue: 'Moderate', hours: '9:00 AM – 5:00 PM' },
  { name: 'APMC Yeshwanthpur', short: 'Yeshwanthpur', place: 'Bengaluru, Karnataka', crops: ['Wheat', 'Maize', 'Groundnut'], slots: 5, capacity: 160, queue: 'Low', hours: '8:30 AM – 5:30 PM' },
  { name: 'Mysuru Rural Procurement Centre', short: 'Mysuru Rural', place: 'Mysuru, Karnataka', crops: ['Paddy', 'Ragi', 'Tur Dal'], slots: 12, capacity: 140, queue: 'Low', hours: '9:00 AM – 5:00 PM' },
  { name: 'APMC Tumakuru', short: 'Tumakuru', place: 'Tumakuru, Karnataka', crops: ['Groundnut', 'Ragi', 'Jowar'], slots: 3, capacity: 100, queue: 'Busy', hours: '9:30 AM – 4:30 PM' },
  { name: 'APMC Davanagere', short: 'Davanagere', place: 'Davanagere, Karnataka', crops: ['Maize', 'Paddy', 'Jowar'], slots: 9, capacity: 180, queue: 'Moderate', hours: '9:00 AM – 5:30 PM' },
]

const initialBookings: Booking[] = [
  { id: 'BK-2026-1048', token: 'KQ-2026-018', farmer: 'Ramesh Kumar', centre: 'Mandya APC', crop: 'Ragi', quantity: 25, date: '2026-04-12', time: '10:00 – 11:00 AM', status: 'Waiting', position: 5 },
  { id: 'BK-2026-1046', token: 'KQ-2026-014', farmer: 'Lakshmi Devi', centre: 'Mandya APC', crop: 'Paddy', quantity: 18, date: '2026-04-12', time: '10:00 – 11:00 AM', status: 'Called', position: 1 },
  { id: 'BK-2026-1045', token: 'KQ-2026-013', farmer: 'Manjunath Gowda', centre: 'Mandya APC', crop: 'Maize', quantity: 32, date: '2026-04-12', time: '9:00 – 10:00 AM', status: 'Completed', position: 0 },
  { id: 'BK-2026-1039', token: 'KQ-2026-009', farmer: 'Savitha R.', centre: 'Mandya APC', crop: 'Tur Dal', quantity: 14, date: '2026-04-12', time: '9:00 – 10:00 AM', status: 'Completed', position: 0 },
]

const seedNotices: Notice[] = [
  { id: 1, title: 'Queue approaching', body: 'There are 5 farmers ahead of you at Mandya APC.', time: '10 minutes ago', read: false },
  { id: 2, title: 'Booking confirmed', body: 'Your Ragi procurement slot is confirmed for 12 April.', time: 'Yesterday', read: false },
  { id: 3, title: 'Procurement advisory', body: 'Please carry clean, dry produce and your farmer registration card.', time: '2 days ago', read: true },
]

const translations: Record<string, Record<string, string>> = {
  English: { dashboard: 'Dashboard', book: 'Book a Slot', centres: 'Procurement Centres', tokens: 'My Tokens', queue: 'Queue Tracking', history: 'Booking History', notifications: 'Notifications', profile: 'My Profile', welcome: 'Welcome back', action: 'Book procurement slot' },
  ಕನ್ನಡ: { dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', book: 'ಸ್ಲಾಟ್ ಬುಕ್ ಮಾಡಿ', centres: 'ಖರೀದಿ ಕೇಂದ್ರಗಳು', tokens: 'ನನ್ನ ಟೋಕನ್‌ಗಳು', queue: 'ಸರದಿ ಸ್ಥಿತಿ', history: 'ಬುಕಿಂಗ್ ಇತಿಹಾಸ', notifications: 'ಸೂಚನೆಗಳು', profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್', welcome: 'ಮತ್ತೆ ಸ್ವಾಗತ', action: 'ಖರೀದಿ ಸ್ಲಾಟ್ ಬುಕ್ ಮಾಡಿ' },
  हिन्दी: { dashboard: 'डैशबोर्ड', book: 'स्लॉट बुक करें', centres: 'खरीद केंद्र', tokens: 'मेरे टोकन', queue: 'कतार स्थिति', history: 'बुकिंग इतिहास', notifications: 'सूचनाएं', profile: 'मेरी प्रोफ़ाइल', welcome: 'वापसी पर स्वागत', action: 'खरीद स्लॉट बुक करें' },
}

const nav: Record<Role, { id: View; label: string }[]> = {
  farmer: [
    { id: 'dashboard', label: 'dashboard' }, { id: 'book', label: 'book' }, { id: 'centres', label: 'centres' },
    { id: 'tokens', label: 'tokens' }, { id: 'queue', label: 'queue' }, { id: 'history', label: 'history' },
    { id: 'notifications', label: 'notifications' }, { id: 'profile', label: 'profile' },
  ],
  officer: [
    { id: 'dashboard', label: 'Dashboard' }, { id: 'bookings', label: "Today's Bookings" }, { id: 'queue', label: 'Queue Management' },
    { id: 'slots', label: 'Slot Management' }, { id: 'inspection', label: 'Crop Verification' }, { id: 'history', label: 'Procurement History' },
  ],
  admin: [
    { id: 'dashboard', label: 'Dashboard' }, { id: 'users', label: 'User Management' }, { id: 'centres', label: 'Procurement Centres' },
    { id: 'crops', label: 'Crop Management' }, { id: 'slots', label: 'Slot Configuration' }, { id: 'reports', label: 'Reports & Analytics' },
  ],
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    queue: <><path d="M4 6h12M4 12h12M4 18h8"/><circle cx="20" cy="6" r="1"/><circle cx="20" cy="12" r="1"/><circle cx="16" cy="18" r="1"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    file: <><path d="M6 2h9l4 4v16H6zM14 2v5h5M9 13h6M9 17h6"/></>,
    leaf: <><path d="M20 4C10 4 4 9 4 16c0 2 1 4 3 5 2-8 7-11 13-17Z"/><path d="M7 21c2-5 6-9 11-12"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M14 3h7v18h-7"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    arrow: <path d="m9 18 6-6-6-6"/>,
    check: <path d="m5 12 4 4L19 6"/>,
    menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
    download: <><path d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.grid}</svg>
}

function Logo({ light = false }: { light?: boolean }) {
  return <div className={`logo ${light ? 'logo-light' : ''}`}><span className="logo-mark"><Icon name="leaf" size={24}/></span><span><b>KrishiQueue</b><small>SMART PROCUREMENT</small></span></div>
}

function Badge({ children, tone = 'green' }: { children: React.ReactNode; tone?: string }) {
  return <span className={`badge ${tone}`}>{children}</span>
}

function Login({ onLogin }: { onLogin: (role: Role) => void }) {
  const [role, setRole] = useState<Role>('farmer')
  const [show, setShow] = useState(false)
  const [email, setEmail] = useState('farmer@demo.com')
  const [password, setPassword] = useState('demo123')
  const [registering, setRegistering] = useState(false)
  const [error, setError] = useState('')
  const [registered, setRegistered] = useState(false)
  const choose = (r: Role) => { setRole(r); setEmail(`${r}@demo.com`) }
  const signIn = () => {
    if (!email.trim() || password.length < 6) return setError('Enter a valid email or mobile number and a password of at least 6 characters.')
    if (email !== `${role}@demo.com` || password !== 'demo123') return setError(`Use ${role}@demo.com with password demo123 for this demonstration.`)
    onLogin(role)
  }
  if (registering) return <main className="login-page">
    <section className="login-story"><Logo light/><div className="story-content"><Badge tone="gold">FARMER REGISTRATION</Badge><h1>One profile.<br/><em>Simpler procurement.</em></h1><p>Create a demonstration farmer profile to experience simple slot booking, digital tokens and transparent queue tracking.</p></div><p className="demo-note">Never enter real Aadhaar or sensitive identity information in this prototype.</p></section>
    <section className="login-panel"><form className="login-box registration" onSubmit={e => { e.preventDefault(); setRegistered(true); setRegistering(false); setRole('farmer'); setEmail('farmer@demo.com'); setPassword('demo123') }}>
      <div className="mobile-logo"><Logo/></div><p className="eyebrow">CREATE DEMO ACCOUNT</p><h2>Farmer registration</h2><p className="muted">All fields are required and saved only as demonstration information.</p>
      <div className="form-grid">
        <label>Full name<input required minLength={3} placeholder="e.g. Ramesh Kumar"/></label><label>Mobile number<input required pattern="[0-9]{10}" placeholder="10-digit mobile number"/></label>
        <label>Email address<input required type="email" placeholder="name@example.com"/></label><label>Password<input required minLength={6} type="password" placeholder="Minimum 6 characters"/></label>
        <label>State<select required defaultValue="Karnataka"><option>Karnataka</option><option>Tamil Nadu</option><option>Maharashtra</option></select></label><label>District<input required placeholder="e.g. Mandya"/></label>
        <label>Village<input required placeholder="e.g. Keregodu"/></label><label>Farmer registration ID<input required placeholder="e.g. KA-MDY-DEMO-001"/></label>
        <label className="full">Preferred language<select><option>English</option><option>ಕನ್ನಡ</option><option>हिन्दी</option></select></label>
      </div>
      <button className="primary wide" type="submit">Create demonstration account <Icon name="arrow"/></button><button className="link wide" type="button" onClick={() => setRegistering(false)}>Back to sign in</button>
    </form></section>
  </main>
  return <main className="login-page">
    <section className="login-story">
      <Logo light/>
      <div className="story-content">
        <Badge tone="gold">SIH26032 • DEMONSTRATION PLATFORM</Badge>
        <h1>Smarter procurement.<br/><em>Shorter queues.</em></h1>
        <p>A transparent, farmer-first system for booking procurement slots, managing digital tokens and tracking every crop from arrival to completion.</p>
        <div className="story-stats">
          <div><b>5</b><span>Demo centres</span></div><div><b>1,248</b><span>Farmers served</span></div><div><b>42%</b><span>Less waiting</span></div>
        </div>
      </div>
      <p className="demo-note">Demonstration data only • Not connected to government systems</p>
    </section>
    <section className="login-panel">
      <div className="login-box">
        <div className="mobile-logo"><Logo/></div>
        <p className="eyebrow">WELCOME TO KRISHIQUEUE</p>
        <h2>Sign in to your portal</h2>
        <p className="muted">Choose a demo role to explore the connected workflow.</p>
        {registered && <div className="success-box">Registration validated successfully. Use the farmer demo account to continue.</div>}
        <div className="role-tabs">
          {(['farmer','officer','admin'] as Role[]).map(r => <button key={r} className={role === r ? 'active' : ''} onClick={() => choose(r)}>{r === 'officer' ? 'Officer' : r[0].toUpperCase()+r.slice(1)}</button>)}
        </div>
        <label>Email or mobile number<input value={email} onChange={e => {setEmail(e.target.value);setError('')}}/></label>
        <label>Password<div className="password"><input type={show ? 'text' : 'password'} value={password} onChange={e => {setPassword(e.target.value);setError('')}}/><button onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button></div></label>
        {error && <div className="form-error">{error}</div>}
        <div className="login-options"><label><input type="checkbox" defaultChecked/> Remember me</label><button className="link" onClick={() => alert('A demo reset link has been sent.')}>Forgot password?</button></div>
        <button className="primary wide" onClick={signIn}>Sign in as {role === 'officer' ? 'Procurement Officer' : role[0].toUpperCase()+role.slice(1)} <Icon name="arrow"/></button>
        {role === 'farmer' && <button className="secondary wide create-account" onClick={() => setRegistering(true)}>Create farmer account</button>}
        <p className="login-help">Demo password: <b>demo123</b></p>
      </div>
    </section>
  </main>
}

function Stat({ icon, label, value, note, tone = '' }: { icon: string; label: string; value: string | number; note: string; tone?: string }) {
  return <article className="stat-card"><span className={`stat-icon ${tone}`}><Icon name={icon}/></span><div><p>{label}</p><strong>{value}</strong><small>{note}</small></div></article>
}

function FarmerDashboard({ bookings, setView }: { bookings: Booking[]; setView: (v: View) => void }) {
  const mine = bookings.filter(b => b.farmer === 'Ramesh Kumar')
  const active = mine.find(b => !['Completed','Cancelled'].includes(b.status))
  return <>
    <div className="hero-card">
      <div><Badge tone="gold">NEXT SLOT • 12 APRIL</Badge><h2>Your procurement visit is ready</h2><p>Mandya APC • Ragi • 25 quintals</p><button className="white-btn" onClick={() => setView('tokens')}>View digital token <Icon name="arrow"/></button></div>
      <div className="hero-token"><span>YOUR TOKEN</span><strong>{active?.token || '—'}</strong><small>Queue position {active?.position || '—'}</small></div>
    </div>
    <div className="stats-grid">
      <Stat icon="calendar" label="Total bookings" value={mine.length + 3} note="All time" />
      <Stat icon="file" label="Upcoming" value={mine.filter(b => !['Completed','Cancelled'].includes(b.status)).length} note="Next on 12 Apr" tone="gold-bg"/>
      <Stat icon="check" label="Completed" value={3 + mine.filter(b => b.status === 'Completed').length} note="78.4 quintals" />
      <Stat icon="queue" label="Queue position" value={active?.position || '—'} note="Approx. 35 min" tone="gold-bg"/>
    </div>
    <div className="two-col">
      <section className="card">
        <div className="section-head"><div><p className="eyebrow">UPCOMING BOOKING</p><h3>Mandya Agricultural Procurement Centre</h3></div><Badge>Confirmed</Badge></div>
        <div className="booking-detail-grid">
          <div><small>DATE</small><b>12 April 2026</b></div><div><small>TIME SLOT</small><b>10:00 – 11:00 AM</b></div>
          <div><small>CROP</small><b>Ragi</b></div><div><small>QUANTITY</small><b>25 quintals</b></div>
        </div>
        <div className="actions"><button className="primary" onClick={() => setView('queue')}>Track live queue</button><button className="secondary" onClick={() => setView('tokens')}>View token</button></div>
      </section>
      <section className="card">
        <div className="section-head"><h3>Quick actions</h3></div>
        <div className="quick-grid">
          <button onClick={() => setView('book')}><Icon name="calendar"/><span><b>Book a slot</b><small>Plan a procurement visit</small></span><Icon name="arrow"/></button>
          <button onClick={() => setView('centres')}><Icon name="pin"/><span><b>Find a centre</b><small>View nearby availability</small></span><Icon name="arrow"/></button>
          <button onClick={() => setView('history')}><Icon name="file"/><span><b>Booking history</b><small>View past procurements</small></span><Icon name="arrow"/></button>
        </div>
      </section>
    </div>
    <section className="announcement"><span className="stat-icon gold-bg"><Icon name="leaf"/></span><div><b>Procurement advisory</b><p>Ensure grain moisture is below 12% and carry your farmer registration card. Arrive no earlier than 30 minutes before your slot.</p></div></section>
  </>
}

function Centres({ onSelect }: { onSelect: (name: string) => void }) {
  const [search, setSearch] = useState('')
  const [crop, setCrop] = useState('All crops')
  const filtered = centres.filter(c => (c.name+c.place).toLowerCase().includes(search.toLowerCase()) && (crop === 'All crops' || c.crops.includes(crop)))
  return <>
    <div className="toolbar"><div className="search"><Icon name="search"/><input placeholder="Search by centre or district" value={search} onChange={e => setSearch(e.target.value)}/></div><select value={crop} onChange={e => setCrop(e.target.value)}><option>All crops</option>{['Ragi','Paddy','Maize','Wheat','Jowar','Groundnut','Tur Dal'].map(c => <option key={c}>{c}</option>)}</select></div>
    <p className="data-note">Showing fictional demonstration records in Karnataka. Availability is not live.</p>
    <div className="centre-grid">{filtered.map((c, i) => <article className="centre-card" key={c.name}>
      <div className="centre-top"><span className="centre-icon"><Icon name="pin"/></span><Badge tone={c.queue === 'Busy' ? 'amber' : 'green'}>{c.queue} queue</Badge></div>
      <h3>{c.name}</h3><p className="muted">{c.place}</p>
      <div className="crop-list">{c.crops.map(x => <Badge key={x} tone="pale">{x}</Badge>)}</div>
      <div className="centre-meta"><span><small>OPERATING HOURS</small><b>{c.hours}</b></span><span><small>DAILY CAPACITY</small><b>{c.capacity} farmers</b></span></div>
      <div className="availability"><span><b>{c.slots}</b> slots available</span><span>{i === 3 ? 'Limited' : 'Open today'}</span></div>
      <button className="secondary wide" onClick={() => onSelect(c.short)}>Select centre <Icon name="arrow"/></button>
    </article>)}</div>
  </>
}

function BookingWizard({ selectedCentre, bookings, onComplete, onCancel }: { selectedCentre: string; bookings: Booking[]; onComplete: (b: Booking) => void; onCancel: () => void }) {
  const [step, setStep] = useState(1)
  const [centre, setCentre] = useState(selectedCentre || 'Mandya APC')
  const [crop, setCrop] = useState('Ragi')
  const [quantity, setQuantity] = useState(25)
  const [unit, setUnit] = useState('quintals')
  const [bags, setBags] = useState(50)
  const [date, setDate] = useState('2026-04-16')
  const [time, setTime] = useState('10:00 – 11:00 AM')
  const [error, setError] = useState('')
  const steps = ['Centre','Crop','Details','Date','Time','Review']
  const bookedFor = (slot: string) => 12 + bookings.filter(b => b.date === date && b.time === slot && !['Cancelled'].includes(b.status)).length
  const confirm = () => {
    if (bookings.some(b => b.farmer === 'Ramesh Kumar' && b.date === date && b.time === time && !['Cancelled'].includes(b.status))) return setError('You already have a booking in this time slot. Choose another available slot.')
    if (bookedFor(time) >= 20) return setError('This slot has just reached capacity. Please choose another time.')
    const serial = String(Date.now()).slice(-4)
    onComplete({ id: `BK-2026-${serial}`, token: `KQ-2026-${serial.slice(-3)}`, farmer: 'Ramesh Kumar', centre, crop, quantity, date, time, status: 'Confirmed', position: 7 })
  }
  return <section className="wizard card">
    <div className="stepper">{steps.map((s, i) => <div className={step >= i+1 ? 'done' : ''} key={s}><span>{step > i+1 ? <Icon name="check" size={15}/> : i+1}</span><b>{s}</b></div>)}</div>
    {step === 1 && <div className="wizard-body"><p className="eyebrow">STEP 1 OF 6</p><h2>Choose a procurement centre</h2><p className="muted">Select where you would like to bring your produce.</p><div className="option-list">{centres.slice(0,3).map(c => <button className={centre === c.short ? 'selected' : ''} onClick={() => setCentre(c.short)} key={c.short}><span className="centre-icon"><Icon name="pin"/></span><span><b>{c.name}</b><small>{c.place} • {c.slots} slots available</small></span><i>{centre === c.short && <Icon name="check"/>}</i></button>)}</div></div>}
    {step === 2 && <div className="wizard-body"><p className="eyebrow">STEP 2 OF 6</p><h2>Select your crop</h2><p className="muted">Choose the crop you are bringing for procurement.</p><div className="crop-picker">{['Paddy','Ragi','Maize','Wheat','Jowar','Groundnut','Tur Dal'].map(c => <button className={crop === c ? 'selected' : ''} onClick={() => setCrop(c)} key={c}>{c}</button>)}</div></div>}
    {step === 3 && <div className="wizard-body"><p className="eyebrow">STEP 3 OF 6</p><h2>Enter crop details</h2><p className="muted">Accurate details help the centre prepare for your arrival.</p><div className="form-grid"><label>Estimated quantity<input type="number" min="1" value={quantity} onChange={e => setQuantity(+e.target.value)}/></label><label>Quantity unit<select value={unit} onChange={e=>setUnit(e.target.value)}><option>quintals</option><option>kg</option></select></label><label>Number of bags<input type="number" min="1" value={bags} onChange={e => setBags(+e.target.value)}/></label><label>Harvest date<input type="date" defaultValue="2026-04-04"/></label><label className="full">Crop description (optional)<input placeholder="e.g. Sun-dried produce"/></label></div></div>}
    {step === 4 && <div className="wizard-body"><p className="eyebrow">STEP 4 OF 6</p><h2>Select a procurement date</h2><p className="muted">Choose an available upcoming working day.</p><div className="date-cards">{['2026-04-14','2026-04-15','2026-04-16','2026-04-17','2026-04-18'].map(d=><button key={d} className={date===d?'selected':''} onClick={()=>setDate(d)}><span>{new Date(d+'T00:00').toLocaleDateString('en-IN',{weekday:'short'})}</span><b>{new Date(d+'T00:00').getDate()}</b><small>Apr</small></button>)}</div><label className="calendar-label">Or choose another date<input type="date" min="2026-04-13" value={date} onChange={e => setDate(e.target.value)}/></label></div>}
    {step === 5 && <div className="wizard-body"><p className="eyebrow">STEP 5 OF 6</p><h2>Select an available time</h2><p className="muted">Capacity updates from all confirmed bookings in this demonstration.</p><div className="slot-grid">{['9:00 – 10:00 AM','10:00 – 11:00 AM','11:00 AM – 12:00 PM','2:00 – 3:00 PM'].map(t => {const booked=t==='11:00 AM – 12:00 PM'?20:bookedFor(t);const remaining=20-booked;return <button disabled={remaining<=0} className={time===t?'selected':''} onClick={()=>{setTime(t);setError('')}} key={t}><b>{t}</b><span>{remaining>0?`${remaining} remaining`:'Fully booked'}</span><small>{booked} / 20 booked</small></button>})}</div></div>}
    {step === 6 && <div className="wizard-body"><p className="eyebrow">STEP 6 OF 6</p><h2>Review your booking</h2><p className="muted">Please confirm these details before reserving your slot.</p><div className="review-card">{[['Centre',centre],['Crop',crop],['Estimated quantity',`${quantity} ${unit}`],['Number of bags',String(bags)],['Date',new Date(date+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})],['Time slot',time]].map(([k,v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>{error&&<div className="form-error">{error}</div>}<div className="info-box">A unique queue token will be generated after confirmation. You can cancel up to 24 hours before your slot.</div></div>}
    <div className="wizard-actions"><button className="link" onClick={onCancel}>Cancel booking</button><div>{step > 1 && <button className="secondary" onClick={() => {setError('');setStep(step-1)}}>Back</button>}<button className="primary" disabled={quantity < 1 || bags < 1} onClick={() => step === 6 ? confirm() : setStep(step+1)}>{step === 6 ? 'Confirm booking' : 'Continue'} <Icon name="arrow"/></button></div></div>
  </section>
}

function TokenCard({ booking, setView }: { booking?: Booking; setView: (v: View) => void }) {
  if (!booking) return <Empty title="No active token" text="Book a procurement slot to generate your digital token." action={() => setView('book')}/>
  const download = () => {
    const token = `KRISHIQUEUE DIGITAL TOKEN\n\nToken: ${booking.token}\nBooking: ${booking.id}\nFarmer: ${booking.farmer}\nCentre: ${booking.centre}\nCrop: ${booking.crop}\nQuantity: ${booking.quantity} quintals\nDate: ${booking.date}\nTime: ${booking.time}\nStatus: ${booking.status}\n\nDemonstration record only.`
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([token], { type: 'text/plain' }))
    link.download = `${booking.token}.txt`
    link.click()
    URL.revokeObjectURL(link.href)
  }
  return <div className="token-layout">
    <section className="digital-token">
      <div className="token-brand"><Logo light/><Badge tone="gold">VALID</Badge></div>
      <p>DIGITAL PROCUREMENT TOKEN</p><strong className="token-number">{booking.token}</strong>
      <div className="token-person"><span>FARMER</span><b>{booking.farmer}</b><small>{booking.id}</small></div>
      <div className="token-info"><div><span>CENTRE</span><b>{booking.centre}</b></div><div><span>CROP & QUANTITY</span><b>{booking.crop} • {booking.quantity} q</b></div><div><span>DATE</span><b>{new Date(booking.date+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</b></div><div><span>TIME</span><b>{booking.time}</b></div></div>
      <div className="token-foot"><div className="qr">{Array.from({length:49}).map((_,i) => <i key={i} className={(i*7+i*3)%5 < 2 ? 'on':''}/>)}</div><div><span>QUEUE POSITION</span><b>{booking.position}</b><small>Present this token at the centre</small></div></div>
    </section>
    <section className="card token-actions"><h3>Your token is ready</h3><p className="muted">Keep this token available when you arrive. It is generated from your confirmed booking.</p><button className="primary wide" onClick={download}><Icon name="download"/> Download token</button><button className="secondary wide" onClick={() => window.print()}>Print token</button><button className="secondary wide" onClick={() => setView('history')}>View booking details</button><button className="secondary wide" onClick={() => setView('queue')}>Track live queue <Icon name="arrow"/></button><div className="info-box">Arrive 20–30 minutes before your slot. Late arrivals may be moved to the end of the queue.</div></section>
  </div>
}

function QueueView({ booking }: { booking?: Booking }) {
  const [refreshed, setRefreshed] = useState(false)
  if (!booking) return <Empty title="No active queue" text="Your queue tracking will appear after you book a slot."/>
  const pos = booking.status === 'Called' ? 1 : booking.status === 'In procurement' ? 0 : booking.position
  return <>
    <section className="queue-hero">
      <div><p className="eyebrow">LIVE QUEUE • MANDYA APC</p><h2>{booking.status === 'Called' ? "It's your turn, Ramesh" : `You’re number ${pos} in the queue`}</h2><p>{booking.status === 'Called' ? 'Please proceed to Counter 2.' : 'We’ll notify you when your turn is approaching.'}</p></div>
      <button className="white-btn" onClick={() => { setRefreshed(true); setTimeout(() => setRefreshed(false),1200) }}>{refreshed ? 'Updated just now' : 'Refresh queue'}</button>
    </section>
    <div className="queue-stats">
      <div><span>YOUR TOKEN</span><b>{booking.token}</b></div><div><span>CURRENTLY SERVING</span><b>KQ-2026-014</b></div><div><span>FARMERS AHEAD</span><b>{Math.max(0,pos-1)}</b></div><div><span>ESTIMATED WAIT</span><b>{Math.max(0,pos-1)*7} min</b></div>
    </div>
    <section className="card progress-card"><div className="section-head"><h3>Queue progress</h3><Badge>{booking.status}</Badge></div><div className="progress-line"><i style={{width:`${Math.max(14,100-pos*10)}%`}}/></div><div className="progress-labels"><span className="active">Checked in</span><span className={pos <= 3 ? 'active':''}>Approaching</span><span className={pos <= 1 ? 'active':''}>Your turn</span><span>Procurement</span><span>Completed</span></div></section>
  </>
}

function DataTable({ bookings, officer = false, onStatus }: { bookings: Booking[]; officer?: boolean; onStatus?: (id: string, status: BookingStatus) => void }) {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All statuses')
  const rows = bookings.filter(b => (b.farmer+b.crop+b.token+b.id).toLowerCase().includes(search.toLowerCase()) && (status === 'All statuses' || b.status === status))
  return <section className="card table-card"><div className="table-tools"><div className="search"><Icon name="search"/><input placeholder="Search farmer, crop, booking or token" value={search} onChange={e => setSearch(e.target.value)}/></div><select value={status} onChange={e=>setStatus(e.target.value)}><option>All statuses</option><option>Confirmed</option><option>Waiting</option><option>Called</option><option>In procurement</option><option>Completed</option><option>Cancelled</option></select></div><div className="table-scroll"><table><thead><tr><th>Token / Booking</th>{officer && <th>Farmer</th>}<th>Centre</th><th>Crop</th><th>Quantity</th><th>Scheduled</th><th>Status</th><th>Action</th></tr></thead><tbody>{rows.map(b => <tr key={b.id}><td><b>{b.token}</b><small>{b.id}</small></td>{officer && <td><b>{b.farmer}</b><small>+91 98765 43210</small></td>}<td>{b.centre}</td><td>{b.crop}</td><td>{b.quantity} q</td><td>{b.date}<small>{b.time}</small></td><td><Badge tone={b.status === 'Completed' ? 'green' : b.status === 'Cancelled' ? 'red' : 'amber'}>{b.status}</Badge></td><td>{officer && ['Waiting','Confirmed'].includes(b.status) ? <button className="mini-btn" onClick={() => onStatus?.(b.id,b.status==='Confirmed'?'Waiting':'Called')}>{b.status==='Confirmed'?'Mark arrived':'Call token'}</button> : !officer && ['Confirmed','Waiting'].includes(b.status) && onStatus ? <button className="mini-btn danger" onClick={() => window.confirm('Cancel this booking? The slot will become available again.') && onStatus(b.id,'Cancelled')}>Cancel</button> : <button className="icon-btn" title="View booking details"><Icon name="arrow"/></button>}</td></tr>)}</tbody></table>{rows.length===0&&<div className="table-empty">No bookings match these filters.</div>}</div></section>
}

function OfficerDashboard({ bookings, setView }: { bookings: Booking[]; setView: (v: View) => void }) {
  const waiting = bookings.filter(b => ['Waiting','Confirmed'].includes(b.status)).length
  return <>
    <div className="stats-grid officer-stats"><Stat icon="calendar" label="Bookings today" value={bookings.length + 18} note="+4 since yesterday"/><Stat icon="user" label="Checked in" value={waiting + 9} note="Across 4 slots"/><Stat icon="queue" label="Waiting" value={waiting} note="Average 28 min" tone="gold-bg"/><Stat icon="check" label="Completed" value={bookings.filter(b => b.status === 'Completed').length + 12} note="84.6 quintals"/></div>
    <div className="two-col wide-left"><section className="card"><div className="section-head"><div><p className="eyebrow">CURRENT QUEUE</p><h3>Counter 2 • Morning session</h3></div><button className="primary" onClick={() => setView('queue')}>Manage queue</button></div><div className="now-serving"><span>NOW SERVING</span><strong>{bookings.find(b => b.status === 'Called')?.token || '—'}</strong><b>{bookings.find(b => b.status === 'Called')?.farmer || 'Queue ready'}</b><small>Ragi • 25 quintals</small></div><div className="queue-list">{bookings.filter(b => ['Waiting','Confirmed'].includes(b.status)).slice(0,3).map((b,i) => <div key={b.id}><span>{i+1}</span><b>{b.token}</b><p>{b.farmer}<small>{b.crop} • {b.quantity} q</small></p><Badge tone="pale">{b.status}</Badge></div>)}</div></section>
    <section className="card"><div className="section-head"><h3>Daily capacity</h3><b>72%</b></div><div className="capacity-ring"><div><strong>86</strong><span>of 120</span></div></div><div className="capacity-legend"><span><i/>Booked <b>86</b></span><span><i/>Available <b>34</b></span></div></section></div>
    <section className="card"><div className="section-head"><h3>Today’s procurement timeline</h3><button className="link" onClick={() => setView('slots')}>View slots</button></div><div className="timeline">{['9:00 AM|18 / 20|Completed','10:00 AM|16 / 20|In progress','11:00 AM|20 / 20|Upcoming','2:00 PM|12 / 20|Upcoming'].map(x => {const [a,b,c]=x.split('|');return <div key={a}><b>{a}</b><span>{b} booked</span><Badge tone={c === 'Completed' ? 'green' : c === 'In progress' ? 'amber':'pale'}>{c}</Badge></div>})}</div></section>
  </>
}

function OfficerQueue({ bookings, update }: { bookings: Booking[]; update: (id: string, s: BookingStatus) => void }) {
  const active = bookings.filter(b => !['Completed','Cancelled'].includes(b.status))
  return <div className="queue-manage"><section className="call-card"><p>NOW SERVING AT COUNTER 2</p><strong>{active.find(b => b.status === 'Called')?.token || 'Ready'}</strong><h3>{active.find(b => b.status === 'Called')?.farmer || 'Call the next farmer'}</h3><button className="gold-btn" onClick={() => { const next = active.find(b => ['Waiting','Confirmed'].includes(b.status)); if(next) update(next.id,'Called') }}>Call next token</button></section>
  <section className="card"><div className="section-head"><h3>Live queue</h3><Badge>{active.length} active</Badge></div><div className="operational-list">{active.map((b,i) => <div key={b.id}><span className="queue-num">{i+1}</span><div><b>{b.token}</b><small>{b.farmer} • {b.crop} • {b.quantity} q</small></div><Badge tone={b.status === 'Called' ? 'amber':'pale'}>{b.status}</Badge><div className="row-actions">{b.status === 'Confirmed' && <button onClick={() => update(b.id,'Waiting')}>Mark arrived</button>}{b.status === 'Waiting' && <button onClick={() => update(b.id,'Called')}>Recall</button>}{b.status === 'Called' && <><button onClick={() => update(b.id,'In procurement')}>Start procurement</button><button className="ghost" onClick={() => update(b.id,'Waiting')}>Skip</button></>}{b.status === 'In procurement' && <button onClick={() => window.confirm('Complete this procurement and update all dashboards?') && update(b.id,'Completed')}>Complete</button>}<button className="ghost" onClick={() => window.confirm('Mark this farmer as a no-show?') && update(b.id,'Cancelled')}>No-show</button></div></div>)}</div></section></div>
}

function Inspection({ bookings, update }: { bookings: Booking[]; update: (id:string,s:BookingStatus)=>void }) {
  const target = bookings.find(b => b.status === 'In procurement') || bookings[0]
  const [saved,setSaved] = useState(false)
  return <div className="inspection-grid"><section className="card farmer-summary"><p className="eyebrow">ACTIVE INSPECTION</p><div className="avatar">RK</div><h2>{target.farmer}</h2><p>{target.token} • {target.id}</p><div><span>Declared crop<b>{target.crop}</b></span><span>Declared quantity<b>{target.quantity} quintals</b></span><span>Centre<b>{target.centre}</b></span></div></section><section className="card inspection-form"><h2>Crop quality & weighment</h2><p className="muted">Record the verified inspection values. All fields are demonstration data.</p><div className="form-grid"><label>Actual measured weight (kg)<input type="number" defaultValue={target.quantity*100}/></label><label>Quality grade<select defaultValue="Grade A"><option>Grade A</option><option>Grade B</option><option>Grade C</option><option>Rejected</option></select></label><label>Moisture percentage<input type="number" defaultValue="10.8" step=".1"/></label><label>Quality status<select><option>Approved</option><option>Needs review</option><option>Rejected</option></select></label><label className="full">Inspection remarks<textarea defaultValue="Produce is clean, dry and meets Grade A quality standards."/></label></div>{saved && <div className="success-box">Inspection saved successfully.</div>}<div className="actions"><button className="secondary" onClick={() => setSaved(true)}>Save inspection</button><button className="primary" onClick={() => {setSaved(true); update(target.id,'Completed')}}>Complete procurement</button></div></section></div>
}

function AdminDashboard({ bookings }: { bookings: Booking[] }) {
  const complete = bookings.filter(b=>b.status==='Completed').length
  const crops = [['Ragi',38],['Paddy',29],['Maize',18],['Others',15]]
  return <>
    <div className="stats-grid"><Stat icon="user" label="Registered farmers" value="1,248" note="+84 this month"/><Stat icon="pin" label="Active centres" value="5" note="All operational"/><Stat icon="calendar" label="Total bookings" value={bookings.length+432} note="+12.4% this month"/><Stat icon="check" label="Completed" value={complete+347} note="91.2% completion"/></div>
    <div className="two-col wide-left"><section className="card chart-card"><div className="section-head"><div><p className="eyebrow">PROCUREMENT VOLUME</p><h3>Daily volume</h3></div><select><option>Last 7 days</option><option>Last 30 days</option></select></div><div className="bar-chart">{[44,62,54,76,68,88,72].map((h,i)=><div key={i}><span style={{height:`${h}%`}}/><small>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}</small></div>)}</div></section><section className="card"><div className="section-head"><h3>Crop distribution</h3></div><div className="donut" style={{background:'conic-gradient(#174B35 0 38%, #367A50 38% 67%, #E9B949 67% 85%, #D6DED7 85%)'}}><div><b>3,842</b><span>quintals</span></div></div><div className="crop-legend">{crops.map((c,i)=><span key={c[0]}><i className={`c${i}`}/>{c[0]}<b>{c[1]}%</b></span>)}</div></section></div>
    <section className="card"><div className="section-head"><h3>Centre performance</h3><button className="link">View detailed report</button></div><div className="performance">{centres.map((c,i)=><div key={c.name}><div><b>{c.short}</b><small>{c.place}</small></div><span><i style={{width:`${92-i*7}%`}}/></span><b>{92-i*7}%</b><small>{110-i*9} bookings</small></div>)}</div></section>
  </>
}

function ManagePage({ type }: { type: 'users'|'centres'|'crops'|'slots' }) {
  const labels = { users:['Users','Add user'], centres:['Procurement centres','Add centre'], crops:['Crop categories','Add crop'], slots:['Slot configuration','Create slot'] }[type]
  const [items,setItems] = useState(type === 'users' ? ['Ramesh Kumar|Farmer|Mandya|Active','Anita Rao|Officer|Mandya APC|Active','Mohan Das|Officer|Mysuru Rural|Active','Lakshmi Devi|Farmer|Mandya|Inactive'] : type === 'centres' ? centres.map(c=>`${c.name}|${c.place}|${c.capacity} daily|Active`) : type === 'crops' ? ['Ragi|Millet|₹3,846 / q|Active','Paddy|Cereal|₹2,369 / q|Active','Maize|Cereal|₹2,225 / q|Active','Tur Dal|Pulse|₹7,550 / q|Active'] : ['09:00 – 10:00|20 capacity|18 booked|Open','10:00 – 11:00|20 capacity|16 booked|Open','11:00 – 12:00|20 capacity|20 booked|Closed','14:00 – 15:00|20 capacity|12 booked|Open'])
  const add = () => setItems([...items, type==='users'?'New Demo User|Farmer|Mandya|Active':type==='centres'?'New Demonstration Centre|Karnataka|100 daily|Active':type==='crops'?'New Crop|Category|Not set|Draft':'15:00 – 16:00|20 capacity|0 booked|Open'])
  return <section className="card manage"><div className="section-head"><div><p className="eyebrow">ADMINISTRATION</p><h2>{labels[0]}</h2></div><button className="primary" onClick={add}>+ {labels[1]}</button></div><div className="table-tools"><div className="search"><Icon name="search"/><input placeholder={`Search ${labels[0].toLowerCase()}`}/></div><select><option>All statuses</option><option>Active</option><option>Inactive</option></select></div><div className="manage-list">{items.map((item,i)=><div key={i}>{item.split('|').map((x,j)=><span key={j} className={j===0?'main':''}>{j===0 && type==='users' && <i className="tiny-avatar">{x.split(' ').map(p=>p[0]).join('').slice(0,2)}</i>}<b>{x}</b>{j===0 && <small>Demonstration record</small>}</span>)}<button className="icon-btn"><Icon name="arrow"/></button></div>)}</div></section>
}

function Reports({ bookings }: { bookings: Booking[] }) {
  const exportCsv = () => {
    const csv = ['Booking ID,Token,Farmer,Centre,Crop,Quantity,Status',...bookings.map(b=>[b.id,b.token,b.farmer,b.centre,b.crop,b.quantity,b.status].join(','))].join('\n')
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='krishiqueue-report.csv';a.click()
  }
  return <><div className="report-head card"><div><p className="eyebrow">ANALYTICS & REPORTS</p><h2>Procurement performance</h2><p className="muted">Consolidated demonstration data across all active centres.</p></div><button className="primary" onClick={exportCsv}><Icon name="download"/> Export CSV</button></div><AdminDashboard bookings={bookings}/></>
}

function Notifications({ notices, setNotices }: { notices: Notice[]; setNotices: (n: Notice[]) => void }) {
  return <section className="card notices"><div className="section-head"><h2>Notification centre</h2><button className="link" onClick={()=>setNotices(notices.map(n=>({...n,read:true})))}>Mark all as read</button></div>{notices.map(n=><button key={n.id} className={!n.read?'unread':''} onClick={()=>setNotices(notices.map(x=>x.id===n.id?{...x,read:true}:x))}><span className="stat-icon"><Icon name="bell"/></span><div><b>{n.title}</b><p>{n.body}</p><small>{n.time}</small></div>{!n.read&&<i/>}</button>)}</section>
}

function Profile() {
  const [editing,setEditing]=useState(false), [saved,setSaved]=useState(false)
  return <div className="profile-grid"><section className="card profile-side"><div className="avatar large">RK</div><h2>Ramesh Kumar</h2><p>Farmer ID • KA-MDY-2024-01842</p><Badge>Verified profile</Badge><hr/><span>Preferred language<b>English</b></span><span>Member since<b>August 2024</b></span></section><section className="card"><div className="section-head"><div><p className="eyebrow">PERSONAL INFORMATION</p><h2>Farmer profile</h2></div><button className="secondary" onClick={()=>{if(editing)setSaved(true);setEditing(!editing)}}>{editing?'Save changes':'Edit profile'}</button></div>{saved&&<div className="success-box">Profile changes saved.</div>}<div className="form-grid"><label>Full name<input disabled={!editing} defaultValue="Ramesh Kumar"/></label><label>Mobile number<input disabled={!editing} defaultValue="+91 98765 43210"/></label><label>Email address<input disabled={!editing} defaultValue="farmer@demo.com"/></label><label>Village<input disabled={!editing} defaultValue="Keregodu"/></label><label>District<input disabled={!editing} defaultValue="Mandya"/></label><label>State<input disabled={!editing} defaultValue="Karnataka"/></label><label>Preferred language<select disabled={!editing}><option>English</option><option>ಕನ್ನಡ</option><option>हिन्दी</option></select></label><label>Farmer registration ID<input disabled value="KA-MDY-2024-01842"/></label></div></section></div>
}

function Empty({ title, text, action }: { title:string;text:string;action?:()=>void }) { return <section className="card empty"><span className="stat-icon"><Icon name="leaf"/></span><h2>{title}</h2><p>{text}</p>{action&&<button className="primary" onClick={action}>Book a slot</button>}</section> }

export default function App() {
  const [role,setRole]=useState<Role|null>(null), [view,setView]=useState<View>('dashboard'), [language,setLanguage]=useState('English'), [mobile,setMobile]=useState(false)
  const [bookings,setBookings]=useState<Booking[]>(()=>{try{return JSON.parse(localStorage.getItem('kq-bookings')||'null')||initialBookings}catch{return initialBookings}})
  const [notices,setNotices]=useState<Notice[]>(()=>{try{return JSON.parse(localStorage.getItem('kq-notices')||'null')||seedNotices}catch{return seedNotices}}), [selectedCentre,setSelectedCentre]=useState('Mandya APC')
  const [toast,setToast]=useState('')
  useEffect(()=>localStorage.setItem('kq-bookings',JSON.stringify(bookings)),[bookings])
  useEffect(()=>localStorage.setItem('kq-notices',JSON.stringify(notices)),[notices])
  useEffect(()=>{if(!toast)return;const timer=setTimeout(()=>setToast(''),2800);return()=>clearTimeout(timer)},[toast])
  const mine=bookings.filter(b=>b.farmer==='Ramesh Kumar'), active=mine.find(b=>!['Completed','Cancelled'].includes(b.status))
  const update=(id:string,status:BookingStatus)=>{setBookings(bs=>bs.map(b=>b.id===id?{...b,status,position:status==='Called'?1:status==='In procurement'||status==='Completed'?0:b.position}:b));setNotices(ns=>[{id:Date.now(),title:`Token ${status.toLowerCase()}`,body:`Booking ${id} is now ${status.toLowerCase()}.`,time:'Just now',read:false},...ns]);setToast(`Booking updated to ${status}`)}
  const completeBooking=(b:Booking)=>{setBookings(bs=>[b,...bs]);setNotices(ns=>[{id:Date.now(),title:'Booking confirmed',body:`Your ${b.crop} slot at ${b.centre} is confirmed. Token ${b.token} generated.`,time:'Just now',read:false},...ns]);setToast(`Slot confirmed • Token ${b.token} generated`);setView('tokens')}
  const titles: Partial<Record<View,string>>={centres:'Find a procurement centre',book:'Book a procurement slot',tokens:'Digital token',queue:role==='officer'?'Queue management':'Live queue tracking',history:'Booking history',notifications:'Notifications',profile:'My profile',bookings:"Today's bookings",slots:role==='admin'?'Slot configuration':'Slot management',inspection:'Crop verification',users:'User management',crops:'Crop management',reports:'Reports & analytics'}
  const subtitle=role==='farmer'?'Here’s what’s happening with your procurement journey.':role==='officer'?'Mandya APC • Sunday, 12 April 2026':'System-wide overview • Demonstration data'
  if(!role) return <Login onLogin={r=>{setRole(r);setView('dashboard')}}/>
  const t=translations[language]
  const render=()=>{
    if(role==='farmer'){
      if(view==='dashboard')return <FarmerDashboard bookings={bookings} setView={setView}/>
      if(view==='centres')return <Centres onSelect={c=>{setSelectedCentre(c);setView('book')}}/>
      if(view==='book')return <BookingWizard selectedCentre={selectedCentre} bookings={bookings} onComplete={completeBooking} onCancel={()=>setView('dashboard')}/>
      if(view==='tokens')return <TokenCard booking={active||mine[0]} setView={setView}/>
      if(view==='queue')return <QueueView booking={active}/>
      if(view==='history')return <DataTable bookings={mine} onStatus={update}/>
      if(view==='notifications')return <Notifications notices={notices} setNotices={setNotices}/>
      if(view==='profile')return <Profile/>
    }
    if(role==='officer'){
      if(view==='dashboard')return <OfficerDashboard bookings={bookings} setView={setView}/>
      if(view==='bookings'||view==='history')return <DataTable bookings={bookings} officer onStatus={update}/>
      if(view==='queue')return <OfficerQueue bookings={bookings} update={update}/>
      if(view==='inspection')return <Inspection bookings={bookings} update={update}/>
      if(view==='slots')return <ManagePage type="slots"/>
    }
    if(role==='admin'){
      if(view==='dashboard')return <AdminDashboard bookings={bookings}/>
      if(view==='reports')return <Reports bookings={bookings}/>
      if(view==='users'||view==='centres'||view==='crops'||view==='slots')return <ManagePage type={view}/>
    }
    return <Empty title="Coming soon" text="This demonstration module is being prepared."/>
  }
  return <div className="app-shell">
    {toast&&<div className="toast"><Icon name="check"/><span>{toast}</span></div>}
    <aside className={mobile?'open':''}>
      <Logo light/>
      <p className="portal-label">{role.toUpperCase()} PORTAL</p>
      <nav>{nav[role].map((n,i)=>{const label=role==='farmer'?(t[n.label]||n.label):n.label;const icons=['grid','calendar','pin','file','queue','file','bell','user'];return <button key={n.id} className={view===n.id?'active':''} onClick={()=>{setView(n.id);setMobile(false)}}><Icon name={icons[i]||'grid'}/>{label}{n.id==='notifications'&&notices.some(x=>!x.read)&&<i/>}</button>})}</nav>
      <div className="aside-user"><div className="avatar">{role==='farmer'?'RK':role==='officer'?'AR':'SA'}</div><div><b>{role==='farmer'?'Ramesh Kumar':role==='officer'?'Anita Rao':'System Admin'}</b><small>{role==='farmer'?'Farmer ID: 01842':role==='officer'?'Mandya APC':'Platform administrator'}</small></div><button onClick={()=>setRole(null)}><Icon name="logout"/></button></div>
    </aside>
    {mobile&&<button className="scrim" onClick={()=>setMobile(false)}/>}
    <div className="main-shell">
      <header><button className="mobile-menu" onClick={()=>setMobile(true)}><Icon name="menu"/></button><div className="header-title">{view==='dashboard'?<><p>{t.welcome || 'Overview'},</p><h1>{role==='farmer'?'Ramesh':role==='officer'?'Officer Anita':'Administrator'}</h1></>:<><p>{role[0].toUpperCase()+role.slice(1)} portal</p><h1>{titles[view]}</h1></>}</div><div className="header-actions">{role==='farmer'&&<select value={language} onChange={e=>setLanguage(e.target.value)}><option>English</option><option>ಕನ್ನಡ</option><option>हिन्दी</option></select>}<button className="notification-btn" onClick={()=>setView('notifications')}><Icon name="bell"/>{notices.some(n=>!n.read)&&<i/>}</button><button className="role-switch" onClick={()=>setRole(null)}>Switch role</button></div></header>
      <main className="content"><div className="page-intro"><div><h2>{view==='dashboard'?(role==='farmer'?`${t.welcome}, Ramesh`:role==='officer'?'Good morning, Anita':'Platform overview'):titles[view]}</h2><p>{view==='dashboard'?subtitle:view==='book'?'Complete four simple steps to reserve your visit.':'Manage and review demonstration records.'}</p></div>{role==='farmer'&&view==='dashboard'&&<button className="primary" onClick={()=>setView('book')}><Icon name="calendar"/>{t.action}</button>}</div>{render()}</main>
    </div>
  </div>
}
