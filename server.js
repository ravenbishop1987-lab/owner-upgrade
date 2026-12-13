// Stand-alone copy: the Owner upgrade editing form + the Owner upgrade sales page.
// No packages needed.  Run:  node server.js     (set ADMIN_PASSWORD first, see README.md)
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const PORT = Number(process.env.PORT) || 4100;
const PASS = process.env.ADMIN_PASSWORD || '';
const DD = process.env.DATA_DIR || __dirname;   // where the saved data lives (on a host, point this at the persistent disk)
try { fs.mkdirSync(DD, { recursive: true }); } catch {}
const DATA = path.join(DD, 'owner-offer.json');
const PUB = path.join(__dirname, 'public');
const FIELDS = ['starterArtwork', 'starterHeroImage', 'starterShot', 'headline', 'subheadline', 'joinText', 'salesVideo', 'artwork', 'benefits', 'faq', 'quick', 'steps', 'fit', 'notFit', 'price', 'terms', 'paymentNote', 'bonuses', 'affiliateLink', 'monthlyUrl', 'monthlyPortalUrl', 'starterUrl', 'starterCommissionPercent', 'starterPriceCents', 'requireTaxForm', 'monthlyCommissionPercent', 'monthlyHoldDays', 'monthlyPriceCents', 'monthlyMinPayoutCents', 'overviewButton', 'referralAmount', 'feeAmount', 'starterAmount', 'heroName', 'heroBusiness', 'heroEmail', 'heroPhone', 'heroLink', 'captureHeadline', 'captureText', 'captureGiftTitle', 'captureGiftUrl', 'capaAdTitle', 'capaAdText', 'capaAdButton', 'starterBonuses', 'starterHeadline', 'starterSub', 'starterItems'];
const defaults = {
  headline: 'Make the platform your own',
  subheadline: 'Create a branded business network with the Owner upgrade.',
  benefits: 'Custom branding | Set your business name and logo.\nSales pages | Customize your platform content.\nPrimary businesses | Manage multiple businesses.\nBonuses | Customize your bonus collection.\nMember tools | Included with your upgrade.\nNetwork resources | Configure available resources.',
  joinText: 'Request Owner upgrade', price: '$129 one-time', referralAmount: '$100', feeAmount: '$29', starterAmount: '$37',
  starterBonuses: 'Ready-Made Ad Pack | /img/starter-bonus-1.svg\nHeadline Swipe File | /img/starter-bonus-2.svg\nSocial Post Templates | /img/starter-bonus-3.svg\nEmail Starter Scripts | /img/starter-bonus-4.svg\nQuick-Start Checklist | /img/starter-bonus-5.svg\n7-Day Posting Planner | /img/starter-bonus-6.svg',
  starterHeadline: 'Get your ads and training and start today',
  starterSub: 'A ready-to-use starter pack: ready-made ads plus short training to use them.',
  starterItems: 'Ready-made ads | Ads you can post right away.\nQuick-start training | Short lessons that show you exactly what to do.\nStarter downloads | Swipe files and templates to keep.\nMembers area | Your own login, with training and downloads inside.',
  terms: 'One-time payment: $100 referral payment and $29 administration fee. No monthly fee. Confirmed after your payment is verified.',
  paymentNote: 'Contact the administrator for payment instructions before paying.',
  bonuses: 'Traffic Rampage | /img/builder-bonus-1.svg\nDigital Product Power | /img/builder-bonus-2.svg\nEntrepreneur Videos | /img/builder-bonus-3.svg\nAI Income Ideas | /img/builder-bonus-4.svg\nGraphics Product | /img/builder-bonus-5.svg\nAffiliate Samurai | /img/builder-bonus-6.svg',
  affiliateLink: '', monthlyUrl: '', monthlyPortalUrl: '', starterUrl: '', starterCommissionPercent: '40', starterPriceCents: '3700', requireTaxForm: '1', monthlyCommissionPercent: '40', monthlyHoldDays: '30', monthlyPriceCents: '1200', monthlyMinPayoutCents: '1000', overviewButton: 'Join CAPA',
  captureHeadline: 'Get your free copy-and-paste ad sample', captureText: 'Enter your name and email and get a free sample of ready-to-post ads, plus quick tips for using them.', captureGiftTitle: 'Download your free sample', captureGiftUrl: '',
  fullUpgradeOn: false,
  heroName: '', heroBusiness: '', heroEmail: '', heroPhone: '', heroLink: '', heroBizLink: '', heroBizText: '', heroBizPrice: '', heroBizNote: '', heroBizButton: '',
  capaAdTitle: 'Recommended: Copy And Paste Ads', capaAdText: 'See the Copy And Paste Ads membership and how it can help you get more people to your links.', capaAdButton: 'See the offer',
  enabled: true
};
const load = () => { try { return { ...defaults, ...JSON.parse(fs.readFileSync(DATA, 'utf8')) }; } catch { return { ...defaults }; } };
const save = o => fs.writeFileSync(DATA, JSON.stringify(o, null, 2));
const MEMBERS = path.join(DD, 'members.json');
// Accounts made before the unlock step existed stay unlocked.
const loadMembers = () => { try { return JSON.parse(fs.readFileSync(MEMBERS, 'utf8')).map(x => x.unlocked === undefined ? { ...x, unlocked: true } : x); } catch { return []; } };
const saveMembers = m => fs.writeFileSync(MEMBERS, JSON.stringify(m, null, 2));
// Business card text: plain text only, no markup, one line, limited length. Links must be full https:// links.
const cleanTxt = (v, n) => String(v || '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const cleanHttps = v => { v = String(v || '').trim().slice(0, 300); if (!v) return ''; const u = new URL(v); if (u.protocol !== 'https:' || u.username || u.password) throw 0; return u.href; };
// Members cannot rebrand the pages: the owner controls all copy. Members only add their own affiliate link (used by the CAPA overview page).
const LOCKED = ['price', 'terms', 'paymentNote', 'referralAmount', 'feeAmount', 'starterAmount'];
const MEMBER_FIELDS = ['affiliateLink'];
// Wording a member on the paid monthly plan may change on their own copy of the pages. Prices, terms, payment text and amounts stay owner-only.
const REBRAND_FIELDS = ['headline', 'subheadline', 'joinText', 'salesVideo', 'starterHeadline', 'starterSub'];
const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
const okPw = (pw, m) => { const a = Buffer.from(hashPw(pw, m.salt), 'hex'), b = Buffer.from(m.hash, 'hex'); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const slug = n => String(n || 'member').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 20) || 'member';
const CODE = /^[a-z0-9][a-z0-9-]{2,40}$/;
// admin defaults, with the member's own non-empty fields laid over the top
const offerFor = ref => {
  const base = load(); const m = CODE.test(String(ref || '')) ? loadMembers().find(x => x.code === ref && x.unlocked) : null;
  if (!m) return base;
  const out = { ...base };
  for (const f of MEMBER_FIELDS) if (typeof m.offer?.[f] === 'string' && m.offer[f].trim()) out[f] = m.offer[f];
  if (monthlyOn(m)) {
    for (const f of REBRAND_FIELDS) if (typeof m.offer?.[f] === 'string' && m.offer[f].trim()) out[f] = m.offer[f];
    // bonuses the member picked from the owner's starter downloads (the buyer really receives each of them)
    const pick = Array.isArray(m.offer?.bonusPick) ? m.offer.bonusPick : [], dl = downloads().filter(x => x.starter && pick.includes(x.id));
    dl.sort((a, b) => pick.indexOf(a.id) - pick.indexOf(b.id));
    if (dl.length) out.starterBonuses = dl.slice(0, 6).map(x => x.title.replace(/\|/g, '/') + (x.image ? ' | ' + x.image : '')).join('\n');
  }
  return out;
};
const EMAILRE = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[a-z]{2,24}$/i;
const PHONERE = /^[0-9+().\- ]{6,25}$/;
const sponsorOk = ref => { const m = CODE.test(String(ref || '')) ? loadMembers().find(x => x.code === ref && x.unlocked) : null; return m ? m.code : ''; };
// Split payment: buyer pays the sponsor the referral amount and the owner the admin fee. Only when the sponsor is unlocked AND has payment methods.
const splitSponsor = ref => { const m = CODE.test(String(ref || '')) ? loadMembers().find(x => x.code === ref && x.unlocked && x.pay && Object.keys(x.pay).length) : null; return m || null; };
const unlockBuyer = (r, by) => { const list = loadMembers(), b = list.find(x => x.code === r.buyer); if (b) { b.unlocked = true; b.unlock_request = r.id; b.unlocked_by = by; b.unlocked_at = new Date().toISOString(); saveMembers(list); } };
const relockBuyer = r => { const list = loadMembers(), b = list.find(x => x.code === r.buyer); if (b && b.unlock_request === r.id) { b.unlocked = false; delete b.unlock_request; saveMembers(list); } };
// Starter members (paid the starter price) get the starter-flagged training, products and downloads only.
// CAPA referral link gate. Members who already had a link saved before this existed stay unlocked.
const CAPA_ESCALATE_DAYS = 7, CAPA_ESCALATE_MS = CAPA_ESCALATE_DAYS * 24 * 3600 * 1000;
const capaState = m => (m.capa && m.capa.status) ? m.capa : (m.offer && String(m.offer.affiliateLink || '').trim()) ? { status: 'confirmed', by: 'earlier' } : { status: 'none' };
const capaEscalated = (b, list) => { const sp = b.sponsor ? list.find(x => x.code === b.sponsor && x.unlocked) : null; return !sp || (Date.now() - Date.parse((b.capa && b.capa.requested_at) || 0) > CAPA_ESCALATE_MS); };
const CAPALINKS = path.join(DD, 'capa-links.json');
const CAPA_LINK_DAYS = 14;
const sha = v => crypto.createHash('sha256').update(String(v)).digest('hex');
const readLinks = () => { try { return JSON.parse(fs.readFileSync(CAPALINKS, 'utf8')); } catch { return {}; } };
const writeLinks = o => fs.writeFileSync(CAPALINKS, JSON.stringify(o, null, 2));
/** A one-time confirm link made for ONE buyer by their sponsor (or the owner). Only a hash of the token is stored. */
const makeCapaLink = (buyerCode, by) => {
  const t = crypto.randomBytes(24).toString('base64url'), all = readLinks(), now = Date.now();
  for (const k of Object.keys(all)) if (all[k].used || Date.parse(all[k].expires) < now) delete all[k];                    // tidy old ones
  for (const k of Object.keys(all)) if (all[k].buyer === buyerCode) delete all[k];                                          // one live link per buyer
  all[sha(t)] = { buyer: buyerCode, by, created: new Date(now).toISOString(), expires: new Date(now + CAPA_LINK_DAYS * 864e5).toISOString() };
  writeLinks(all); return t;
};
const linkFor = (t, code) => { const r = readLinks()[sha(t || '')]; return r && r.buyer === code && !r.used && Date.parse(r.expires) > Date.now() ? r : null; };

// ---------- monthly plan: webhook events and commissions ----------
const CASHFILE = path.join(DD, 'monthly-cashouts.json'), COMMFILE = path.join(DD, 'monthly-commissions.json'), EVFILE = path.join(DD, 'monthly-events.json');
const clampNum = (v, d, lo, hi) => { const n = Number(String(v ?? '').replace('%', '').trim()); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };
const commSettings = () => { const o = load(); return { pct: clampNum(o.monthlyCommissionPercent, 40, 0, 70), holdDays: Math.round(clampNum(o.monthlyHoldDays, 30, 0, 90)), priceCents: Math.round(clampNum(o.monthlyPriceCents, 1200, 0, 100000)), minPayoutCents: Math.round(clampNum(o.monthlyMinPayoutCents, 1000, 0, 1000000)), starterPct: clampNum(o.starterCommissionPercent, 40, 0, 70), starterPriceCents: Math.round(clampNum(o.starterPriceCents, 3700, 0, 1000000)), requireTax: String(o.requireTaxForm ?? '1').trim() !== '0' }; };
const readComm = () => readJ(COMMFILE, []), writeComm = r => fs.writeFileSync(COMMFILE, JSON.stringify(r, null, 2));
const commStatus = r => r.status === 'pending' && Date.now() >= Date.parse(r.payable_after) ? 'payable' : r.status;
const rawBody = (req, max = 100000) => new Promise((ok, no) => { const ch = []; let n = 0; req.on('data', c => { n += c.length; if (n > max) { req.destroy(); no(Error('Too large')); } else ch.push(c); }); req.on('end', () => ok(Buffer.concat(ch))); req.on('error', no); });
const hmacHex = (secret, data) => crypto.createHmac('sha256', secret).update(data).digest('hex');
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const UNMATCHED = path.join(DD, 'unmatched-payments.json');
const safeUrl = v => { try { return cleanHttps(v); } catch { return ''; } };
/** A payment arrived from Stripe for an email that has no account here: keep it so the owner can match it by hand (the money is already taken). */
const noteUnmatched = (ev, kind) => { try { const l = readJ(UNMATCHED, []); l.push({ id: crypto.randomUUID(), at: new Date().toISOString(), kind, email: String(ev.email || '').slice(0, 254), amount_cents: Number.isFinite(ev.amount_cents) ? ev.amount_cents : null, event: String(ev.id || '').slice(0, 100) }); fs.writeFileSync(UNMATCHED, JSON.stringify(l.slice(-500), null, 2)); } catch {} };
/** The one-time starter pack paid through Stripe: opens the starter level and credits the sponsor. Returns null for a refund that is not a starter payment. */
const applyStarterEvent = ev => {
  const seen = readJ(EVFILE, []);
  if (ev.id && seen.includes(ev.id)) return { ok: true, duplicate: true };
  const remember = () => { if (ev.id) { seen.push(ev.id); fs.writeFileSync(EVFILE, JSON.stringify(seen.slice(-5000))); } };
  const list = loadMembers(), st = commSettings(), now = new Date().toISOString();
  if (ev.type === 'starter_paid') {
    const email = String(ev.email || '').trim().toLowerCase();
    if (!(ev.amount_cents >= st.starterPriceCents)) { remember(); return { ok: true, ignored: 'amount is below the starter price' }; }
    const m = email ? list.find(x => String(x.email || '').toLowerCase() === email) : null;
    if (!m) { noteUnmatched(ev, 'starter'); remember(); return { ok: true, ignored: 'no matching member' }; }
    m.starter = true;
    if (m.starter_paid && !m.starter_paid.refunded) m.starter_paid.extra = [...(m.starter_paid.extra || []), ev.payment_intent || ''].filter(Boolean);   // a repeat payment: the first one stays the one that counts
    else m.starter_paid = { pi: ev.payment_intent || '', amount_cents: ev.amount_cents, at: now, via: 'stripe' };
    const ref = m.sponsor ? list.find(x => x.code === m.sponsor && x.unlocked) : null, rows = readComm();   // one level, and only a sponsor with the full back office
    if (ref && st.starterPct > 0 && !rows.some(r => r.kind === 'starter' && r.subscriber === m.code && r.status !== 'reversed')) {
      rows.push({ id: crypto.randomUUID(), event_id: ev.id || '', kind: 'starter', payment_intent: ev.payment_intent || '', subscriber: m.code, referrer: ref.code, payment_cents: ev.amount_cents, pct: st.starterPct, commission_cents: Math.floor(ev.amount_cents * st.starterPct / 100), status: 'pending', created: now, payable_after: new Date(Date.now() + st.holdDays * 864e5).toISOString() }); writeComm(rows);
    }
    saveMembers(list); remember(); return { ok: true };
  }
  if (ev.type === 'starter_refunded') {
    const m = ev.payment_intent ? list.find(x => x.starter_paid && (x.starter_paid.pi === ev.payment_intent || (x.starter_paid.extra || []).includes(ev.payment_intent))) : null;
    if (!m) return null;
    if (m.starter_paid.pi !== ev.payment_intent) { m.starter_paid.extra_refunded = [...(m.starter_paid.extra_refunded || []), ev.payment_intent]; saveMembers(list); remember(); return { ok: true, note: 'a repeat payment was refunded; the first payment still stands' }; }
    m.starter_paid.refunded = true; if (!m.unlocked) m.starter = false;   // a refund closes the starter pack; the full back office is never touched here
    const rows = readComm(), r = rows.find(x => x.kind === 'starter' && x.subscriber === m.code && x.status !== 'reversed');
    if (r) { r.reversed_after_paid = r.status === 'paid'; r.status = 'reversed'; r.reversed_at = now; writeComm(rows); }
    saveMembers(list); remember(); return { ok: true };
  }
  return null;
};
/** The $12/month plan opens the full back office. Someone unlocked this way goes back to the starter level if the plan ends; people unlocked any other way are never touched. */
const syncMonthlyUnlock = m => {
  if (monthlyOn(m)) { if (!m.unlocked) { m.unlocked = true; m.unlocked_by = 'monthly'; m.unlocked_at = new Date().toISOString(); } }
  else if (m.unlocked && m.unlocked_by === 'monthly') { m.unlocked = false; m.starter = true; delete m.unlocked_by; }
};
/** One payment-plan event (from any provider, after its signature was checked). Safe to receive twice; unknown people are ignored. */
const applyMonthlyEvent = ev => {
  const seen = readJ(EVFILE, []);
  if (ev.id && seen.includes(ev.id)) return { ok: true, duplicate: true };
  const remember = () => { if (ev.id) { seen.push(ev.id); fs.writeFileSync(EVFILE, JSON.stringify(seen.slice(-5000))); } };
  const list = loadMembers(), email = String(ev.email || '').trim().toLowerCase(), cust = String(ev.customer || '');
  const m = list.find(x => (ev.code && x.code === ev.code) || (email && String(x.email || '').toLowerCase() === email) || (cust && x.monthly && x.monthly.customer === cust));
  if (!m) { if (ev.type === 'payment_succeeded') noteUnmatched(ev, 'monthly'); remember(); return { ok: true, ignored: 'no matching member' }; }
  const now = new Date().toISOString(), st = commSettings();
  if (ev.type === 'payment_succeeded') {
    m.monthly = { ...(m.monthly || {}), status: 'active', since: (m.monthly && m.monthly.since) || now, last_payment_at: now, via: 'webhook', ...(cust ? { customer: cust } : {}) };
    delete m.monthly.grace_until; delete m.monthly.ended_at;
    const ref = m.sponsor ? list.find(x => x.code === m.sponsor && (x.unlocked || x.starter)) : null;   // one level only: the person who referred the subscriber
    const pay = Number.isFinite(ev.amount_cents) && ev.amount_cents > 0 ? Math.round(ev.amount_cents) : st.priceCents;
    if (ref && st.pct > 0) { const rows = readComm(); rows.push({ id: crypto.randomUUID(), event_id: ev.id || '', subscriber: m.code, referrer: ref.code, payment_cents: pay, pct: st.pct, commission_cents: Math.floor(pay * st.pct / 100), status: 'pending', created: now, payable_after: new Date(Date.now() + st.holdDays * 864e5).toISOString() }); writeComm(rows); }
  } else if (ev.type === 'payment_failed') {
    if (m.monthly && m.monthly.status === 'active') m.monthly = { ...m.monthly, status: 'past_due', grace_until: new Date(Date.now() + 3 * 864e5).toISOString() };
  } else if (ev.type === 'canceled') {
    m.monthly = { ...(m.monthly || {}), status: 'ended', ended_at: now };
  } else if (ev.type === 'refunded') {
    m.monthly = { ...(m.monthly || {}), status: 'ended', ended_at: now };
    const rows = readComm(), last = rows.filter(r => r.subscriber === m.code && r.status !== 'reversed').pop();   // the most recent payment's commission is taken back
    if (last) { last.reversed_after_paid = last.status === 'paid'; last.status = 'reversed'; last.reversed_at = now; writeComm(rows); }
  } else { remember(); return { ok: true, ignored: 'unknown type' }; }
  syncMonthlyUnlock(m);
  saveMembers(list); remember(); return { ok: true };
};
const needAccess = (req, res) => {
  const m = memberOf(req);
  if (!m) { send(res, 401, { ok: false, error: 'Please log in.' }); return null; }
  if (!m.unlocked && !m.starter) { send(res, 403, { ok: false, error: 'Get the starter pack or upgrade to see this.' }); return null; }
  return m;
};
const monthlyOn = m => { const s = m && m.monthly; if (!s) return false; if (s.status === 'active') return true; return s.status === 'past_due' && Date.parse(s.grace_until || 0) > Date.now(); };
const lessonFilter = (m, items) => items.filter(x => x.monthly ? monthlyOn(m) : (m.unlocked || x.starter === true));
const tierFilter = (m, items) => m && m.unlocked ? items : items.filter(x => x.starter === true);
const needUnlocked = (req, res) => {
  const m = memberOf(req);
  if (!m) { send(res, 401, { ok: false, error: 'Please log in.' }); return null; }
  if (!m.unlocked) { send(res, 403, { ok: false, error: 'Your account is not unlocked yet. Your sponsor unlocks it after confirming your payment.' }); return null; }
  return m;
};
function newMember(name, email, pw, sponsor) {
  if (!name) throw Error('Please enter your name.');
  if (!EMAILRE.test(email)) throw Error('Please enter a valid email.');
  if (pw.length < 8) throw Error('Password must be at least 8 characters.');
  const list = loadMembers(); if (list.some(x => x.email === email)) { const e = Error('That email already has an account. Log in and use the Owner upgrade tab.'); e.status = 409; throw e; }
  let code; do { code = slug(name) + '-' + crypto.randomBytes(2).toString('hex'); } while (list.some(x => x.code === code));
  const salt = crypto.randomBytes(16).toString('hex');
  const m = { code, name, email, salt, hash: hashPw(pw, salt), offer: {}, sponsor: sponsor || '', unlocked: false, created: new Date().toISOString() };
  list.push(m); saveMembers(list); return m;
}
const cleanOffer = (b, fields) => {
  const out = {};
  for (const f of fields) if (typeof b[f] === 'string') out[f] = b[f].slice(0, 6000);
  for (const f of ['salesVideo', 'artwork', 'starterArtwork', 'starterHeroImage', 'starterShot', 'affiliateLink', 'monthlyUrl', 'monthlyPortalUrl', 'starterUrl', 'captureGiftUrl', 'heroLink']) if (out[f] && !(/^\/pimg\/[a-z0-9-]+\.jpg(\?v=\d+)?$/.test(out[f]) && ['artwork', 'starterArtwork', 'starterHeroImage', 'starterShot'].includes(f))) { let u; try { u = new URL(out[f]); } catch { u = null; } if (!u || u.protocol !== 'https:' || u.username || u.password) throw Error(f + ' must be a full https:// link.'); }
  return out;
};
const REQFILE = path.join(DD, 'owner-requests.log');
const readReqOrdered = () => { try { return fs.readFileSync(REQFILE, 'utf8').trim().split('\n').filter(Boolean).map(x => JSON.parse(x)).map(x => ({ id: x.id || crypto.createHash('sha1').update(x.at + x.reference).digest('hex').slice(0, 16), status: x.status || 'pending', ...x })); } catch { return []; } };
const writeReq = rows => fs.writeFileSync(REQFILE, rows.map(x => JSON.stringify(x)).join('\n') + (rows.length ? '\n' : ''));
const readRequests = () => readReqOrdered().reverse();

// ---------- payments (direct pay), stats, downloads ----------
const PAYFILE = path.join(DD, 'owner-pay.json'), STATS = path.join(DD, 'stats.json'), DLS = path.join(DD, 'downloads.json');
const LEADS = path.join(DD, 'leads.json');
const readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const httpsHost = (v, test, label) => { let u; try { u = new URL(v); } catch { u = null; } if (!u || u.protocol !== 'https:' || u.username || u.password || v.length > 400 || !test.test(u.hostname)) throw Error(label + ' link is not valid.'); return u.toString(); };
const PAY = {
  cashapp: { label: 'Cash App', clean: v => { const m = /^\$?([A-Za-z][A-Za-z0-9_]{1,19})$/.exec(v); if (!m) throw Error('Cash App must look like $yourname.'); return '$' + m[1]; }, link: v => 'https://cash.app/' + v },
  venmo: { label: 'Venmo', clean: v => { const m = /^@?([A-Za-z0-9_-]{3,30})$/.exec(v); if (!m) throw Error('Venmo must look like @yourname.'); return '@' + m[1]; }, link: v => 'https://venmo.com/u/' + v.slice(1) },
  paypal: { label: 'PayPal', clean: v => /^[A-Za-z0-9]{3,20}$/.test(v) ? v : httpsHost(v, /(^|\.)paypal\.(me|com)$/i, 'PayPal'), link: v => /^https:/.test(v) ? v : 'https://paypal.me/' + v },
  stripe: { label: 'Stripe', clean: v => httpsHost(v, /(^|\.)stripe\.com$/i, 'Stripe'), link: v => v },
  wise: { label: 'Wise', clean: v => httpsHost(v, /(^|\.)wise\.com$/i, 'Wise'), link: v => v },
  zelle: { label: 'Zelle', clean: v => { if (!/^([^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[A-Za-z]{2,24}|\+?[0-9][0-9 ()-]{6,18})$/.test(v)) throw Error('Zelle must be an email or phone number.'); return v; }, link: null },
  other: { label: 'Other', clean: v => httpsHost(v, /^[^.]+\..+/, 'Other payment'), link: v => v }
};
const cleanPay = b => { const out = {}; b = b && typeof b === 'object' ? b : {}; for (const k of Object.keys(PAY)) { const v = String(b[k] || '').trim(); if (v) out[k] = PAY[k].clean(v); } return out; };
const payList = (m, only) => Object.entries(m || {}).filter(([k]) => PAY[k] && (!only || only.includes(k))).map(([k, v]) => ({ key: k, label: PAY[k].label, text: v, url: PAY[k].link ? PAY[k].link(v) : '' }));
const stats = () => readJ(STATS, {});
const bump = (code, type) => {
  const st = stats(), r = st[code] || (st[code] = { offer_view: 0, overview_view: 0, join_click: 0, pay_click: 0, request: 0, days: {} });
  r[type] = (r[type] || 0) + 1; const day = new Date().toISOString().slice(0, 10), d = r.days[day] || (r.days[day] = {}); d[type] = (d[type] || 0) + 1;
  for (const k of Object.keys(r.days).sort().slice(0, -60)) delete r.days[k];
  fs.writeFileSync(STATS, JSON.stringify(st));
};
const zero = { offer_view: 0, overview_view: 0, join_click: 0, pay_click: 0, request: 0, days: {} };
const hits = new Map(); setInterval(() => hits.clear(), 60000).unref();
const downloads = () => readJ(DLS, []);

// ---------- training lessons + products ----------
const TRAINFILE = path.join(DD, 'training.json'), PRODFILE = path.join(DD, 'products.json');
const DEFAULT_LESSONS = [
  { id: 'mp-welcome', category: 'monthly', monthly: true, title: "Welcome: how to use the monthly plan", minutes: 6, summary: "What the plan is, and a simple routine to follow.", video: '', body: "# What this is\nThe monthly plan is a training library for posting your own ads, by hand, in places that allow it. New material is added over time.\n\n# What it is not\n- It is not a way to earn money without effort.\n- It is not an auto-poster or a bot. You post yourself.\n- It does not promise any result. Results vary and depend on effort.\n\n# A simple routine\n1. Open one lesson and finish it.\n2. Adapt one ad from your starter pack so it sounds like you.\n3. Post it in one place where the rules allow it.\n4. Reply to every comment and message.\n5. Note what happened in your stats.\n\nTip: one good post a day, done by hand, beats fifty rushed ones." },
  { id: 'mp-manual', category: 'monthly', monthly: true, title: "Post by hand: why automation gets accounts banned", minutes: 7, summary: "What the big sites allow and what gets you restricted.", video: '', body: "# The rule of thumb\nMost social sites want posts written by a real person, one at a time. They look for the same message posted again and again, many posts in a short time, and tools that post or message for you.\n\n# What to avoid\n- Auto-posting or scheduling tools that blast the same ad in many groups.\n- Bots that send messages, add friends or comment for you.\n- Copying the same ad word for word into many places.\n- New accounts that only post links.\n\n# What to do instead\n1. Change the first line of every post so it fits the place you are posting.\n2. Spread posts out over the day and the week.\n3. Join and take part in a group before you post anything promotional.\n4. Read each group's rules. If promotion is banned, do not post it.\n\n# If a post is removed\nDo not repost it. Read the rules again, learn from it and move on. Repeating it is what gets accounts closed.\n\nTip: your account is your business. Protect it." },
  { id: 'mp-ideas', category: 'monthly', monthly: true, title: "Ten ad angles you can adapt", minutes: 9, summary: "Ten starting points for writing your own posts.", video: '', body: "# How to use these\nPick one, put it in your own words, and add something from your own experience. Do not copy it word for word.\n\n# The angles\n1. A question your reader is already asking.\n2. A small mistake beginners make, and the fix.\n3. A before and after of a task, not of income.\n4. A three-step how-to.\n5. A short story about why you started.\n6. A myth people believe, and what is true.\n7. A free tool or template you found useful.\n8. A checklist people can save.\n9. A reply to a common objection, such as time or cost.\n10. A thank-you or a lesson from this week.\n\n# Every post needs\n- A clear first line.\n- One idea.\n- One simple next step, such as a reply, a message or a link where links are allowed.\n- A short note that you may earn a commission, when you share a link.\n\nTip: write three posts in one sitting, then post them on different days." },
  { id: 'mp-adapt', category: 'monthly', monthly: true, title: "Adapt one ad for each site", minutes: 8, summary: "Same idea, written the way each place expects.", video: '', body: "# Why you adapt\nEach site has its own style and its own rules. A post that works in one place can get removed in another.\n\n# Quick guide\n- Facebook groups: be helpful first. Check whether links are allowed. Many groups only allow promotion on one day a week.\n- Reddit: most communities ban promotion. Answer questions with real help, and only link where the rules say you can.\n- Instagram and TikTok: use short captions, a clear picture or clip, and your link in your bio, not in every caption.\n- X: keep it short, one idea per post, and take part in conversations.\n- Email and your own pages: you have the most room here, so build this over time.\n\n# Before you post, check\n1. Are links allowed here?\n2. Is promotion allowed, and on which days?\n3. Does my post help the reader even if they never click?\n\nTip: keep a small note of each place's rules so you do not have to look them up again." },
  { id: 'mp-email', category: 'monthly', monthly: true, title: "Start a simple email list", minutes: 9, summary: "Get permission, keep it simple, and send useful messages.", video: '', body: "# Why email\nEmail belongs to you. A site can close your account, but your list stays with you.\n\n# Get permission\n- Only add people who asked to be on your list.\n- Say clearly what they will get and how often.\n- Include a working unsubscribe link in every email.\n- Include your mailing address if your email service asks for it. Most do.\n\n# A simple start\n1. Choose a free or low-cost email service.\n2. Make one sign-up page with one clear promise.\n3. Send a short welcome email the same day someone joins.\n4. Send one helpful email a week. Offer something only now and then.\n\n# Do not\n- Buy lists.\n- Add people who did not ask.\n- Hide the unsubscribe link.\n\nTip: help first, offer second." },
  { id: 'mp-track', category: 'monthly', monthly: true, title: "See what is working", minutes: 6, summary: "Use your stats so you can do more of what works.", video: '', body: "# Use your numbers\nYour Stats page shows how many people open your pages and click your links.\n\n# A weekly check\n1. Write down where you posted this week.\n2. Look at your page views and clicks.\n3. Find the one post that did best.\n4. Do more like it next week, and drop what did nothing.\n\n# Keep it fair\nA slow week is normal. Do not judge your results after a few days.\n\nTip: change one thing at a time, so you know what made the difference." },
  { id: 'mp-honest', category: 'monthly', monthly: true, title: "Stay honest and stay out of trouble", minutes: 7, summary: "Disclosures, claims and the rules that protect you.", video: '', body: "# Say that you may earn a commission\nWhenever you share a link where you may earn, say so clearly in the post. Put it where people will see it, not hidden at the bottom.\n\n# Claims\n- Do not promise income, results or a deadline.\n- Do not show earnings that are not typical, unless you also say what is typical.\n- Do not describe things the product does not do.\n\n# Other people's rules\n- Follow each site's terms.\n- Do not message people who did not ask to hear from you.\n- Respect group rules and moderators.\n\n# Records\nKeep a simple note of where you posted and what you said, in case a question comes up later.\n\nTip: if you would not say it to someone's face, do not post it." },
  { id: 'mp-routine', category: 'monthly', monthly: true, title: "Your 30-minute daily routine", minutes: 5, summary: "A small habit you can keep up every day.", video: '', body: "# The routine\n1. 5 minutes: read and reply to messages and comments.\n2. 10 minutes: write one post in your own words.\n3. 10 minutes: post it where the rules allow, and take part in two conversations.\n4. 5 minutes: write down what you did.\n\n# Weekly\n- Check your stats.\n- Finish one lesson.\n- Update your notes on each place's rules.\n\n# Keep going\nSteady effort over weeks matters more than one big push. Results vary, and no income is guaranteed.\n\nTip: pick a time of day and keep it." },
  { id: 'ads', category: 'ads', starter: true, title: 'Use your copy-and-paste ads', minutes: 5, summary: 'How to post your starter ads the right way.', video: '', body: '# What you got\nA set of ads you can copy and paste. Open Starter downloads to get them.\n\n# How to use them\n1. Pick one ad.\n2. Change the first line so it sounds like you.\n3. Post it where links are allowed.\n4. Reply to every comment and message.\n\n# Keep it honest\nDo not promise income. Say what the offer is and that results vary.\n\nTip: Post one ad a day for a week and see which one gets replies.' },
  { id: 'ads-setup', category: 'ads', starter: true, title: 'Set up before you post: free tools', minutes: 6, summary: 'Free sites to make your ads, link and email list.', video: '', body: '# Make your graphics\n- Canva: https://www.canva.com. Free templates for posts, stories and banners. Search for social media post and change the text.\n\n# One clean link\n- Linktree: https://linktr.ee. A free page that holds your links in one place for your bio.\n- Bitly: https://bitly.com. Shortens a long link so it is easy to share and to see clicks.\n- Always test your link in a private window before you post it.\n\n# Collect emails (free plans)\n- MailerLite: https://www.mailerlite.com\n- Brevo: https://www.brevo.com\nBoth have a free plan. Only email people who agreed to hear from you.\n\n# Your checklist\n1. Make three pictures in Canva.\n2. Create your Linktree and add your starter or sales link.\n3. Test every link.\n\nTip: Free plans change. Check the current limits on each site before you rely on it.' },
  { id: 'ads-social', category: 'ads', starter: true, title: 'Social media: where to post and how', minutes: 9, summary: 'Step-by-step for the biggest free platforms.', video: '', body: '# Facebook: https://www.facebook.com\n1. Make a simple Page for your business so you are not only posting from your personal profile.\n2. Join groups about marketing, side businesses or your own interests. Read each group rules before posting.\n3. Post helpful content first. Share your link only where the rules allow it.\n\n# Instagram: https://www.instagram.com\n1. Put your Linktree in your bio.\n2. Post short Reels and carousels with one tip each.\n3. Use stories to show what you are doing and invite people to message you.\n\n# TikTok: https://www.tiktok.com\nMake short videos that teach one small thing. End each video by telling people to check your bio link.\n\n# YouTube Shorts: https://www.youtube.com\nShort vertical videos get found by search. Add your link in the description.\n\n# Pinterest: https://www.pinterest.com\nPins last for months. Make pins in Canva and link them to your page.\n\n# LinkedIn: https://www.linkedin.com\nGood for talking to people who run businesses. Share what you learn, not only offers.\n\n# X: https://x.com\nShort posts and replies. Join conversations before you promote.\n\nTip: Pick two platforms and post there every day for two weeks before you add another.' },
  { id: 'ads-communities', category: 'ads', starter: true, title: 'Groups, forums and question sites', minutes: 7, summary: 'Where people are already asking for help.', video: '', body: '# Where to look\n- Reddit: https://www.reddit.com. Find communities about side businesses and marketing. Many ban promotion. Read the rules on the right of each community, and give useful answers first.\n- Quora: https://www.quora.com. Search questions about making money online, advertising and small business. Write an honest answer and mention your link only when it fits the question.\n- Facebook Groups: https://www.facebook.com/groups. Search for marketing and entrepreneur groups. Look for a promo day or a pinned post that says where links are allowed.\n- LinkedIn Groups: https://www.linkedin.com. Search groups in your area of interest.\n- Medium: https://medium.com. Write a short article about what you learned. It can be found through search for a long time.\n\n# How to do it right\n1. Spend a week answering questions without a link.\n2. Then share your link only where it is allowed or when someone asks.\n3. Never post the same message in many places at once.\n\nTip: People trust helpful answers. A good answer brings more clicks than an ad.' },
  { id: 'ads-classifieds', category: 'ads', starter: true, title: 'Classified ad and local listing sites', minutes: 7, summary: 'Free listing sites and the rules that keep you from being banned.', video: '', body: '# Sites people use\n- Craigslist: https://www.craigslist.org\n- OfferUp: https://offerup.com\n- Facebook Marketplace: https://www.facebook.com/marketplace\n- Locanto: https://www.locanto.com\nThese are best for local goods and services. Some do not allow offers about earning money or recruiting. Read each site terms before you post.\n\n# What to post\n- A clear title that says what you are sharing.\n- A short, honest description and your link.\n- One post per city and category. Do not repost the same ad over and over.\n\n# What gets you banned\n- Posting the same ad many times\n- Putting an income promise in the title\n- Using the wrong category\n\n# Be careful\nMeet people in public places, never accept gift cards or overpayment checks, and never send money to someone you do not know.\n\nTip: Classifieds change fast. If a site stops working for you, move your time to another place.' },
  { id: 'ads-write', category: 'ads', starter: true, title: 'Write an ad that gets replies', minutes: 8, summary: 'A formula you can use with the ads in your pack.', video: '', body: '# The four-line ad\n1. Hook: one line about a problem your reader has.\n2. Offer: what you are sharing, in plain words.\n3. Honest detail: one true fact. No income promises.\n4. Next step: tell them to message you or tap the link.\n\n# Example\nWant ready-made ads you can post today? I use a simple pack of copy and paste ads and short training. Message me and I will send the link. Results vary and depend on your effort.\n\n# Make it yours\n- Change the first line of every pack ad so it sounds like you.\n- Use your own photo and your own words.\n- Make two versions and keep the one that gets more replies.\n\nTip: Never promise income or a result. Say that results vary.' },
  { id: 'ads-plan', category: 'ads', starter: true, title: 'Your 7-day posting plan', minutes: 5, summary: 'What to post each day for your first week.', video: '', body: '# A simple week\n1. Day 1: set up your tools and post one ad. Answer every reply.\n2. Day 2: share one tip from the training.\n3. Day 3: post a different ad on a second platform.\n4. Day 4: message ten people who showed interest.\n5. Day 5: answer five questions in a group or on Quora.\n6. Day 6: post a short video or a Canva picture.\n7. Day 7: look at which post got the most replies and repeat it.\n\n# Keep a simple log\nWrite the date, the place, the ad, and how many clicks or replies you got.\n\nTip: A small daily routine beats one big push.' },
  { id: 'ads-rules', category: 'ads', starter: true, title: 'Advertising rules: stay honest and keep your accounts safe', minutes: 8, summary: 'What to say, what never to say, and how to avoid bans.', video: '', body: '# Say\n- That you may earn a commission if someone buys through your link.\n- What the product actually includes.\n- That results vary and depend on effort.\n\n# Never say\n- That income is guaranteed.\n- Made-up numbers, fake testimonials or fake urgency.\n- That someone must recruit others to earn.\n\n# Read the rules\n- Meta advertising standards: https://transparency.meta.com/policies/ad-standards. Meta restricts ads that promise quick or unrealistic income.\n- FTC guide to disclosing that you earn a commission: https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers\n\n# Keep your accounts safe\nFollow each platform rules, do not spam, and stop posting where you are asked to stop.\n\nTip: If you would be uncomfortable explaining your ad to the platform, do not post it.' },
  { id: 'em-basics', category: 'email', title: 'Email marketing basics: why your list matters', minutes: 6, summary: 'What email does that social media cannot.', video: '', body: '# Your list is an asset you own\nSocial accounts can be restricted or lost. An email list is a group of people who asked to hear from you, and you keep it.\n\n# How it fits your business\n1. You advertise and share your free sample page.\n2. People sign up and agree to hear from you.\n3. You send helpful emails.\n4. Some people buy the starter pack or take your other offers.\n\n# What email is not\n- It is not a way to send to anyone you can find.\n- It is not a place for income promises.\n- It is not a get-rich-quick tool. It builds trust over weeks.\n\n# What you need\n- A free sample page (your link is in My leads).\n- An autoresponder such as systeme.io https://systeme.io, MailerLite https://www.mailerlite.com or Brevo https://www.brevo.com.\n- One useful email every week.\n\nTip: Ten people who trust you are worth more than a thousand who never open your email.' },
  { id: 'em-leadmagnet', category: 'email', title: 'Pick a free sample people actually want', minutes: 6, summary: 'The free gift that gets people to sign up.', video: '', body: '# What makes a good free sample\n- It solves one small problem fast.\n- It is easy to use in ten minutes.\n- It matches what you sell next, so the right people sign up.\n\n# Ideas for your business\n- A set of five ready-to-post ads\n- A one-page posting checklist\n- A seven-day posting plan\n- A short tip sheet on writing ads that get replies\n\n# How to deliver it\nPaste a share link to the file in your free sample page settings, or ask the owner to set one for everyone. Use Google Drive or Dropbox and set the file so anyone with the link can view it.\n\n# Keep it honest\nDescribe what is really inside. Never promise income or results.\n\nTip: Open your own free sample page in a private window and sign up like a stranger. Check that the download works.' },
  { id: 'em-capture', category: 'email', title: 'Get leads from your free sample page', minutes: 8, summary: 'Share your page, collect leads and export them.', video: '', body: '# How it works\n1. Open My leads and copy your free sample page link.\n2. Share it in your posts, bio, groups where links are allowed and messages.\n3. People enter their name and email and tick the consent box.\n4. They appear in My leads.\n5. Press Export CSV and import the file into your autoresponder.\n6. Your autoresponder sends the welcome emails and handles unsubscribes.\n\n# Where to put your link\n- Your Instagram or TikTok bio (a Linktree page works well)\n- The end of your posts and videos\n- Your Facebook page\n- Replies to people who ask for tips\n\n# Check every week\nExport your new leads once a week and import only the new ones.\n\nTip: A person who signs up is a warm lead. Welcome them within a day.' },
  { id: 'em-tools', category: 'email', title: 'Set up your autoresponder', minutes: 9, summary: 'Pick a tool, import your leads and send your first email.', video: '', body: '# Pick one tool and stay with it\n- systeme.io https://systeme.io has a free plan with funnels and email.\n- MailerLite https://www.mailerlite.com has a free plan for a small list.\n- Brevo https://www.brevo.com has a free plan with a daily sending limit.\nFree plans and their limits change. Check the current limits on the tool site before you choose.\n\n# Set it up\n1. Create a free account.\n2. Add your sender name and a real sender email address. The tool will ask you to verify it. Follow its steps.\n3. Add your mailing address in the account settings. Every email must show it.\n4. Import your CSV from My leads. Choose only the Name and Email columns.\n5. Add a tag such as Free sample so you know where they came from.\n\n# Send a test\nSend the first email to yourself and open it on your phone.\n\nTip: Use an address you read every day. Replies from your leads are sales chances.' },
  { id: 'em-rules', category: 'email', title: 'Email rules you must follow', minutes: 8, summary: 'Consent, unsubscribe and honesty rules that keep you safe.', video: '', body: '# The basics\n- Only email people who signed up and agreed.\n- Every email needs a working unsubscribe link.\n- Every email needs your real mailing address.\n- Remove people who unsubscribe quickly. The law in the United States gives you 10 business days at most.\n- Never use a misleading subject line.\n- Say clearly when an email is an offer.\n- Do not promise income or results.\n\n# Read the official guide\n- FTC CAN-SPAM guide: https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business\n- FTC guide to disclosing that you earn a commission: https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers\n\n# If you email people outside the United States\nOther countries can have stricter consent rules. Ask your autoresponder help center, or a professional, before you email them.\n\n# Never do this\n- Buy or rent email lists.\n- Add people because they commented or messaged you once.\n- Re-import someone who unsubscribed.\n\nTip: When in doubt, do not send. A smaller honest list beats a large risky one.' },
  { id: 'em-welcome', category: 'email', title: 'Write your welcome email', minutes: 7, summary: 'The first email people get after they sign up.', video: '', body: '# What it does\nIt delivers the free sample, says who you are and sets expectations.\n\n# A simple template\nSubject: Your free sample is inside\n\nHi FIRSTNAME,\n\nThank you for signing up. Here is your free sample: [your download link]\n\nI am NAME. I share simple ways to get your ads in front of people. Over the next few days I will send you a few short, helpful emails.\n\nReply and tell me what you are working on. I read every reply.\n\nNAME\n[your mailing address]\nUnsubscribe link (your tool adds this)\n\n# Tips\n- Use their first name only if your tool fills it in correctly. Send a test.\n- Keep it under 150 words.\n- Ask one question so they reply.\n\nTip: A reply tells email providers that people want your emails.' },
  { id: 'em-sequence', category: 'email', title: 'Your 5-email welcome sequence', minutes: 10, summary: 'Five emails that help first and offer second.', video: '', body: '# The plan\nSend one email a day for five days, then one a week.\n\n# Email 1: Deliver and welcome\nGive the free sample and say who you are. Ask a question.\n\n# Email 2: One useful tip\nTeach one thing from your training, such as how to write the first line of an ad.\n\n# Email 3: A short true story\nShare what you tried, what worked and what did not. Keep it honest.\n\n# Email 4: The starter pack\nExplain what the starter pack includes and the price. Say that all sales are final and results vary. Add your starter page link.\n\n# Email 5: Questions and a reminder\nAnswer the questions people ask. Remind them of the starter pack and add the Copy And Paste Ads recommendation with a note that you may earn a commission.\n\n# Every email\n- A clear subject\n- One link and one action\n- Your mailing address and an unsubscribe link\n\nTip: Write all five in one sitting, load them into your autoresponder and let it run.' },
  { id: 'em-subject', category: 'email', title: 'Subject lines and when to send', minutes: 6, summary: 'Get your emails opened without tricks.', video: '', body: '# Good subject lines\n- Say what is inside: Your 7-day posting plan\n- Ask a real question: Where do you post your ads?\n- Keep them short enough to read on a phone\n\n# Do not\n- Use fake urgency such as Last chance when it is not\n- Write Re: or Fwd: when it is not a reply\n- Use ALL CAPS or many symbols\n- Promise income\n\n# When to send\nTry one fixed day and time each week and keep it. Test one change at a time, such as morning against evening, and keep the one that works better.\n\nTip: Open numbers are less exact than they used to be, because some email apps load emails automatically. Watch clicks and replies too.' },
  { id: 'em-weekly', category: 'email', title: 'Weekly emails people want to read', minutes: 7, summary: 'What to send after the welcome sequence.', video: '', body: '# A simple weekly email\n1. A short tip people can use today\n2. One link to a post, lesson or your page\n3. One question to start a reply\n\n# Content ideas\n- One mistake to avoid when writing an ad\n- A before and after of an ad rewrite\n- An answer to a question a subscriber asked\n- A tool you use and why, with a note if you may earn a commission\n\n# How often\nOnce a week is enough. Do not go quiet for months and then send an offer. People forget who you are.\n\n# Offers\nMake about one email in four an offer. The rest should help.\n\nTip: Keep a running list of questions people ask you. Each one is an email.' },
  { id: 'em-numbers', category: 'email', title: 'Read your numbers and keep your list clean', minutes: 7, summary: 'What to watch and what to fix.', video: '', body: '# What to watch\n- Clicks: how many people used your link\n- Replies: the best sign that people care\n- Unsubscribes: normal, and a good thing to see because they leave on their own\n- Spam complaints: keep these as close to zero as you can\n\n# What to do\n- If few people click, make the email shorter and give one clear link.\n- If many people unsubscribe after an offer, send more helpful emails first.\n- If you get complaints, stop and check how those people joined.\n\n# Keep the list clean\n- Remove addresses that bounce.\n- After several months of no opens or clicks, send a short Do you still want these emails message, and remove those who do not answer.\n- Never re-import people who unsubscribed.\n\nTip: A smaller list that opens and replies is worth more than a big list that does not.' },
  { id: 'em-followup', category: 'email', title: 'Turn replies into starter pack sales', minutes: 7, summary: 'Talk to people one to one, honestly.', video: '', body: '# Reply fast\nWhen someone replies, answer within a day. Use your normal email for one-to-one replies. Do not use it for sending to your whole list.\n\n# Have a real conversation\n1. Thank them.\n2. Ask what they want to achieve.\n3. Say how the starter pack could help, if it does.\n4. Send your starter page link.\n\n# Be clear about payment\nTell them they pay you directly, the price, that all sales are final and that the pack opens after you confirm the payment. Then confirm it quickly in People who paid me.\n\n# If it is not a fit\nSay so. An honest no builds more trust than a sale that goes wrong.\n\nTip: Write short replies that sound like you. People can tell when a message is copied.' },
  { id: 'ads-paid', category: 'ads', title: 'Paid ads on a small budget', minutes: 9, summary: 'How to test paid traffic without losing money.', video: '', body: '# Places to start\n- Meta Ads Manager: https://www.facebook.com/business/tools/ads-manager for Facebook and Instagram.\n- Google Ads: https://ads.google.com\n- TikTok Ads: https://ads.tiktok.com\n- Pinterest Ads: https://ads.pinterest.com\n\n# Before you spend\n1. Read the policy of the platform. Ads about making money are often restricted.\n2. Start only after your free posts get replies.\n3. Use a daily budget you can afford to lose.\n\n# Test one thing at a time\n1. Run two versions of one ad.\n2. Change only the headline.\n3. Keep the one with more clicks.\n\n# Track every dollar\nWrite down what you spent and what you earned. Stop any ad that does not pay back after a fair test.\n\nTip: Do not pay for traffic until you can explain your offer in one honest sentence.' },
  { id: 'ads-track', category: 'ads', title: 'Track your results and follow up', minutes: 6, summary: 'Use your stats and a weekly routine to improve.', video: '', body: '# Use your stats\nOpen Stats to see visits and clicks on each of your links. Compare them with the replies you got.\n\n# Follow up\nMessage people who showed interest within a day. Answer their questions and never pressure them.\n\n# Weekly review\n1. What got the most clicks?\n2. Which place brought real replies?\n3. What will you drop this week?\n4. What one new thing will you try?\n\nTip: Small steady improvements beat big one-time pushes.' },
  { id: 'aff-basics', category: 'affiliate', title: 'How affiliate marketing works', minutes: 6, summary: 'Links, commissions and who pays whom.', video: '', body: '# The simple version\n1. A company has a product and an affiliate program.\n2. You get a personal link.\n3. When someone buys through your link, the company pays you a commission.\n\n# What you do\nYou introduce people to a product you believe in. You do not handle the product, the payment or the support. The company does.\n\n# What you need\n- A link from the affiliate program\n- A way to reach people, such as social posts, a free sample page and email\n- Honest explanations of what the product is\n\n# What to expect\nCommissions depend on real sales. Results vary and take time. Nobody can promise you income.\n\nTip: Start with one product and learn it well before you add another.' },
  { id: 'aff-disclose', category: 'affiliate', title: 'Tell people you earn a commission', minutes: 6, summary: 'Disclosure keeps you honest and compliant.', video: '', body: '# Why it matters\nPeople deserve to know when you may earn money from a recommendation. Platforms and regulators expect it.\n\n# How to do it\n- Say it plainly near the link: I may earn a commission if you join through my link.\n- Put it before the link, not hidden at the bottom.\n- Use the same words in posts, videos and emails.\n- On videos, say it out loud as well as writing it.\n\n# Read the official guide\nFTC guide to disclosures: https://www.ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers\n\n# Never\n- Pretend you are not an affiliate\n- Post a fake review or a fake result\n- Hide the disclosure in a long list of hashtags\n\nTip: A clear disclosure builds trust. People usually respect honesty.' },
  { id: 'aff-capa', category: 'affiliate', title: 'Promote Copy And Paste Ads honestly', minutes: 8, summary: 'Use your overview page and your own link.', video: '', body: '# Your setup\n1. Open My links and save your own Copy And Paste Ads affiliate link.\n2. Share your overview page. It carries your link, and it shows your disclosure line.\n3. Share your free sample page to build your list, then mention the offer in your emails.\n\n# What to say\n- What Copy And Paste Ads is, in plain words\n- Who it is for and who it is not for\n- That you may earn a commission\n- That results vary and depend on effort\n\n# What not to say\n- That anyone will make a certain amount\n- That it is easy money\n- Anything you cannot show or prove\n\nTip: Use the product yourself first so you can describe it from real experience.' },
  { id: 'aff-choose', category: 'affiliate', title: 'Choose offers you can stand behind', minutes: 6, summary: 'How to decide what to promote.', video: '', body: '# Ask these questions\n1. Would I use this myself?\n2. Is the price clear and fair for what it includes?\n3. Does the company state its terms and refund rules?\n4. Is the commission paid by a system I can see?\n5. Can I describe it without exaggerating?\n\n# Warning signs\n- Promises of fast or guaranteed income\n- No clear description of what you get\n- Pressure to recruit other people to earn\n- A company you cannot find any information about\n\n# Keep your list short\nTwo or three offers you know well beat twenty you barely understand.\n\nTip: Keep a note of why you chose each offer. You will use it in your posts.' },
  { id: 'aff-content', category: 'affiliate', title: 'Content that sells without hype', minutes: 8, summary: 'Reviews, how-tos and stories people trust.', video: '', body: '# Content types that work\n- How-to posts: show one thing the product helps with\n- Honest reviews: what you liked, what you did not, and who it suits\n- Comparisons: two options and when to pick each\n- Your own story: what you tried and what happened\n\n# A simple structure\n1. The problem\n2. What you tried\n3. What you used and how\n4. The honest result\n5. Your link with the disclosure\n\n# Where to post it\nUse your social profiles, short videos, your free sample page and your weekly email. The Advertising course shows where to find people.\n\nTip: One honest post a day beats a flashy one a month.' },
  { id: 'aff-track', category: 'affiliate', title: 'Track clicks and learn what works', minutes: 7, summary: 'Use your Stats and short links to improve.', video: '', body: '# What to track\n- Visits to your pages\n- Clicks on your join and payment buttons\n- Leads on your free sample page\n- Replies and sales\n\n# Where to look\n- Open Stats in your back office for visits and clicks on your own links.\n- Use a short link tool such as Bitly https://bitly.com to see clicks from each place you post.\n- Keep a simple log: date, place, post and result.\n\n# Make decisions\nEach week keep the one thing that worked best, stop the one that did not and try one new idea.\n\nTip: Do not judge a post after one day. Give each idea a fair test of a week or two.' },
  { id: 'aff-mistakes', category: 'affiliate', title: 'Common mistakes and how to avoid them', minutes: 6, summary: 'Learn from what trips up most beginners.', video: '', body: '# Mistakes\n1. Promising income or results\n2. Forgetting the commission disclosure\n3. Posting only links and never helping\n4. Spamming groups and getting removed\n5. Promoting too many things at once\n6. Giving up after a few days\n\n# What to do instead\n- Be clear that results vary.\n- Disclose every time.\n- Share useful tips first and links second.\n- Read each group rules before you post.\n- Pick one offer and stay with it.\n- Keep a daily routine for a month before you judge it.\n\nTip: Consistency and honesty beat clever tricks.' },
  { id: 'upgradeinfo', starter: true, title: 'What the full upgrade adds', minutes: 3, summary: 'See what changes when you upgrade.', video: '', body: '# The full back office\nYour own links to the sales pages, your own payment buttons, all training and products, and stats.\n\n# How the upgrade works\nOpen Upgrade in the menu. You pay your sponsor the referral amount and the owner the administration fee, then send both references.\n\nTip: Upgrade when you are ready to share your own link.' },
  { id: 'welcome', title: 'Welcome: how your back office works', minutes: 4, summary: 'A quick tour of what you can do and in what order.', video: '', body: '# What you have\nYour back office gives you your own links to the owner\'s sales pages, your own payment buttons, bonus downloads and simple stats.\n\n# The order to follow\n1. Add at least one payment method.\n2. Save your own CAPA affiliate link.\n3. Share your links.\n4. When someone pays you, confirm it and unlock them.\n\nTip: Do the lessons in order. Each one takes a few minutes.' },
  { id: 'payments', title: 'Set up your payment buttons', minutes: 5, summary: 'Add the ways people can pay you directly.', video: '', body: '# Why this matters\nWhen someone uses your link, they pay you directly. They see only the methods you add.\n\n# Steps\n1. Open My payments.\n2. Fill in the methods you actually use, such as Cash App, Venmo, PayPal, Stripe, Wise or Zelle.\n3. Save, then use the link builder to choose which buttons show.\n\nTip: Only add accounts you own and check regularly. Check your handle spelling twice.' },
  { id: 'page', title: 'Set your links', minutes: 4, summary: 'Save your affiliate link and find the pages you share.', video: '', body: '# What you can change\nYour own CAPA affiliate link. The Copy And Paste Ads page sends people to it.\n\n# What stays the same\nThe wording, prices and terms on every page are set by the owner, so everyone shares the same professional message.\n\n# Your links\nOpen My links to copy your starter, sales and overview links. Each one carries your name so payments go to you.\n\nTip: Open each link yourself and check it before you share it.' },
  { id: 'share', title: 'Share your link the right way', minutes: 5, summary: 'Where to share, and what to say.', video: '', body: '# Share honestly\n- Say who you are and that you may earn a commission.\n- Describe what the offer actually includes.\n- Never promise income, results or a deadline you cannot keep.\n\n# Where to share\n- Direct messages to people who asked for it\n- Your own posts and groups where links are allowed\n- Email to people who agreed to hear from you\n\nTip: Always read the rules of a group or site before you post a link.' },
  { id: 'unlock', title: 'When someone pays you: confirm the referral payment', minutes: 4, summary: 'How the two payments work and what you confirm.', video: '', body: '# How buyers pay\nA buyer makes two payments: the referral amount goes directly to you, and the administration fee goes to the owner. They are unlocked only when both are confirmed.\n\n# Your part\n1. Open your payment app and find the payment.\n2. Check the amount and the reference the buyer sent.\n3. Only then open People who paid me and press Confirm referral payment.\n\n# What happens next\nThe owner confirms the administration fee. When both are confirmed, your buyer is unlocked automatically. You cannot unlock a buyer on your own.\n\n# If something looks wrong\nPress Decline, or leave the request waiting.\n\nTip: Never confirm based on a screenshot alone. Check your own account.' },
  { id: 'compliance', title: 'Stay professional: claims, refunds and records', minutes: 6, summary: 'Simple habits that protect you and your buyers.', video: '', body: '# Claims\nDo not guarantee income. Say that results vary and depend on effort.\n\n# Refunds and disputes\nAgree on your refund approach before you take payment and be clear about it when someone asks.\n\n# Records\nKeep your payment confirmations and the references your buyers send. They help if there is ever a question.\n\nTip: When in doubt, be clear and be kind.' }
];
// Courses (categories) the lessons are grouped into. The owner can rename, reorder, add and remove them.
const CATFILE = path.join(DD, 'categories.json');
const DEFAULT_CATS = [{ id: 'start', name: 'Getting started' }, { id: 'ads', name: 'Advertising' }, { id: 'email', name: 'Email marketing' }, { id: 'affiliate', name: 'Affiliate marketing' }, { id: 'monthly', name: 'Monthly plan' }];
const getCats = () => { const c = readJ(CATFILE, null); return Array.isArray(c) && c.length ? c : DEFAULT_CATS; };
// Lessons saved before categories existed used advertising/email flags.
const normLesson = (x, cats) => { let c = x.category || (x.advertising ? 'ads' : x.email ? 'email' : 'start'); if (!cats.some(k => k.id === c)) c = cats[0].id; const { advertising, email, ...rest } = x; return { ...rest, category: c }; };
const getLessons = () => { const x = readJ(TRAINFILE, null), cats = getCats(); return (Array.isArray(x) ? x : DEFAULT_LESSONS).map(l => normLesson(l, cats)); };
const getProducts = () => readJ(PRODFILE, []);
const ytOk = v => { if (!v) return ''; let u; try { u = new URL(v); } catch { u = null; } if (!u || u.protocol !== 'https:' || !/^(www\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)$/i.test(u.hostname)) throw Error('Video must be a YouTube link.'); return u.toString(); };
const httpsOnly = (v, what, required) => { const t = String(v || '').trim(); if (!t) { if (required) throw Error(what + ' is required.'); return ''; } let u; try { u = new URL(t); } catch { u = null; } if (!u || u.protocol !== 'https:' || u.username || u.password) throw Error(what + ' must be a full https:// link.'); return u.toString(); };
const newId = x => /^[a-z0-9-]{3,40}$/.test(String(x || '')) ? String(x) : crypto.randomUUID();
// Sessions: kept on disk (hashed) so a host that sleeps or restarts does not log everyone out. They last 30 days.
const SESSFILE = path.join(DD, 'sessions.json'), SESS_DAYS = 30, shaT = t => crypto.createHash('sha256').update(String(t || '')).digest('hex');
const tokens = new Map();   // sha256(token) -> { role:'admin' } or { role:'member', code }, plus exp
try { const now = Date.now(); for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(SESSFILE, 'utf8')))) if (v && v.exp > now) tokens.set(k, v); } catch {}
const saveSessions = () => { try { const now = Date.now(); for (const [k, v] of tokens) if (!(v.exp > now)) tokens.delete(k); fs.writeFileSync(SESSFILE, JSON.stringify(Object.fromEntries(tokens))); } catch {} };   // logins are rare, so it is written straight away
const cookie = req => Object.fromEntries(String(req.headers.cookie || '').split(';').map(x => x.trim().split('=')).filter(x => x[0]));
const sess = req => { const v = tokens.get(shaT(cookie(req).sid)); return v && v.exp > Date.now() ? v : null; };
const isAdmin = req => sess(req)?.role === 'admin';
const memberOf = req => { const t = sess(req); return t?.role === 'member' ? loadMembers().find(x => x.code === t.code) || null : null; };
const startSession = (res, info, code = 200, extra = {}) => { const t = crypto.randomBytes(24).toString('hex'); tokens.set(shaT(t), { ...info, exp: Date.now() + SESS_DAYS * 864e5 }); saveSessions(); const secure = res.req && res.req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''; return send(res, code, { ok: true, ...extra }, { 'Set-Cookie': `sid=${t}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESS_DAYS * 86400}${secure}` }); };
const send = (res, code, body, extra = {}) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }); res.end(JSON.stringify(body)); };
const body = (req, max = 200000) => new Promise((ok, no) => { let d = ''; req.on('data', c => { d += c; if (d.length > max) { req.destroy(); no(Error('Too large')); } }); req.on('end', () => { try { ok(JSON.parse(d || '{}')); } catch { no(Error('Bad request')); } }); });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png' };
const AVDIR = path.join(DD, 'avatars');
const saveAvatar = (file, data) => { const mt = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(data || '')); if (!mt) throw Error('Please choose a picture (JPG, PNG or similar).'); const buf = Buffer.from(mt[1], 'base64'); if (buf.length < 200 || buf.length > 150000) throw Error('That picture is too large. Try a smaller one.'); if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) throw Error('That is not a valid picture.'); fs.mkdirSync(AVDIR, { recursive: true }); fs.writeFileSync(path.join(AVDIR, file), buf); };
const avUrl = (file) => { try { return '/avatar/' + file + '?v=' + Math.floor(fs.statSync(path.join(AVDIR, file)).mtimeMs); } catch { return ''; } };
const IMGDIR = path.join(DD, 'pimages');
const IMGSLOT = /^(art|sart|shero|shot|b[1-6]|sb[1-6]|dl-[a-f0-9-]{8,40})$/;
const saveImage = (slot, data) => { const mt = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(data || '')); if (!mt) throw Error('Please choose a picture (JPG, PNG or similar).'); const buf = Buffer.from(mt[1], 'base64'); if (buf.length < 200 || buf.length > 450000) throw Error('That picture is too large. Try a smaller one.'); if (!(buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF)) throw Error('That file is not a picture.'); fs.mkdirSync(IMGDIR, { recursive: true }); fs.writeFileSync(path.join(IMGDIR, slot + '.jpg'), buf); };
const imgUrl = slot => { try { return '/pimg/' + slot + '.jpg?v=' + Math.floor(fs.statSync(path.join(IMGDIR, slot + '.jpg')).mtimeMs); } catch { return ''; } };
let tries = 0; setInterval(() => { tries = 0; }, 60000).unref();

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'); const p = url.pathname;
  try {
    if (p === '/api/offer' && req.method === 'GET') {
      const ref = url.searchParams.get('ref'), mm = CODE.test(String(ref || '')) ? loadMembers().find(x => x.code === ref && x.unlocked) : null;
      const only = String(url.searchParams.get('pay') || '').split(',').map(x => x.trim()).filter(x => PAY[x]);
      const sp = splitSponsor(ref), o = offerFor(ref), ownerPay = readJ(PAYFILE, {}), f = only.length ? only : null;
      const base = { ok: true, offer: o, split: !!sp, referralAmount: o.referralAmount, feeAmount: o.feeAmount, direct: !!sp };
      if (sp) return send(res, 200, { ...base, sponsorName: sp.name, referralPayments: payList(sp.pay, f), feePayments: payList(ownerPay), payments: payList(ownerPay) });
      return send(res, 200, { ...base, payments: payList(ownerPay) });
    }
    if (p === '/api/starter' && req.method === 'GET') {   // public starter page data: pay the sponsor if they have payment buttons, else the owner
      const ref = url.searchParams.get('ref'), sp = splitSponsor(ref), o = offerFor(ref);
      return send(res, 200, { ok: true, starterUrl: '', offer: o, amount: o.starterAmount, sponsorName: sp ? sp.name : '', direct: !!sp, payments: payList(sp ? sp.pay : readJ(PAYFILE, {})) });
    }
    if (p === '/api/login' && req.method === 'POST') {
      if (!PASS) return send(res, 503, { ok: false, error: 'Set ADMIN_PASSWORD before starting the server.' });
      if (++tries > 8) return send(res, 429, { ok: false, error: 'Too many tries. Wait a minute.' });
      const b = await body(req);
      const a = Buffer.from(String(b.password || '')), z = Buffer.from(PASS);
      if (a.length !== z.length || !crypto.timingSafeEqual(a, z)) return send(res, 401, { ok: false, error: 'Wrong password.' });
      return startSession(res, { role: 'admin' });
    }
    if (p === '/api/admin/offer') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      if (req.method === 'GET') return send(res, 200, { ok: true, offer: load(), fields: FIELDS });
      if (req.method === 'POST') {
        const b = await body(req), out = { ...load() };   // fields that are not sent keep their saved value
        for (const f of FIELDS) if (typeof b[f] === 'string') out[f] = b[f].slice(0, 6000);
        for (const f of ['salesVideo', 'artwork', 'starterArtwork', 'starterHeroImage', 'starterShot', 'affiliateLink', 'monthlyUrl', 'monthlyPortalUrl', 'starterUrl', 'captureGiftUrl', 'heroLink']) if (out[f] && !(/^\/pimg\/[a-z0-9-]+\.jpg(\?v=\d+)?$/.test(out[f]) && ['artwork', 'starterArtwork', 'starterHeroImage', 'starterShot'].includes(f))) { try { const u = new URL(out[f]); if (u.protocol !== 'https:') throw 0; } catch { return send(res, 400, { ok: false, error: f + ' must be a full https:// link.' }); } }
        if (out.heroEmail && !EMAILRE.test(out.heroEmail.trim())) return send(res, 400, { ok: false, error: 'The contact email is not valid.' });
        if (out.heroPhone && !PHONERE.test(out.heroPhone.trim())) return send(res, 400, { ok: false, error: 'The contact phone can only use numbers, spaces and + ( ) - .' });
        out.enabled = b.enabled !== false; save(out); return send(res, 200, { ok: true });
      }
    }
    if (p === '/api/request' && req.method === 'POST') {   // "Request Owner upgrade": from the public sales page (creates the buyer's account) or from a member's own tab
      if (++tries > 12) return send(res, 429, { ok: false, error: 'Too many tries. Wait a minute.' });
      const b = await body(req); const reference = String(b.reference || '').trim().slice(0, 200);
      if (reference.length < 3) return send(res, 400, { ok: false, error: 'Please enter your payment reference.' });
      if (b.agreeFinal !== true) return send(res, 400, { ok: false, error: 'Please confirm that you understand direct payments are final and not refundable.' });
      let buyer, sponsor, created = false;
      const kind = b.kind === 'starter' ? 'starter' : 'upgrade';
      if (kind === 'upgrade' && !load().fullUpgradeOn) return send(res, 410, { ok: false, error: 'The $129 full upgrade is not offered right now. The $12/month plan opens the full back office.' });
      const feeRef = String(b.feeReference || '').trim().slice(0, 200);
      { const pre = b.own ? (memberOf(req) || {}).sponsor : b.ref; if (kind === 'upgrade' && splitSponsor(pre) && feeRef.length < 3) return send(res, 400, { ok: false, error: 'Please enter the reference for the administration fee payment too.' }); }
      if (b.own) {
        buyer = memberOf(req); if (!buyer) return send(res, 401, { ok: false, error: 'Please log in.' });
        if (buyer.unlocked || (kind === 'starter' && buyer.starter)) return send(res, 409, { ok: false, error: 'Your account already has this.' });
        sponsor = splitSponsor(buyer.sponsor) ? buyer.sponsor : '';
      } else {
        sponsor = splitSponsor(b.ref) ? b.ref : '';
        try { buyer = newMember(String(b.name || '').trim().slice(0, 60), String(b.email || '').trim().toLowerCase(), String(b.password || ''), sponsor); created = true; }
        catch (e) { return send(res, e.status || 400, { ok: false, error: e.message }); }
      }
      const rows = readReqOrdered();
      if (rows.some(x => x.buyer === buyer.code && x.status !== 'declined' && (x.kind || 'upgrade') === kind)) return send(res, 409, { ok: false, error: 'You already have an upgrade request. See its status on the Owner upgrade tab.' });
      fs.appendFileSync(REQFILE, JSON.stringify({ id: crypto.randomUUID(), status: 'pending', at: new Date().toISOString(), own: !!b.own, buyer: buyer.code, ref: sponsor, reference, kind, agreed_final_at: new Date().toISOString(), split: kind === 'upgrade' && !!sponsor, referral_ok: false, fee_ok: false, fee_reference: kind === 'upgrade' && sponsor ? feeRef : '', name: buyer.name, email: buyer.email }) + '\n');
      bump(sponsor || '_owner', 'request');
      return created ? startSession(res, { role: 'member', code: buyer.code }, 200, { created: true }) : send(res, 200, { ok: true });
    }
    if (p === '/api/member/upgrade' && req.method === 'GET') {
      const m = memberOf(req); if (!m) return send(res, 401, { ok: false, error: 'Please log in.' });
      const sp = splitSponsor(m.sponsor), sp0 = sp, o = load(), ownerPay = readJ(PAYFILE, {});
      return send(res, 200, { ok: true, starterUrl: '', fullOn: !!o.fullUpgradeOn, unlocked: !!m.unlocked, split: !!sp, sponsor: sp ? sp.name : '', direct: !!sp, price: o.price, referralAmount: o.referralAmount, feeAmount: o.feeAmount, terms: o.terms, paymentNote: o.paymentNote, payments: payList(ownerPay), referralPayments: sp ? payList(sp.pay) : [], feePayments: sp ? payList(ownerPay) : [], starter: !!m.starter, starterAmount: o.starterAmount, starterTo: sp0 ? sp0.name : '', starterPayments: payList(sp0 ? sp0.pay : ownerPay), starterReq: (readRequests().find(x => x.buyer === m.code && x.kind === 'starter') || {}).status || '', mine: readRequests().filter(x => x.buyer === m.code && (x.kind || 'upgrade') === 'upgrade').map(x => ({ at: x.at, reference: x.reference, fee_reference: x.fee_reference, split: !!x.split, referral_ok: !!x.referral_ok, fee_ok: !!x.fee_ok, status: x.status })) });
    }
    if (p === '/api/request-confirm' && req.method === 'POST') {   // referral: the sponsor (or owner). fee: the owner. Buyer unlocks when both are confirmed.
      const adm = isAdmin(req), me = memberOf(req);
      if (!adm && !(me && me.unlocked)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req); if (!['referral', 'fee'].includes(b.part)) return send(res, 400, { ok: false, error: 'Invalid part.' });
      const rows = readReqOrdered(), r = rows.find(x => x.id === b.id); if (!r) return send(res, 404, { ok: false, error: 'Request not found.' });
      if (b.part === 'fee' && !adm && r.kind !== 'starter') return send(res, 403, { ok: false, error: 'Only the owner confirms the administration fee.' });
      if (b.part === 'referral' && !adm && r.ref !== me.code) return send(res, 403, { ok: false, error: 'This request is not from your page.' });
      if (r.status === 'declined') return send(res, 409, { ok: false, error: 'This request was declined. Reset it first.' });
      const ok = b.ok !== false;
      if (r.kind === 'starter') {   // single payment: the sponsor (or the owner when there is no sponsor) confirms and the buyer gets the starter pack
        if (!adm && r.ref !== me.code) return send(res, 403, { ok: false, error: 'This request is not from your page.' });
        r.status = ok ? 'approved' : 'pending'; r.fee_ok = ok; writeReq(rows);
        const list = loadMembers(), buyer = list.find(x => x.code === r.buyer);
        if (buyer) { if (ok) { buyer.starter = true; buyer.starter_request = r.id; buyer.starter_at = new Date().toISOString(); } else if (buyer.starter_request === r.id) { buyer.starter = false; delete buyer.starter_request; } saveMembers(list); }
        return send(res, 200, { ok: true, status: r.status });
      }
      if (!r.split && b.part === 'referral') return send(res, 400, { ok: false, error: 'This buyer pays the owner only.' });
      if (r.split) r[b.part === 'fee' ? 'fee_ok' : 'referral_ok'] = ok;
      else r.fee_ok = ok;
      const done = r.split ? (r.referral_ok && r.fee_ok) : r.fee_ok;
      r.status = done ? 'approved' : 'pending'; writeReq(rows);
      if (done) unlockBuyer(r, adm ? 'owner' : me.code); else relockBuyer(r);
      return send(res, 200, { ok: true, status: r.status });
    }
    if (p === '/api/request-status' && req.method === 'POST') {   // the owner, or the sponsor whose page the payment came from
      const adm = isAdmin(req), me = memberOf(req);
      if (!adm && !(me && me.unlocked)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req); if (!['pending', 'approved', 'declined'].includes(b.status)) return send(res, 400, { ok: false, error: 'Invalid status.' });
      const rows = readReqOrdered(), r = rows.find(x => x.id === b.id); if (!r) return send(res, 404, { ok: false, error: 'Request not found.' });
      if (!adm && r.ref !== me.code) return send(res, 403, { ok: false, error: 'This request is not from your page.' });
      if (!adm && b.status === 'approved') return send(res, 403, { ok: false, error: 'Only the owner can unlock directly. Confirm the referral payment instead.' });
      r.status = b.status; if (b.status === 'pending') { r.referral_ok = false; r.fee_ok = false; } writeReq(rows);
      const list = loadMembers(), buyer = list.find(x => x.code === r.buyer);
      if (buyer) {
        if (r.kind === 'starter') { if (b.status === 'approved') { buyer.starter = true; buyer.starter_request = r.id; } else if (buyer.starter_request === r.id) { buyer.starter = false; delete buyer.starter_request; } }
        else if (b.status === 'approved') { buyer.unlocked = true; buyer.unlock_request = r.id; buyer.unlocked_by = adm ? 'owner' : me.code; buyer.unlocked_at = new Date().toISOString(); }
        else if (buyer.unlock_request === r.id) { buyer.unlocked = false; delete buyer.unlock_request; }
        saveMembers(list);
      }
      return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/member-unlock' && req.method === 'POST') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req), list = loadMembers(), m = list.find(x => x.code === b.code); if (!m) return send(res, 404, { ok: false, error: 'Member not found.' });
      m.unlocked = b.unlocked === true; if (m.unlocked) { m.unlocked_by = 'owner'; m.unlocked_at = new Date().toISOString(); delete m.unlock_request; } saveMembers(list); return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/requests' && req.method === 'GET') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      return send(res, 200, { ok: true, requests: readRequests() });
    }
    // ---- capture page (/free): leads are saved under the member whose link was used, and exported as CSV for their autoresponder ----
    if (p === '/api/capture' && req.method === 'GET') {
      const ref = url.searchParams.get('ref'), mm = CODE.test(String(ref || '')) ? loadMembers().find(x => x.code === ref && x.unlocked) : null, o = offerFor(ref);
      return send(res, 200, { ok: true, headline: o.captureHeadline, text: o.captureText, giftTitle: o.captureGiftTitle, hasGift: !!o.captureGiftUrl, host: mm ? mm.name : '', starterRef: mm ? mm.code : '' });
    }
    if (p === '/api/lead' && req.method === 'POST') {
      if (++tries > 20) return send(res, 429, { ok: false, error: 'Too many tries. Wait a minute.' });
      const b = await body(req); if (b.website) return send(res, 200, { ok: true });   // honeypot
      const name = String(b.name || '').trim().slice(0, 60), email = String(b.email || '').trim().toLowerCase().slice(0, 254);
      if (!name) return send(res, 400, { ok: false, error: 'Please enter your name.' });
      if (!EMAILRE.test(email)) return send(res, 400, { ok: false, error: 'Please enter a valid email.' });
      if (b.consent !== true) return send(res, 400, { ok: false, error: 'Please tick the box to agree to receive emails.' });
      const mm = CODE.test(String(b.ref || '')) ? loadMembers().find(x => x.code === b.ref && x.unlocked) : null, ref = mm ? mm.code : '', o = load();
      const leads = readJ(LEADS, []);
      if (!leads.some(x => x.ref === ref && x.email === email)) {
        leads.push({ id: crypto.randomUUID(), at: new Date().toISOString(), ref, name, email, consent: 'I agree to receive the free sample and occasional emails from ' + (mm ? mm.name : 'the site owner') + '. I can unsubscribe at any time.', source: '/free' });
        fs.writeFileSync(LEADS, JSON.stringify(leads));
      }
      return send(res, 200, { ok: true, gift: o.captureGiftUrl ? { title: o.captureGiftTitle, url: o.captureGiftUrl } : null });
    }
    const leadRows = who => readJ(LEADS, []).filter(x => who === null || x.ref === who);
    const csvCell = v => { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const sendCsv = (rows, withRef) => { const head = ['Name', 'Email', 'Date', 'Consent given', 'Source'].concat(withRef ? ['Member code'] : []); const lines = [head.map(csvCell).join(',')].concat(rows.map(x => [x.name, x.email, x.at, x.consent, x.source].concat(withRef ? [x.ref] : []).map(csvCell).join(','))); res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="leads.csv"', 'Cache-Control': 'no-store' }); return res.end(lines.join('\r\n')); };
    if (p === '/api/member/leads' && req.method === 'GET') { const m = needUnlocked(req, res); if (!m) return; return send(res, 200, { ok: true, code: m.code, leads: leadRows(m.code).reverse() }); }
    if (p === '/api/member/leads.csv' && req.method === 'GET') { const m = needUnlocked(req, res); if (!m) return; return sendCsv(leadRows(m.code), false); }
    if (p === '/api/member/leads/delete' && req.method === 'POST') { const m = needUnlocked(req, res); if (!m) return; const b = await body(req); fs.writeFileSync(LEADS, JSON.stringify(readJ(LEADS, []).filter(x => !(x.id === b.id && x.ref === m.code)))); return send(res, 200, { ok: true }); }
    if (p === '/api/admin/leads' && req.method === 'GET') { if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' }); return send(res, 200, { ok: true, leads: leadRows(null).reverse() }); }
    if (p === '/api/admin/leads.csv' && req.method === 'GET') { if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' }); return sendCsv(leadRows(null), true); }
    if (p === '/api/admin/leads/delete' && req.method === 'POST') { if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' }); const b = await body(req); fs.writeFileSync(LEADS, JSON.stringify(readJ(LEADS, []).filter(x => x.id !== b.id))); return send(res, 200, { ok: true }); }
    if (p === '/api/track' && req.method === 'POST') {
      const ip = (req.headers['fly-client-ip'] || req.socket.remoteAddress) || '?'; const n = (hits.get(ip) || 0) + 1; hits.set(ip, n);
      if (n > 60) return send(res, 200, { ok: true });
      const b = await body(req), type = String(b.type || '');
      if (!['offer_view', 'overview_view', 'join_click', 'pay_click'].includes(type)) return send(res, 400, { ok: false });
      const ref = String(b.ref || ''); const code = CODE.test(ref) && loadMembers().some(x => x.code === ref) ? ref : '_owner';
      bump(code, type); return send(res, 200, { ok: true });
    }
    if (p === '/api/member/stats' && req.method === 'GET') {
      const m = needUnlocked(req, res); if (!m) return;
      return send(res, 200, { ok: true, stats: stats()[m.code] || zero });
    }
    if (p === '/api/admin/stats' && req.method === 'GET') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const st = stats(), names = Object.fromEntries(loadMembers().map(x => [x.code, x.name]));
      return send(res, 200, { ok: true, owner: st._owner || zero, members: Object.entries(st).filter(([k]) => k !== '_owner').map(([k, v]) => ({ code: k, name: names[k] || k, ...v })) });
    }
    if (p === '/api/member/pay' || p === '/api/admin/pay') {
      const admin = p.includes('/admin/'); let m = null;
      if (admin) { if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' }); } else { m = needUnlocked(req, res); if (!m) return; }
      const labels = Object.fromEntries(Object.entries(PAY).map(([k, v]) => [k, v.label]));
      if (req.method === 'GET') return send(res, 200, { ok: true, labels, pay: admin ? readJ(PAYFILE, {}) : (m.pay || {}), ownerPay: readJ(PAYFILE, {}) });
      if (req.method === 'POST') {
        const pay = cleanPay(await body(req));
        if (admin) fs.writeFileSync(PAYFILE, JSON.stringify(pay)); else { const list = loadMembers(); list.find(x => x.code === m.code).pay = pay; saveMembers(list); }
        return send(res, 200, { ok: true, pay });
      }
    }
    if (p === '/api/admin/downloads') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      if (req.method === 'GET') return send(res, 200, { ok: true, items: downloads() });
      if (req.method === 'POST') {
        const b = await body(req); if (!Array.isArray(b.items)) return send(res, 400, { ok: false, error: 'Invalid list.' });
        const items = b.items.slice(0, 40).map((x, i) => {
          const title = String(x.title || '').trim().slice(0, 80); if (!title) throw Error('Bonus ' + (i + 1) + ' needs a title.');
          let u; try { u = new URL(String(x.url || '').trim()); } catch { u = null; }
          if (!u || u.protocol !== 'https:' || u.username || u.password) throw Error('Bonus "' + title + '" needs a full https:// download link.');
          const id = /^[a-f0-9-]{8,40}$/.test(String(x.id || '')) ? String(x.id) : crypto.randomUUID(), im = String(x.image || '').trim();
          let image = ''; if (im) { if (new RegExp('^/pimg/dl-' + id + '\\.jpg(\\?v=\\d+)?$').test(im)) image = im; else { try { const iu = new URL(im); if (iu.protocol === 'https:' && !iu.username && !iu.password) image = iu.href; else throw 0; } catch { throw Error('Bonus "' + title + '" has a picture that is not valid.'); } } }
          return { id, title, description: String(x.description || '').trim().slice(0, 300), url: u.toString(), image, starter: x.starter === true };
        });
        fs.writeFileSync(DLS, JSON.stringify(items)); return send(res, 200, { ok: true, items });
      }
    }
    if (p === '/api/member/downloads' && req.method === 'GET') {
      if (isAdmin(req)) return send(res, 200, { ok: true, items: downloads() });
      const m = needAccess(req, res); if (!m) return;
      return send(res, 200, { ok: true, items: tierFilter(m, downloads()) });
    }
    if (p === '/api/admin/training') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      if (req.method === 'GET') return send(res, 200, { ok: true, items: getLessons(), categories: getCats(), custom: Array.isArray(readJ(TRAINFILE, null)) });
      if (req.method === 'POST') {
        const b = await body(req); if (b.reset) { try { fs.unlinkSync(TRAINFILE); } catch {} return send(res, 200, { ok: true, items: getLessons(), categories: getCats() }); }
        if (!Array.isArray(b.items)) return send(res, 400, { ok: false, error: 'Invalid list.' });
        const seen = new Set();
        const items = b.items.slice(0, 60).map((x, i) => {
          const title = String(x.title || '').trim().slice(0, 100); if (!title) throw Error('Lesson ' + (i + 1) + ' needs a title.');
          let id = newId(x.id); while (seen.has(id)) id = crypto.randomUUID(); seen.add(id);
          return { id, title, minutes: Math.max(0, Math.min(180, Number(x.minutes) || 0)) | 0, summary: String(x.summary || '').trim().slice(0, 200), video: ytOk(String(x.video || '').trim()), body: String(x.body || '').slice(0, 8000), starter: x.starter === true, monthly: x.monthly === true, category: (getCats().find(k => k.id === x.category) || getCats()[0]).id };
        });
        fs.writeFileSync(TRAINFILE, JSON.stringify(items)); return send(res, 200, { ok: true, items });
      }
    }
    if (p === '/api/member/training' && req.method === 'GET') {
      const m = needAccess(req, res); if (!m) return;
      const all = getLessons(), its = lessonFilter(m, all), on = monthlyOn(m);
      const locked = on ? [] : all.filter(x => x.monthly).map(x => ({ id: x.id, title: x.title, summary: x.summary, minutes: x.minutes, category: x.category }));
      return send(res, 200, { ok: true, items: its, locked, monthly: { active: on, price: '$12/month', url: load().monthlyUrl || '' }, categories: getCats().filter(k => its.some(l => l.category === k.id) || locked.some(l => l.category === k.id)), done: m.progress || {} });
    }
    if (p === '/api/member/training/done' && req.method === 'POST') {
      const m = needAccess(req, res); if (!m) return;
      const b = await body(req); if (!lessonFilter(m, getLessons()).some(x => x.id === b.id)) return send(res, 404, { ok: false, error: 'Lesson not found.' });
      const list = loadMembers(), me = list.find(x => x.code === m.code); me.progress = { ...(me.progress || {}) };
      if (b.done) me.progress[b.id] = new Date().toISOString(); else delete me.progress[b.id];
      saveMembers(list); return send(res, 200, { ok: true, done: me.progress });
    }
    if (p === '/api/admin/categories') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      if (req.method === 'GET') return send(res, 200, { ok: true, items: getCats() });
      if (req.method === 'POST') {
        const b = await body(req); if (!Array.isArray(b.items) || !b.items.length) return send(res, 400, { ok: false, error: 'Keep at least one course.' });
        const seen = new Set(), items = b.items.slice(0, 12).map((x, i) => {
          const name = String(x.name || '').trim().slice(0, 40); if (!name) throw Error('Course ' + (i + 1) + ' needs a name.');
          let id = /^[a-z0-9-]{2,30}$/.test(String(x.id || '')) ? String(x.id) : slug(name).slice(0, 20) + '-' + crypto.randomBytes(2).toString('hex'); while (seen.has(id)) id += 'x'; seen.add(id); return { id, name };
        });
        fs.writeFileSync(CATFILE, JSON.stringify(items)); return send(res, 200, { ok: true, items });
      }
    }
    if (p === '/api/admin/products') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      if (req.method === 'GET') return send(res, 200, { ok: true, items: getProducts() });
      if (req.method === 'POST') {
        const b = await body(req); if (!Array.isArray(b.items)) return send(res, 400, { ok: false, error: 'Invalid list.' });
        const items = b.items.slice(0, 40).map((x, i) => {
          const title = String(x.title || '').trim().slice(0, 80); if (!title) throw Error('Product ' + (i + 1) + ' needs a title.');
          return { id: newId(x.id), title, description: String(x.description || '').trim().slice(0, 400), image: httpsOnly(x.image, 'Image'), url: httpsOnly(x.url, 'Access link for "' + title + '"', true), button: String(x.button || 'Open').trim().slice(0, 30) || 'Open', starter: x.starter === true };
        });
        fs.writeFileSync(PRODFILE, JSON.stringify(items)); return send(res, 200, { ok: true, items });
      }
    }
    if (p === '/api/member/products' && req.method === 'GET') {
      const m = needAccess(req, res); if (!m) return;
      return send(res, 200, { ok: true, items: tierFilter(m, getProducts()) });
    }
    if (p === '/api/me' && req.method === 'GET') {
      if (isAdmin(req)) return send(res, 200, { ok: true, role: 'admin', photo: avUrl('owner.jpg') });
      const m = memberOf(req); if (!m) return send(res, 200, { ok: true, role: 'none' });
      const sp = m.sponsor ? loadMembers().find(x => x.code === m.sponsor) : null;
      // Login ad: shown on every login until the member has saved their own CAPA link. It points at the owner's CAPA page.
      const o = load(), own = !!(m.unlocked && m.offer && String(m.offer.affiliateLink || '').trim());
      // Banner card: the sponsor's details when they have an unlocked account, otherwise the owner's.
      const spm = m.sponsor ? loadMembers().find(x => x.code === m.sponsor && x.unlocked) : null, pf = (spm && spm.profile) || {};
      const sponsorCard = spm ? { who: 'Your sponsor', photo: avUrl(spm.code + '.jpg'), name: spm.name, business: pf.business || '', email: pf.email || '', phone: pf.phone || '', link: pf.link || '' }
        : { who: 'Your host', photo: avUrl('owner.jpg'), name: o.heroName || 'Site owner', business: o.heroBusiness || '', email: o.heroEmail || '', phone: o.heroPhone || '', link: o.heroLink || '' };
      // Home box: Join CAPA through the sponsor's own saved link (only when the sponsor is unlocked); otherwise the owner's link. https links only.
      const okLink = (v) => { try { const u = new URL(String(v || '')); return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''; } catch { return ''; } };
      const sponsorLink = okLink(spm && spm.offer && spm.offer.affiliateLink) || okLink(o.affiliateLink);
      const capaBox = sponsorLink ? { link: sponsorLink, fromSponsor: !!okLink(spm && spm.offer && spm.offer.affiliateLink), fee: o.feeAmount, referral: o.referralAmount } : null;
      const capa = own ? null : { link: '/overview', title: o.capaAdTitle, text: o.capaAdText, button: o.capaAdButton, needLink: !!m.unlocked };
      // Business card: the sponsor's approved card, otherwise the owner's own card (when the owner filled it in).
      const bizBox = spm && pf.bizApproved && pf.bizLink && pf.business ? { name: pf.business, text: pf.bizText || '', price: pf.bizPrice || '', note: pf.bizNote || '', button: pf.bizButton || '', link: pf.bizLink, who: spm.name }
        : (o.heroBizLink && o.heroBusiness ? { name: o.heroBusiness, text: o.heroBizText || '', price: o.heroBizPrice || '', note: o.heroBizNote || '', button: o.heroBizButton || '', link: o.heroBizLink, who: o.heroName || 'the program owner', owner: true } : null);
      return send(res, 200, { ok: true, role: 'member', name: m.name, email: m.email, code: m.code, unlocked: !!m.unlocked, starter: !!m.starter, sponsor: sp ? sp.name : '', capa, capaBox, bizBox, monthlyPlan: { price: '$12/month', url: okLink(o.monthlyUrl), active: monthlyOn(m), portal: okLink(o.monthlyPortalUrl), via: (m.monthly && m.monthly.via) || '' }, capaStatus: capaState(m).status, monthlyActive: monthlyOn(m), sponsorCard, photo: avUrl(m.code + '.jpg') });
    }
    if (p === '/api/logout' && req.method === 'POST') { tokens.delete(shaT(cookie(req).sid)); saveSessions(); return send(res, 200, { ok: true }, { 'Set-Cookie': 'sid=; Path=/; HttpOnly; Max-Age=0' }); }
    if (p === '/api/member/signup' && req.method === 'POST') {
      if (++tries > 8) return send(res, 429, { ok: false, error: 'Too many tries. Wait a minute.' });
      const b = await body(req);
      try { const m = newMember(String(b.name || '').trim().slice(0, 60), String(b.email || '').trim().toLowerCase(), String(b.password || ''), sponsorOk(b.ref)); return startSession(res, { role: 'member', code: m.code }); }
      catch (e) { return send(res, e.status || 400, { ok: false, error: e.message }); }
    }
    if (p === '/api/member/login' && req.method === 'POST') {
      if (++tries > 8) return send(res, 429, { ok: false, error: 'Too many tries. Wait a minute.' });
      const b = await body(req), m = loadMembers().find(x => x.email === String(b.email || '').trim().toLowerCase());
      if (!m || !okPw(String(b.password || ''), m)) return send(res, 401, { ok: false, error: 'Wrong email or password.' });
      return startSession(res, { role: 'member', code: m.code });
    }
    // ---- sales page pictures (owner only): shrunk to a JPEG in the browser, checked here, served from /pimg/<slot>.jpg ----
    let pm = /^\/pimg\/(art|sart|shero|shot|b[1-6]|sb[1-6]|dl-[a-f0-9-]{8,40})\.jpg$/.exec(p);
    if (pm && req.method === 'GET') { try { const buf = fs.readFileSync(path.join(IMGDIR, pm[1] + '.jpg')); res.writeHead(200, { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=300' }); return res.end(buf); } catch { res.writeHead(404); return res.end('Not found'); } }
    if (p === '/api/admin/image' && req.method === 'POST') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req, 700000);
      if (!IMGSLOT.test(String(b.slot || ''))) return send(res, 400, { ok: false, error: 'Unknown picture spot.' });
      if (b.remove) { try { fs.unlinkSync(path.join(IMGDIR, b.slot + '.jpg')); } catch {} return send(res, 200, { ok: true, url: '' }); }
      try { saveImage(b.slot, b.data); } catch (e) { return send(res, 400, { ok: false, error: e.message }); }
      return send(res, 200, { ok: true, url: imgUrl(b.slot) });
    }
    // ---- profile pictures: the browser shrinks the photo to a small JPEG; the server checks it really is a JPEG and stores it by member code ----
    let am = /^\/avatar\/([a-z0-9-]{3,70}|owner)\.jpg$/.exec(p);
    if (am && req.method === 'GET') { try { const buf = fs.readFileSync(path.join(AVDIR, am[1] + '.jpg')); res.writeHead(200, { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' }); return res.end(buf); } catch { res.writeHead(404); return res.end('Not found'); } }
    if (p === '/api/member/avatar' && req.method === 'POST') {
      const m = memberOf(req); if (!m) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req);
      if (b.remove) { try { fs.unlinkSync(path.join(AVDIR, m.code + '.jpg')); } catch {} return send(res, 200, { ok: true, photo: '' }); }
      try { saveAvatar(m.code + '.jpg', b.data); } catch (e) { return send(res, 400, { ok: false, error: e.message }); }
      return send(res, 200, { ok: true, photo: avUrl(m.code + '.jpg') });
    }
    if (p === '/api/admin/profile') {   // the owner's own profile: shown in the top banner to members who have no sponsor
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const o = load();
      if (req.method === 'GET') return send(res, 200, { ok: true, profile: { name: o.heroName, business: o.heroBusiness, email: o.heroEmail, phone: o.heroPhone, link: o.heroLink, bizLink: o.heroBizLink, bizText: o.heroBizText, bizPrice: o.heroBizPrice, bizNote: o.heroBizNote, bizButton: o.heroBizButton }, photo: avUrl('owner.jpg') });
      if (req.method === 'POST') {
        const b = await body(req), out = { ...o };
        out.heroName = String(b.name || '').trim().slice(0, 60); out.heroBusiness = String(b.business || '').trim().slice(0, 60);
        out.heroEmail = String(b.email || '').trim().slice(0, 254); if (out.heroEmail && !EMAILRE.test(out.heroEmail)) return send(res, 400, { ok: false, error: 'That email is not valid.' });
        out.heroPhone = String(b.phone || '').trim().slice(0, 25); if (out.heroPhone && !PHONERE.test(out.heroPhone)) return send(res, 400, { ok: false, error: 'The phone can only use numbers, spaces and + ( ) - .' });
        out.heroLink = String(b.link || '').trim().slice(0, 300); if (out.heroLink) { try { const u = new URL(out.heroLink); if (u.protocol !== 'https:' || u.username || u.password) throw 0; out.heroLink = u.href; } catch { return send(res, 400, { ok: false, error: 'The message link must be a full https:// link.' }); } }
        out.heroBizText = cleanTxt(b.bizText, 160); out.heroBizPrice = cleanTxt(b.bizPrice, 40); out.heroBizNote = cleanTxt(b.bizNote, 140); out.heroBizButton = cleanTxt(b.bizButton, 30);
        try { out.heroBizLink = cleanHttps(b.bizLink); } catch { return send(res, 400, { ok: false, error: 'The business link must be a full https:// link.' }); }
        save(out); return send(res, 200, { ok: true });
      }
    }
    if (p === '/api/admin/avatar') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      if (req.method === 'GET') return send(res, 200, { ok: true, photo: avUrl('owner.jpg') });
      const b = await body(req);
      if (b.remove) { try { fs.unlinkSync(path.join(AVDIR, 'owner.jpg')); } catch {} return send(res, 200, { ok: true, photo: '' }); }
      try { saveAvatar('owner.jpg', b.data); } catch (e) { return send(res, 400, { ok: false, error: e.message }); }
      return send(res, 200, { ok: true, photo: avUrl('owner.jpg') });
    }
    if (p === '/api/member/profile') {   // what the people you invite see in the banner at the top of the back office
      const m = memberOf(req); if (!m) return send(res, 401, { ok: false, error: 'Please log in.' });
      if (req.method === 'GET') return send(res, 200, { ok: true, name: m.name, profile: m.profile || {}, photo: avUrl(m.code + '.jpg'), bizApproved: !!(m.profile && m.profile.bizApproved) });
      if (req.method === 'POST') {
        const b = await body(req), pr = {};
        pr.business = String(b.business || '').trim().slice(0, 60);
        pr.email = String(b.email || '').trim().toLowerCase().slice(0, 254); if (pr.email && !EMAILRE.test(pr.email)) return send(res, 400, { ok: false, error: 'That email is not valid.' });
        pr.phone = String(b.phone || '').trim().slice(0, 25); if (pr.phone && !PHONERE.test(pr.phone)) return send(res, 400, { ok: false, error: 'The phone can only use numbers, spaces and + ( ) - .' });
        pr.link = String(b.link || '').trim().slice(0, 300); if (pr.link) { try { const u = new URL(pr.link); if (u.protocol !== 'https:' || u.username || u.password) throw 0; pr.link = u.href; } catch { return send(res, 400, { ok: false, error: 'The message link must be a full https:// link.' }); } }
        // Business card for the people you invite: plain text and an https link only; any change needs the owner's approval again.
        pr.bizText = cleanTxt(b.bizText, 160); pr.bizPrice = cleanTxt(b.bizPrice, 40); pr.bizNote = cleanTxt(b.bizNote, 140); pr.bizButton = cleanTxt(b.bizButton, 30);
        try { pr.bizLink = cleanHttps(b.bizLink); } catch { return send(res, 400, { ok: false, error: 'The business link must be a full https:// link.' }); }
        const list = loadMembers(), me = list.find(x => x.code === m.code), old = me.profile || {};
        pr.bizApproved = !!old.bizApproved && ['bizLink', 'bizText', 'bizPrice', 'bizNote', 'bizButton', 'business'].every(k => (old[k] || '') === (pr[k] || ''));
        me.profile = pr; saveMembers(list); return send(res, 200, { ok: true, bizApproved: pr.bizApproved });
      }
    }
    if (p === '/capa-confirm' && req.method === 'GET') { res.writeHead(302, { Location: '/?capa=' + encodeURIComponent(url.searchParams.get('t') || '') + '#home' }); return res.end(); }
    if (p === '/api/member/capa/link' && req.method === 'POST') {   // the sponsor makes a one-time confirm link for one person they referred
      const m = needUnlocked(req, res); if (!m) return;
      const b = await body(req), list = loadMembers(), t = list.find(x => x.code === String(b.code || ''));
      if (!t || t.sponsor !== m.code) return send(res, 404, { ok: false, error: 'You can only make a link for someone you referred.' });
      if (capaState(t).status === 'confirmed') return send(res, 400, { ok: false, error: 'That person is already unlocked.' });
      return send(res, 200, { ok: true, path: '/capa-confirm?t=' + makeCapaLink(t.code, m.code), days: CAPA_LINK_DAYS });
    }
    if (p === '/webhooks/monthly' && req.method === 'POST') {   // generic signed JSON: X-Signature = hex HMAC-SHA256 of the raw body with MONTHLY_WEBHOOK_SECRET
      const secret = process.env.MONTHLY_WEBHOOK_SECRET; if (!secret) return send(res, 503, { ok: false, error: 'This webhook is not set up.' });
      const raw = await rawBody(req), sig = String(req.headers['x-signature'] || '').replace(/^sha256=/i, '');
      if (!safeEq(sig, hmacHex(secret, raw))) return send(res, 401, { ok: false, error: 'Bad signature.' });
      let b; try { b = JSON.parse(raw.toString('utf8')); } catch { return send(res, 400, { ok: false, error: 'Bad JSON.' }); }
      if (!['payment_succeeded', 'payment_failed', 'canceled', 'refunded'].includes(b.type)) return send(res, 200, { ok: true, ignored: 'unknown type' });
      return send(res, 200, applyMonthlyEvent({ id: String(b.id || '').slice(0, 100), type: b.type, email: b.email, code: b.code, customer: b.customer, amount_cents: Number(b.amount_cents) }));
    }
    if (p === '/webhooks/stripe' && req.method === 'POST') {   // Stripe's own format and signature (Stripe-Signature), with STRIPE_WEBHOOK_SECRET
      const secret = process.env.STRIPE_WEBHOOK_SECRET; if (!secret) return send(res, 503, { ok: false, error: 'This webhook is not set up.' });
      const raw = await rawBody(req), parts = Object.fromEntries(String(req.headers['stripe-signature'] || '').split(',').map(x => x.trim().split('=')).filter(x => x.length === 2));
      const sigs = String(req.headers['stripe-signature'] || '').split(',').map(x => x.trim()).filter(x => x.startsWith('v1=')).map(x => x.slice(3)), t = Number(parts.t);
      if (!t || Math.abs(Date.now() / 1000 - t) > 300 || !sigs.some(x => safeEq(x, hmacHex(secret, t + '.' + raw.toString('utf8'))))) return send(res, 401, { ok: false, error: 'Bad signature.' });
      let e; try { e = JSON.parse(raw.toString('utf8')); } catch { return send(res, 400, { ok: false, error: 'Bad JSON.' }); }
      const o = (e.data && e.data.object) || {};
      if (e.type === 'checkout.session.completed' || e.type === 'checkout.session.async_payment_succeeded') {   // a one-time Payment Link (the starter pack); subscriptions are handled by invoice.paid
        if (o.mode === 'payment' && o.payment_status === 'paid') return send(res, 200, applyStarterEvent({ id: String(e.id || '').slice(0, 100), type: 'starter_paid', email: (o.customer_details && o.customer_details.email) || o.customer_email || '', amount_cents: Number(o.amount_total), payment_intent: typeof o.payment_intent === 'string' ? o.payment_intent : '' }));
        return send(res, 200, { ok: true, ignored: 'event not used' });
      }
      if (e.type === 'charge.refunded' && o.refunded === true) { const sr = applyStarterEvent({ id: String(e.id || '').slice(0, 100), type: 'starter_refunded', payment_intent: typeof o.payment_intent === 'string' ? o.payment_intent : '' }); if (sr) return send(res, 200, sr); }
      const map = { 'invoice.paid': 'payment_succeeded', 'invoice.payment_failed': 'payment_failed', 'customer.subscription.deleted': 'canceled', 'charge.refunded': 'refunded' }, type = map[e.type];
      if (!type) return send(res, 200, { ok: true, ignored: 'event not used' });
      const email = o.customer_email || o.receipt_email || (o.billing_details && o.billing_details.email) || '';
      return send(res, 200, applyMonthlyEvent({ id: String(e.id || '').slice(0, 100), type, email, customer: typeof o.customer === 'string' ? o.customer : '', amount_cents: type === 'payment_succeeded' ? Number(o.amount_paid) : NaN }));
    }
    if (p === '/api/member/commissions' && req.method === 'GET') {
      const m = needAccess(req, res); if (!m) return;
      const names = Object.fromEntries(loadMembers().map(x => [x.code, x.name])), st = commSettings();
      const rows = readComm().filter(r => r.referrer === m.code).map(r => ({ id: r.id, kind: r.kind || 'monthly', who: String(names[r.subscriber] || 'Member').split(' ')[0], payment_cents: r.payment_cents, commission_cents: r.commission_cents, status: commStatus(r), created: r.created, payable_after: r.payable_after, paid_at: r.paid_at || '' })).reverse();
      const sum = k => rows.filter(r => r.status === k).reduce((a, r) => a + r.commission_cents, 0);
      const all = loadMembers(), subs = new Set(readComm().filter(r => r.referrer === m.code).map(r => r.subscriber));
      const active = [...new Set([...subs, ...all.filter(x => x.sponsor === m.code).map(x => x.code)])].filter(c => monthlyOn(all.find(x => x.code === c))).length;   // people you referred who are paying right now
      const open = readJ(CASHFILE, []).find(q => q.member === m.code && q.status === 'requested');
      const totals = { payable: sum('payable'), pending: sum('pending'), requested: sum('requested'), paid: sum('paid') };
      return send(res, 200, { ok: true, pct: st.pct, starterPct: st.starterPct, taxNeeded: st.requireTax && !m.taxForm, holdDays: st.holdDays, rows, totals, activeMembers: active, minPayout: st.minPayoutCents, hasPay: payList(m.pay).length > 0, canCashOut: totals.payable > 0 && totals.payable >= st.minPayoutCents && !open, openRequest: open ? { amount_cents: open.amount_cents, created: open.created } : null });
    }
    if (p === '/api/member/cashout' && req.method === 'POST') {   // a member asks to be paid what is ready: the owner sees it on the dashboard
      const m = needAccess(req, res); if (!m) return;
      const st = commSettings(), reqs = readJ(CASHFILE, []);
      if (reqs.some(q => q.member === m.code && q.status === 'requested')) return send(res, 400, { ok: false, error: 'You already have a cash-out waiting for the owner.' });
      if (!payList(m.pay).length) return send(res, 400, { ok: false, error: 'Add a way to be paid first (My payments), then ask again.' });
      const rows = readComm(), mine = rows.filter(r => r.referrer === m.code && commStatus(r) === 'payable'), total = mine.reduce((a, r) => a + r.commission_cents, 0);
      if (!total || total < st.minPayoutCents) return send(res, 400, { ok: false, error: 'Cash-out opens when at least $' + (st.minPayoutCents / 100).toFixed(2) + ' is ready.' });
      const id = crypto.randomUUID(); for (const r of mine) { r.status = 'requested'; r.request_id = id; }
      reqs.push({ id, member: m.code, amount_cents: total, rows: mine.map(r => r.id), status: 'requested', created: new Date().toISOString() });
      writeComm(rows); fs.writeFileSync(CASHFILE, JSON.stringify(reqs, null, 2)); return send(res, 200, { ok: true, amount_cents: total });
    }
    if (p === '/api/admin/cashouts' && req.method === 'GET') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const all = loadMembers(), by = c => all.find(x => x.code === c) || {};
      const cur = readComm(), liveAmt = q => cur.filter(r => r.request_id === q.id && r.status === 'requested').reduce((a, r) => a + r.commission_cents, 0);
      const list = readJ(CASHFILE, []).slice().reverse().slice(0, 50).map(q => ({ id: q.id, status: q.status, amount_cents: q.status === 'requested' ? liveAmt(q) : q.amount_cents, created: q.created, done_at: q.done_at || '', note: q.note || '', name: by(q.member).name || q.member, member: q.member, tax: !!by(q.member).taxForm, email: by(q.member).email || '', count: (q.rows || []).length, methods: payList(by(q.member).pay) }));
      return send(res, 200, { ok: true, taxRequired: commSettings().requireTax, open: list.filter(q => q.status === 'requested'), recent: list.filter(q => q.status !== 'requested').slice(0, 10) });
    }
    if ((p === '/api/admin/cashouts/pay' || p === '/api/admin/cashouts/decline') && req.method === 'POST') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req), reqs = readJ(CASHFILE, []), q = reqs.find(x => x.id === String(b.id || '') && x.status === 'requested');
      if (!q) return send(res, 404, { ok: false, error: 'No such open request.' });
      const rows = readComm(), pay = p.endsWith('/pay'), now = new Date().toISOString();
      if (pay && commSettings().requireTax) { const who = loadMembers().find(x => x.code === q.member); if (!who || !who.taxForm) return send(res, 400, { ok: false, error: 'No tax form (W-9) is marked as received for ' + ((who && who.name) || 'this member') + '. Tick it on their request first, or switch the requirement off in the settings.' }); }
      for (const r of rows) if (r.request_id === q.id && r.status === 'requested') { if (pay) { r.status = 'paid'; r.paid_at = now; r.note = String(b.note || '').slice(0, 200); } else { r.status = 'pending'; delete r.request_id; } }
      q.status = pay ? 'paid' : 'declined'; q.done_at = now; q.note = String(b.note || '').slice(0, 200);
      writeComm(rows); fs.writeFileSync(CASHFILE, JSON.stringify(reqs, null, 2)); return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/taxform' && req.method === 'POST') {   // the owner records that a tax form (W-9) is on file for a member
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req), list = loadMembers(), t = list.find(x => x.code === String(b.code || ''));
      if (!t) return send(res, 404, { ok: false, error: 'No such member.' });
      if (b.on === true) t.taxForm = { at: new Date().toISOString() }; else delete t.taxForm;
      saveMembers(list); return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/unmatched' && req.method === 'GET') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      return send(res, 200, { ok: true, items: readJ(UNMATCHED, []).slice().reverse() });
    }
    if (p === '/api/admin/unmatched/dismiss' && req.method === 'POST') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req); fs.writeFileSync(UNMATCHED, JSON.stringify(readJ(UNMATCHED, []).filter(x => x.id !== String(b.id || '')), null, 2)); return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/commissions' && req.method === 'GET') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const names = Object.fromEntries(loadMembers().map(x => [x.code, x.name])), st = commSettings(), host = 'http' + (req.headers['x-forwarded-proto'] === 'https' ? 's' : '') + '://' + (req.headers.host || 'localhost');
      const rows = readComm().map(r => ({ ...r, status: commStatus(r), referrer_name: names[r.referrer] || r.referrer, subscriber_name: names[r.subscriber] || r.subscriber })).reverse();
      const sum = k => rows.filter(r => r.status === k).reduce((a, r) => a + r.commission_cents, 0);
      return send(res, 200, { ok: true, settings: st, rows, totals: { payable: sum('payable'), pending: sum('pending'), requested: sum('requested'), paid: sum('paid') }, hooks: { generic: host + '/webhooks/monthly', stripe: host + '/webhooks/stripe', genericOn: !!process.env.MONTHLY_WEBHOOK_SECRET, stripeOn: !!process.env.STRIPE_WEBHOOK_SECRET } });
    }
    if (p === '/api/admin/commissions/pay' && req.method === 'POST') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req), ids = new Set(Array.isArray(b.ids) ? b.ids.map(String) : []), rows = readComm(), now = new Date().toISOString();
      let n = 0; for (const r of rows) if (ids.has(r.id) && (r.status === 'pending' || r.status === 'requested')) { r.status = 'paid'; r.paid_at = now; r.note = String(b.note || '').slice(0, 200); n++; }
      writeComm(rows); return send(res, 200, { ok: true, marked: n });
    }
    if (p === '/api/admin/monthly' && req.method === 'POST') {   // grant or end the monthly plan by hand (the payment webhook will set the same field)
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req), list = loadMembers(), t = list.find(x => x.code === String(b.code || ''));
      if (!t) return send(res, 404, { ok: false, error: 'No such member.' });
      t.monthly = b.active === true ? { status: 'active', since: (t.monthly && t.monthly.since) || new Date().toISOString(), via: 'owner' } : { ...(t.monthly || {}), status: 'ended', ended_at: new Date().toISOString() };
      syncMonthlyUnlock(t);
      saveMembers(list); return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/capa/unlock' && req.method === 'POST') {   // the owner unlocks someone directly (for example when their sponsor has gone quiet)
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req), list = loadMembers(), t = list.find(x => x.code === String(b.code || ''));
      if (!t) return send(res, 404, { ok: false, error: 'No such member.' });
      if (b.lock === true) t.capa = { status: 'none', locked_by_owner_at: new Date().toISOString() };
      else t.capa = { ...(t.capa || {}), status: 'confirmed', by: 'owner', via: 'owner-direct', confirmed_at: new Date().toISOString() };
      saveMembers(list); return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/capa/link' && req.method === 'POST') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req), t = loadMembers().find(x => x.code === String(b.code || ''));
      if (!t || capaState(t).status === 'confirmed') return send(res, 404, { ok: false, error: 'Nothing to make a link for.' });
      return send(res, 200, { ok: true, path: '/capa-confirm?t=' + makeCapaLink(t.code, 'owner'), days: CAPA_LINK_DAYS });
    }
    if (p === '/api/member/capa/link-info' && req.method === 'GET') {   // the buyer, logged in, checks the link they were sent
      const m = needAccess(req, res); if (!m) return;
      const r = linkFor(url.searchParams.get('t'), m.code);
      if (!r) return send(res, 200, { ok: true, valid: false });
      const by = loadMembers().find(x => x.code === r.by);
      return send(res, 200, { ok: true, valid: true, from: r.by === 'owner' ? 'the owner' : (by ? by.name : 'your sponsor') });
    }
    if (p === '/api/member/capa/redeem' && req.method === 'POST') {
      const m = needAccess(req, res); if (!m) return;
      const b = await body(req), all = readLinks(), k = sha(b.t || ''), r = linkFor(b.t, m.code);
      if (!r) return send(res, 400, { ok: false, error: 'This link is not valid for your account, has been used, or has expired. Ask your sponsor for a new one.' });
      const list = loadMembers(), me = list.find(x => x.code === m.code);
      me.capa = { ...(me.capa || {}), status: 'confirmed', by: r.by, via: 'link', confirmed_at: new Date().toISOString() };
      saveMembers(list); all[k].used = true; all[k].used_at = new Date().toISOString(); writeLinks(all);
      return send(res, 200, { ok: true });
    }
    // ---- CAPA referral link: locked until the member has joined CAPA and their sponsor (or, after 7 days / no sponsor, the owner) confirms it.
    if (p === '/api/member/capa' && req.method === 'GET') {
      const m = needAccess(req, res); if (!m) return;
      const list = loadMembers(), st = capaState(m), sp = m.sponsor ? list.find(x => x.code === m.sponsor && x.unlocked) : null;
      const waiting = !m.unlocked ? [] : list.filter(b => b.sponsor === m.code && capaState(b).status === 'pending' && !capaEscalated(b, list)).map(b => ({ code: b.code, name: b.name, email: b.email, reference: b.capa.reference, requested_at: b.capa.requested_at }));
      return send(res, 200, { ok: true, status: st.status, reference: st.reference || '', requested_at: st.requested_at || '', declined: !!st.declined, sponsor: sp ? sp.name : '', escalated: st.status === 'pending' ? capaEscalated(m, list) : false, days: CAPA_ESCALATE_DAYS, waiting, others: !m.unlocked ? [] : list.filter(b => b.sponsor === m.code && capaState(b).status !== 'confirmed' && !waiting.some(w => w.code === b.code)).map(b => ({ code: b.code, name: b.name, email: b.email })) });
    }
    if (p === '/api/member/capa/mark' && req.method === 'POST') {
      const m = needAccess(req, res); if (!m) return;
      const b = await body(req), reference = String(b.reference || '').trim().slice(0, 200);
      if (reference.length < 3) return send(res, 400, { ok: false, error: 'Enter the reference or receipt number from your CAPA signup (at least 3 characters).' });
      const list = loadMembers(), me = list.find(x => x.code === m.code);
      if (capaState(me).status === 'confirmed') return send(res, 400, { ok: false, error: 'Your CAPA link is already unlocked.' });
      me.capa = { status: 'pending', reference, requested_at: new Date().toISOString() }; saveMembers(list);
      return send(res, 200, { ok: true });
    }
    if (p === '/api/member/capa/confirm' && req.method === 'POST') {
      const m = needUnlocked(req, res); if (!m) return;
      const b = await body(req), list = loadMembers(), t = list.find(x => x.code === String(b.code || ''));
      if (!t || t.sponsor !== m.code || capaState(t).status !== 'pending') return send(res, 404, { ok: false, error: 'Nothing to confirm for that person.' });
      if (capaEscalated(t, list)) return send(res, 403, { ok: false, error: 'This one has gone to the owner to confirm.' });
      t.capa = b.ok === true ? { ...t.capa, status: 'confirmed', by: m.code, confirmed_at: new Date().toISOString() } : { status: 'none', declined: true, reference: t.capa.reference };
      saveMembers(list); return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/capa' && req.method === 'GET') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const list = loadMembers();
      return send(res, 200, { ok: true, waiting: list.filter(b => capaState(b).status === 'pending').map(b => ({ code: b.code, name: b.name, email: b.email, sponsor: b.sponsor || '', reference: b.capa.reference, requested_at: b.capa.requested_at, escalated: capaEscalated(b, list) })), others: list.filter(b => capaState(b).status === 'none' && (b.unlocked || b.starter)).map(b => ({ code: b.code, name: b.name, email: b.email, sponsor: b.sponsor || '', declined: !!(b.capa && b.capa.declined) })) });
    }
    if (p === '/api/admin/capa/confirm' && req.method === 'POST') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req), list = loadMembers(), t = list.find(x => x.code === String(b.code || ''));
      if (!t || capaState(t).status !== 'pending') return send(res, 404, { ok: false, error: 'Nothing to confirm for that person.' });
      t.capa = b.ok === true ? { ...t.capa, status: 'confirmed', by: 'owner', confirmed_at: new Date().toISOString() } : { status: 'none', declined: true, reference: t.capa.reference };
      saveMembers(list); return send(res, 200, { ok: true });
    }
    if (p === '/api/member/offer') {
      const m = needUnlocked(req, res); if (!m) return;
      const rebrand = monthlyOn(m), okFields = [...(capaState(m).status === 'confirmed' ? MEMBER_FIELDS : []), ...(rebrand ? REBRAND_FIELDS : [])];
      if (req.method === 'GET') return send(res, 200, { ok: true, fields: okFields, rebrand, capaOk: capaState(m).status === 'confirmed', locked: LOCKED, defaults: load(), mine: m.offer || {}, code: m.code });
      if (req.method === 'POST') {
        const b = await body(req), list = loadMembers(), me = list.find(x => x.code === m.code);
        let cleaned; try { cleaned = cleanOffer(b, [...MEMBER_FIELDS, ...(rebrand ? REBRAND_FIELDS : [])]); } catch (e) { return send(res, 400, { ok: false, error: e.message }); }
        if (String(cleaned.affiliateLink || '').trim() && capaState(me).status !== 'confirmed') return send(res, 403, { ok: false, error: 'Your CAPA referral link unlocks after you join CAPA and your sponsor confirms it. Use the CAPA box on Home.' });
        me.offer = { ...(me.offer || {}), ...cleaned };
        if (!rebrand) for (const f of REBRAND_FIELDS) if (me.offer[f]) delete me.offer[f]; saveMembers(list); return send(res, 200, { ok: true });
      }
    }
    if (p === '/api/member/bonus-pick') {   // monthly members choose which of the owner's starter bonuses show on their starter page
      const m = needUnlocked(req, res); if (!m) return;
      const ok = monthlyOn(m), lib = downloads().filter(x => x.starter);
      if (req.method === 'GET') return send(res, 200, { ok: true, eligible: ok, max: 6, picked: (m.offer?.bonusPick || []).filter(id => lib.some(x => x.id === id)) });
      if (req.method === 'POST') {
        if (!ok) return send(res, 403, { ok: false, error: 'Choosing bonuses is part of the monthly plan.' });
        const b = await body(req), ids = [...new Set(Array.isArray(b.ids) ? b.ids.map(String) : [])].filter(id => lib.some(x => x.id === id));
        if (ids.length > 6) return send(res, 400, { ok: false, error: 'You can show up to 6 bonuses.' });
        const list = loadMembers(), me = list.find(x => x.code === m.code); me.offer = { ...(me.offer || {}), bonusPick: ids }; saveMembers(list);
        return send(res, 200, { ok: true, picked: ids });
      }
    }
    if (p === '/api/member/requests' && req.method === 'GET') {
      const m = needUnlocked(req, res); if (!m) return;
      return send(res, 200, { ok: true, requests: readRequests().filter(x => x.ref === m.code) });
    }
    if (p === '/api/admin/biz' && req.method === 'POST') {   // owner approves or removes a member's business card
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      const b = await body(req), list = loadMembers(), t = list.find(x => x.code === String(b.code || ''));
      if (!t || !t.profile) return send(res, 404, { ok: false, error: 'No such business card.' });
      if (b.remove) { t.profile.bizLink = ''; t.profile.bizText = ''; t.profile.bizApproved = false; }
      else { if (!t.profile.bizLink || !t.profile.business) return send(res, 400, { ok: false, error: 'This card has no business name or link.' }); t.profile.bizApproved = !!b.approved; }
      saveMembers(list); return send(res, 200, { ok: true });
    }
    if (p === '/api/admin/members' && req.method === 'GET') {
      if (!isAdmin(req)) return send(res, 401, { ok: false, error: 'Please log in.' });
      return send(res, 200, { ok: true, members: loadMembers().map(x => ({ code: x.code, name: x.name, email: x.email, unlocked: !!x.unlocked, sponsor: x.sponsor || '', starter: !!x.starter, unlocked_by: x.unlocked_by || '', monthly: monthlyOn(x), biz: (x.profile && x.profile.bizLink) ? { name: x.profile.business || '', text: x.profile.bizText || '', price: x.profile.bizPrice || '', link: x.profile.bizLink, approved: !!x.profile.bizApproved } : null, created: x.created, customised: Object.values(x.offer || {}).filter(v => String(v).trim()).length })) });
    }
    if (p === '/offer' && (req.method === 'GET' || req.method === 'HEAD')) { res.writeHead(302, { Location: '/starter' + (url.search || '') }); return res.end(); } // the starter page is the public page now
    const rel = p === '/' ? '/editor.html' : p === '/starter' ? '/starter.html' : p === '/free' ? '/free.html' : p === '/welcome' ? '/welcome.html' : p === '/offer' ? '/offer.html' : p === '/overview' ? '/overview.html' : p;
    const file = path.normalize(path.join(PUB, rel));
    if (!file.startsWith(PUB + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' }); fs.createReadStream(file).pipe(res);
  } catch (e) { send(res, 400, { ok: false, error: e.message }); }
}).listen(PORT, () => console.log(`Owner upgrade copy running:\n  Editor      http://localhost:${PORT}/\n  Sales page  http://localhost:${PORT}/offer` + (PASS ? '' : '\n  !! ADMIN_PASSWORD is not set - the editor login is disabled.')));
