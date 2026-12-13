(()=>{
const $=s=>document.querySelector(s);
function h(tag,props,...kids){const e=document.createElement(tag);
  for(const [k,v] of Object.entries(props||{})){
    if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k==='value')e.value=v;
    else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);
    else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v);}
  for(const c of kids.flat(Infinity)){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(String(c)));}
  return e;}
const api=async(p,b)=>{const r=await fetch(p,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{});const d=await r.json().catch(()=>({}));if(!d.ok)throw Object.assign(Error(d.error||'Request failed'),{status:r.status});return d;};
let tt;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200);};
const copy=async t=>{try{await navigator.clipboard.writeText(t);}catch{const i=h('input',{value:t});document.body.append(i);i.select();document.execCommand('copy');i.remove();}toast('Copied');};
const origin=location.origin;
const link=path=>origin+path;
const date=s=>new Date(s).toLocaleString();

const FIELDS=[
['monthlyCommissionPercent','Monthly plan commission (%)','Share of each monthly payment paid to the member who referred the subscriber. One level only. Default 40.',1],
['monthlyMinPayoutCents','Smallest cash-out in cents','The cash-out button appears when a member has at least this much ready. 1000 = $10.',1],
['monthlyHoldDays','Days before a commission can be paid','Protects you from refunds and chargebacks. Default 30.',1],
['monthlyPriceCents','Monthly plan price in cents','Used when the payment message has no amount. 1200 = $12.',1],
['monthlyUrl','Monthly plan checkout link (https)','Where "Join the $12/month plan" sends members. Leave blank until the plan is set up.',1],
['starterCommissionPercent','Starter pack commission (%)','Share of the starter pack paid to the member who referred the buyer (only if they have the full back office). One level only. Default 40.',1],
['starterPriceCents','Starter pack price in cents','A Stripe payment below this does not open the starter pack. 3700 = $37.',1],
['requireTaxForm','Require a tax form before paying (1 = yes, 0 = no)','When 1, you cannot mark a cash-out paid until you tick "tax form received" for that member.',1],
['monthlyPortalUrl','Monthly plan manage/cancel link (https)','Your Stripe customer portal link. Members on the plan get a "Manage or cancel your plan" button that opens it. Leave blank to tell them to use the link in their Stripe receipt.',1],
['affiliateLink','Your affiliate link (https)','Every join button on your overview page goes here.',1],
['overviewButton','Overview button text','For example: Join CAPA',1],
['headline','Headline','The big title at the top of the page.',1],
['subheadline','Sub-headline','One sentence under the headline.',2],
['price','Price','Shown on the page.',1],
['referralAmount','Referral payment (goes to the sponsor)','For example $100. Shown in the payment popup when the buyer has a sponsor.',1],
['feeAmount','Administration fee (goes to you)','For example $29. Buyers with a sponsor pay this to you as the second payment.',1],
['capaAdTitle','Login ad: title','Shown as a full-screen offer on every login (with a Skip button) until the member saves their own CAPA link. It always sends people to your CAPA page.',1],
['capaAdText','Login ad: text','One or two sentences.',2],
['capaAdButton','Login ad: button text','',1],
['captureHeadline','Free sample page: headline','Shown on the free sample (lead capture) page.',1],
['captureText','Free sample page: text','One or two sentences above the sign-up form.',2],
['captureGiftTitle','Free sample page: download button text','Shown on the thank-you screen.',1],
['captureGiftUrl','Free sample page: download link (https)','A share link to your free sample file. Leave empty to show a thank-you message only.',1],
['starterAmount','Starter price (goes to the sponsor)','For example $37. One payment, straight to the sponsor. Without a sponsor it goes to you.',1],
['starterArtwork','Price box picture (starter page)','Picture shown in the price box at the bottom of the starter page. Upload one from your computer.',1],
['starterHeroImage','Top picture (starter page)','Shown next to the headline when there is no sales video. Upload one from your computer.',1],
['starterShot','Members area screenshot (starter page)','Optional. Shown under "Step 1: See what you get" so buyers can see what they are getting.',1],
['starterBonuses','Starter bonuses (up to 6)','Give each bonus a title and upload its picture. Leave a title empty to skip that bonus.',7],
['starterHeadline','Starter page headline','Big title on the starter page.',1],
['starterSub','Starter page sub-headline','One or two sentences under the headline.',2],
['starterItems','Starter page tiles','One per line: Title | Description (up to 8).',5],
['joinText','Button text','Text on the main button.',1],
['salesVideo','Sales video (YouTube link)','Optional. Without it, the artwork is shown.',1],
['artwork','Price box picture ($129 page)','Picture shown in the price box at the bottom of the page. Upload one from your computer.',1],
['benefits','Benefit tiles','One per line: Title | Description (up to 8).',7],
['bonuses','Bonuses (up to 6)','Give each bonus a title and upload its picture. Leave a title empty to skip that bonus.',7],
['quick','Quick facts','One per line: Title | Description (up to 4).',4],
['steps','How it works','One per line: Title | Description.',5],
['fit','Who this is for','One per line.',4],
['notFit','Who this is not for','One per line.',4],
['faq','Questions and answers','One per line: Question | Answer.',6],
['terms','Short terms line','Shown near the top of the page.',2],
['paymentNote','Payment instructions','Shown in the payment popup.',3]];
const PAYKEYS=['cashapp','venmo','paypal','stripe','wise','zelle','other'];
const LABEL={cashapp:'Cash App',venmo:'Venmo',paypal:'PayPal',stripe:'Stripe',wise:'Wise',zelle:'Zelle',other:'Other'};
const PAYHINT={cashapp:'$yourcashtag',venmo:'@yourvenmo',paypal:'yourname, or a paypal.com link',stripe:'https://buy.stripe.com/... link',wise:'https://wise.com/pay/... link',zelle:'email or phone number',other:'https://... any payment link'};

let me=null,panel='home';
const sponsorRef=()=>{try{return localStorage.getItem('sponsorRef')||''}catch{return ''}};
try{const r0=new URLSearchParams(location.search).get('ref');if(r0)localStorage.setItem('sponsorRef',r0);}catch{}

// ---------------------------------------------------------------- sign in
function renderAuth(){
  let mode='login',adminMode=false;const err=h('p',{class:'err',role:'alert'});
  const name=h('input',{type:'text',autocomplete:'name','aria-label':'Your name',placeholder:'Your name'});
  const email=h('input',{type:'email',autocomplete:'email','aria-label':'Email',placeholder:'Email'});
  const pw=h('input',{type:'password','aria-label':'Password',placeholder:'Password'});
  const apw=h('input',{type:'password',autocomplete:'current-password','aria-label':'Owner password',placeholder:'Owner password'});
  const note=h('p',{class:'small muted'});
  const go=h('button',{type:'button',class:'btn lg',style:'width:100%;margin-top:6px'});
  const segL=h('button',{type:'button',text:'Log in'}),segS=h('button',{type:'button',text:'Create account'});
  const toggle=h('button',{type:'button',class:'linkbtn small'});
  const wrapName=h('div',{},h('label',{},'Your name'),name),wrapEmail=h('div',{},h('label',{},'Email'),email),wrapPw=h('div',{},h('label',{},'Password'),pw),wrapA=h('div',{},h('label',{},'Owner password'),apw);
  function sync(){
    segL.className=!adminMode&&mode==='login'?'on':'';segS.className=!adminMode&&mode==='signup'?'on':'';
    wrapName.hidden=adminMode||mode!=='signup';wrapEmail.hidden=adminMode;wrapPw.hidden=adminMode;wrapA.hidden=!adminMode;
    go.textContent=adminMode?'Log in as owner':mode==='signup'?'Create my account':'Log in';
    note.textContent=mode==='signup'&&!adminMode?'Accounts are free to create. Your back office opens once your upgrade payment is confirmed.':'';
    toggle.textContent=adminMode?'Back to member log in':'Owner log in';err.textContent='';}
  segL.onclick=()=>{adminMode=false;mode='login';sync();};segS.onclick=()=>{adminMode=false;mode='signup';sync();};toggle.onclick=()=>{adminMode=!adminMode;sync();};
  go.onclick=async()=>{go.disabled=true;err.textContent='';try{
    if(adminMode)await api('/api/login',{password:apw.value});
    else if(mode==='signup')await api('/api/member/signup',{name:name.value,email:email.value,password:pw.value,ref:sponsorRef()});
    else await api('/api/member/login',{email:email.value,password:pw.value});
    await boot();}catch(e){err.textContent=e.message;}go.disabled=false;};
  for(const i of [pw,apw,email,name])i.addEventListener('keydown',e=>{if(e.key==='Enter')go.click();});
  $('#app').replaceChildren(h('div',{class:'auth'},
    h('div',{class:'auth-brand'},h('div',{class:'logo'},h('i'),'Owner Upgrade'),h('h1',{},'Your back office'),
      h('p',{},'Everything you need to share the Owner upgrade and get paid directly, in one place.'),
      h('ul',{},h('li',{},'Your own links and payment buttons'),h('li',{},'Step-by-step training'),h('li',{},'Products and bonus downloads'),h('li',{},'Simple stats on your link'))),
    h('div',{class:'auth-card-wrap'},h('div',{class:'auth-card'},
      h('h2',{},'Welcome'),h('p',{class:'muted small'},'Log in, or create an account to get started.'),
      h('div',{class:'seg'},segL,segS),wrapName,wrapEmail,wrapPw,wrapA,note,err,go,h('p',{style:'text-align:center;margin-top:12px'},toggle)))));
  sync();
}

// ---------------------------------------------------------------- shell
const NAV_ICONS={
home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
training:'<path d="M2 7l10-4 10 4-10 4z"/><path d="M6 9v5c0 1.5 3 3 6 3s6-1.5 6-3V9"/>',
products:'<path d="M21 8l-9-5-9 5 9 5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
bonuses:'<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9"/><path d="M12 8v13"/><path d="M12 8c-2-4-6-3-5 0 .5 1.500 5 0 5 0zM12 8c2-4 6-3 5 0-.5 1.500-5 0-5 0z"/>',
profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
pages:'<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
leads:'<circle cx="9" cy="8" r="3.500"/><path d="M2 20c0-3.500 3-6 7-6s7 2.500 7 6"/><path d="M16 4.500a3.500 3.500 0 0 1 0 7"/><path d="M18 14.500c2.500.8 4 2.700 4 5.500"/>',
members:'<circle cx="9" cy="8" r="3.500"/><path d="M2 20c0-3.500 3-6 7-6s7 2.500 7 6"/><path d="M16 4.500a3.500 3.500 0 0 1 0 7"/><path d="M18 14.500c2.500.8 4 2.700 4 5.500"/>',
pay:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/>',
stats:'<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-8"/><path d="M22 20H2"/>',
reqs:'<path d="M3 13l3-8h12l3 8"/><path d="M3 13v6h18v-6h-5l-1 2h-6l-1-2z"/>',
commissions:'<circle cx="12" cy="12" r="9"/><path d="M14.500 9.200c-.4-.8-1.300-1.200-2.500-1.200-1.500 0-2.500.7-2.500 1.800 0 2.600 5 1.200 5 3.700 0 1.100-1 1.800-2.500 1.800-1.200 0-2.200-.5-2.600-1.300"/><path d="M12 6.500V8"/><path d="M12 16v1.500"/>',
upgrade:'<circle cx="12" cy="12" r="9"/><path d="M12 16V8"/><path d="M8 11l4-4 4 4"/>'};
const navIcon=id=>{const k=String(id).replace(/^x-/,'');const d=NAV_ICONS[k];if(!d)return null;const s=h('span',{class:'ni','aria-hidden':'true'});s.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';return s;};
function navFor(){
  if(me.role==='admin')return [['home','Home'],['profile','My profile'],['grp','Content'],['training','Training'],['products','Products'],['bonuses','Bonuses'],['grp','Sales pages'],['pages','Default pages'],['pay','Payments'],['grp','People'],['members','Members'],['commissions','Commissions'],['leads','Leads'],['reqs','Requests'],['stats','Stats']];
  if(!me.unlocked&&me.starter)return [['home','Home'],['profile','My profile'],['training','Training'],['bonuses','Starter downloads'],['products','Products'],['grp','Go further'],['upgrade','Upgrade to the full back office'],['x-pages','My links',1],['x-pay','My payments',1],['x-stats','Stats',1]];
  if(!me.unlocked)return [['upgrade','Upgrade your account'],['profile','My profile'],['grp','Included when unlocked'],['x-training','Training',1],['x-products','Products',1],['x-bonuses','Bonuses',1],['x-pages','My links',1],['x-pay','My payments',1]];
  return [['home','Home'],['grp','Learn'],['training','Training'],['products','Products'],['bonuses','Bonus downloads'],['grp','My business'],['profile','My profile'],['pages','My links'],['leads','My leads'],['pay','My payments'],['commissions','Commissions'],['stats','Stats'],['reqs','People who paid me']];
}
function renderApp(){
  if(me&&me.role==='member'&&me.capa&&!offerSeen()){renderOffer();return;}
  const main=h('main',{class:'main',id:'main'}),side=h('nav',{class:'side','aria-label':'Back office'});
  const items=navFor();const ids=items.filter(x=>x[0]!=='grp'&&!x[2]).map(x=>x[0]);
  const hashId=location.hash.slice(1);panel=ids.includes(hashId)?hashId:ids[0];
  async function go(id){panel=id;history.replaceState(null,'','#'+id);[...side.querySelectorAll('button[data-id]')].forEach(b=>b.classList.toggle('on',b.dataset.id===id));main.replaceChildren(h('p',{class:'muted'},'Loading...'));
    try{const c=h('div');await PANELS[id](c);if(me&&me.role!=='none'&&panel===id)main.replaceChildren(c);window.scrollTo(0,0);}catch(e){main.replaceChildren(h('div',{class:'card'},h('p',{class:'err'},e.message)));}}
  window.goPanel=go;
  for(const [id,label,locked] of items){
    if(id==='grp'){side.append(h('div',{class:'grp'},label));continue;}
    side.append(h('button',{type:'button','data-id':id,disabled:!!locked,title:locked?'Unlocks after your upgrade is confirmed':null,onclick:()=>go(id)},h('span',{class:'nl'},navIcon(id),h('span',{},label)),locked?h('span',{'aria-hidden':'true'},'🔒'):null));}
  const pill=me.role==='admin'?h('span',{class:'pill adm'},'OWNER'):me.unlocked?h('span',{class:'pill ok'},'UNLOCKED'):me.starter?h('span',{class:'pill ok'},'STARTER'):h('span',{class:'pill lock'},'LOCKED');
  $('#app').replaceChildren(
    h('header',{class:'top'},h('div',{class:'logo'},h('i'),'Owner Upgrade · Back office'),h('div',{class:'sp'}),
      h('button',{type:'button',class:'who-btn',title:'Edit my profile',onclick:()=>goPanel('profile')},avatarEl(me.photo,me.role==='admin'?'Owner':me.name,'hdr-av'),h('span',{},me.role==='admin'?'Owner':me.name)),pill,
      h('button',{type:'button',class:'btn',onclick:async()=>{await api('/api/logout',{});try{sessionStorage.removeItem('capaSeen');}catch{}me=null;history.replaceState(null,'',location.pathname);boot();}},'Log out')),
    ...[heroStrip()].filter(Boolean),
    h('div',{class:'layout'},side,main));
  go(panel);
}

// ---------------------------------------------------------------- bits
const head=(t,sub)=>h('div',{class:'head'},h('h1',{},t),sub?h('p',{},sub):null);
const tilesOf=st=>h('div',{class:'tiles'},...[['offer_view','Starter page views'],['overview_view','CAPA page views'],['join_click','Join link clicks'],['pay_click','Payment clicks'],['request','Upgrade requests']].map(([k,l])=>h('div',{class:'tile'},h('b',{},String(st[k]||0)),h('span',{},l))));
function statsTable(st){const days=Object.keys(st.days||{}).sort().reverse().slice(0,14);
  if(!days.length)return h('p',{class:'muted'},'No visits yet. Share your links to start seeing numbers.');
  return h('div',{style:'overflow-x:auto'},h('table',{class:'st'},h('tr',{},...['Day','Starter page','CAPA page','Join clicks','Pay clicks','Requests'].map(x=>h('th',{},x))),
    ...days.map(d=>{const r=st.days[d];return h('tr',{},...[d,r.offer_view||0,r.overview_view||0,r.join_click||0,r.pay_click||0,r.request||0].map(v=>h('td',{},String(v))));})));}
const capaLine=(path)=>(me&&me.role==='member'&&me.capaStatus!=='confirmed')?h('div',{class:'linkrow'},h('strong',{style:'min-width:110px'},'CAPA page'),h('span',{class:'muted'},'\ud83d\udd12 Unlocks after you join CAPA and your sponsor confirms it (see the CAPA box on Home).')):linkLine('CAPA page',path);
const linkLine=(label,path)=>h('div',{class:'linkrow'},h('strong',{style:'min-width:110px'},label),h('input',{type:'text',readonly:true,value:link(path),'aria-label':label}),h('button',{type:'button',class:'btn ghost sm',onclick:()=>copy(link(path))},'Copy'),h('a',{class:'btn ghost sm',href:path,target:'_blank',rel:'noopener'},'Open'));
function youtubeId(v){try{const u=new URL(v);if(u.hostname==='youtu.be')return u.pathname.slice(1);if(/youtube/.test(u.hostname))return u.searchParams.get('v')||u.pathname.split('/')[2]||'';}catch{}return '';}
function videoEl(v){const id=youtubeId(v);return /^[\w-]{11}$/.test(id||'')?h('div',{class:'video'},h('iframe',{src:'https://www.youtube-nocookie.com/embed/'+id,title:'Lesson video',allowfullscreen:true,loading:'lazy',referrerpolicy:'strict-origin-when-cross-origin'})):null;}
function inl(s){const out=[];let last=0;for(const m of String(s).matchAll(/https:\/\/[^\s<>"')]+/g)){let u=m[0].replace(/[.,;:]+$/,'');if(m.index>last)out.push(s.slice(last,m.index));out.push(h('a',{href:u,target:'_blank',rel:'noopener noreferrer'},u.replace(/^https:\/\//,'').replace(/\/$/,'')));last=m.index+u.length;}if(last<s.length)out.push(s.slice(last));return out;}
function richText(text){const out=[];let list=null,para=[];const flush=()=>{if(para.length){out.push(h('p',{},...inl(para.join(' '))));para=[];}};const end=()=>{if(list){out.push(list);list=null;}};
  for(const raw of String(text||'').split(/\r?\n/)){const l=raw.trim();let m;
    if(!l){flush();end();continue;}
    if((m=l.match(/^#+\s+(.*)$/))){flush();end();out.push(h('h3',{},m[1]));}
    else if((m=l.match(/^[-*]\s+(.*)$/))){flush();if(!list||list.tagName!=='UL'){end();list=h('ul');}list.append(h('li',{},...inl(m[1])));}
    else if((m=l.match(/^\d+[.)]\s+(.*)$/))){flush();if(!list||list.tagName!=='OL'){end();list=h('ol');}list.append(h('li',{},...inl(m[1])));}
    else if((m=l.match(/^tip:\s*(.*)$/i))){flush();end();out.push(h('div',{class:'callout'},h('strong',{},'Tip: '),...inl(m[1])));}
    else{end();para.push(l);}}
  flush();end();return out;}
function reqRows(rows,isAdmin,reload){if(!rows.length)return h('p',{class:'muted'},'Nothing here yet.');
  const call=async(url,body)=>{try{await api(url,body);toast('Updated');reload();}catch(e){toast(e.message);}};
  const btn=(label,cls,fn)=>h('button',{type:'button',class:'btn sm '+cls,onclick:fn},label);
  return h('div',{},...rows.map(x=>{const st=x.status||'pending';
    const tick=(ok,t)=>h('span',{class:'pill '+(ok?'ok':'lock'),style:'margin-right:6px'},(ok?'✓ ':'… ')+t);
    const acts=[];
    if(x.kind==='starter'){
      if(st==='declined')acts.push(btn('Reset','ghost',()=>call('/api/request-status',{id:x.id,status:'pending'})));
      else{acts.push(st==='approved'?btn('Undo confirm','ghost',()=>call('/api/request-confirm',{id:x.id,part:'referral',ok:false})):btn('Confirm payment received','',()=>call('/api/request-confirm',{id:x.id,part:'referral',ok:true})));acts.push(btn('Decline','ghost',()=>call('/api/request-status',{id:x.id,status:'declined'})));}
    }else if(st!=='declined'){
      if(x.split){
        if(!x.referral_ok&&(isAdmin||true))acts.push(btn(isAdmin?'Confirm referral payment (for sponsor)':'Confirm referral payment','',()=>call('/api/request-confirm',{id:x.id,part:'referral',ok:true})));
        if(x.referral_ok)acts.push(btn('Undo referral confirm','ghost',()=>call('/api/request-confirm',{id:x.id,part:'referral',ok:false})));
        if(isAdmin){if(!x.fee_ok)acts.push(btn('Confirm fee received','',()=>call('/api/request-confirm',{id:x.id,part:'fee',ok:true})));else acts.push(btn('Undo fee confirm','ghost',()=>call('/api/request-confirm',{id:x.id,part:'fee',ok:false})));}
      }else if(isAdmin){if(!x.fee_ok)acts.push(btn('Confirm payment received','',()=>call('/api/request-confirm',{id:x.id,part:'fee',ok:true})));else acts.push(btn('Undo confirm','ghost',()=>call('/api/request-confirm',{id:x.id,part:'fee',ok:false})));}
      if(isAdmin&&st!=='approved')acts.push(btn('Unlock now (override)','ghost',()=>call('/api/request-status',{id:x.id,status:'approved'})));
      acts.push(btn('Decline','ghost',()=>call('/api/request-status',{id:x.id,status:'declined'})));
    }else acts.push(btn('Reset','ghost',()=>call('/api/request-status',{id:x.id,status:'pending'})));
    if(x.kind!=='starter'&&st==='approved'&&isAdmin)acts.push(btn('Reset','ghost',()=>call('/api/request-status',{id:x.id,status:'pending'})));
    const refs=x.kind==='starter'?'starter payment reference: '+x.reference:x.split?'referral reference: '+x.reference+' · fee reference: '+(x.fee_reference||'—'):'payment reference: '+x.reference;
    return h('div',{class:'req'},h('div',{},h('strong',{},x.name||'(no name)'),' ',h('span',{class:'meta'},x.email?'<'+x.email+'>':''),' ',h('span',{class:'pill '+(st==='approved'?'ok':st==='declined'?'adm':'lock')},st==='approved'?'UNLOCKED':st.toUpperCase())),
      h('div',{style:'margin:6px 0'},...(x.kind==='starter'?[h('span',{class:'pill '+(st==='approved'?'ok':'lock'),style:'margin-right:6px'},'Starter pack · '+(st==='approved'?'✓ paid':'… waiting'))]:x.split?[tick(x.referral_ok,'Referral (sponsor)'),tick(x.fee_ok,'Fee (owner)')]:[tick(x.fee_ok,'Payment (owner)')])),
      h('div',{class:'meta'},date(x.at)+' · '+refs+(isAdmin&&x.ref?' · sponsor: '+x.ref:'')),
      h('div',{class:'row',style:'margin-top:8px'},...acts));}));}

// generic editable list (training, products, bonuses)
async function listEditor(c,o){
  const d=await api(o.load);let items=d.items.map(x=>({...x}));
  c.append(head(o.title,o.sub));const box=h('div'),msg=h('span',{class:'muted small',role:'status'});
  const draw=()=>{box.replaceChildren(...items.map((it,i)=>{
    const card=h('div',{class:'item'},h('strong',{},o.noun+' '+(i+1)));
    for(const f of o.fields){if(f.image){if(!it.id)it.id=crypto.randomUUID();card.append(h('label',{},f.label),imagePicker('dl-'+it.id,it[f.key],u=>{it[f.key]=u;}));continue;}if(f.select){const sel=h('select',{'aria-label':f.label},...f.select.map(([v,l])=>h('option',{value:v},l)));sel.value=it[f.key]&&f.select.some(s=>s[0]===it[f.key])?it[f.key]:f.select[0][0];it[f.key]=sel.value;sel.addEventListener('change',()=>{it[f.key]=sel.value;});card.append(h('label',{},f.label),sel);continue;}if(f.check){const cb=h('input',{type:'checkbox'});cb.checked=!!it[f.key];cb.onchange=()=>{it[f.key]=cb.checked;};card.append(h('label',{class:'check'},cb,' '+f.label));continue;}const inp=f.rows?h('textarea',{rows:f.rows,placeholder:f.ph||''}):h('input',{type:f.num?'number':'text',placeholder:f.ph||''});inp.value=it[f.key]==null?'':it[f.key];inp.addEventListener('input',()=>{it[f.key]=f.num?Number(inp.value)||0:inp.value;});card.append(h('label',{},f.label,f.hint?h('span',{class:'hint'},f.hint):null),inp);}
    card.append(h('div',{class:'row',style:'margin-top:12px'},
      h('button',{type:'button',class:'btn ghost sm',disabled:i===0,onclick:()=>{[items[i-1],items[i]]=[items[i],items[i-1]];draw();}},'↑ Up'),
      h('button',{type:'button',class:'btn ghost sm',disabled:i===items.length-1,onclick:()=>{[items[i+1],items[i]]=[items[i],items[i+1]];draw();}},'↓ Down'),
      h('button',{type:'button',class:'btn ghost sm',onclick:()=>{items.splice(i,1);draw();}},'Remove')));return card;}));
    if(!items.length)box.append(h('p',{class:'muted'},o.empty));};
  draw();
  const save=h('button',{type:'button',class:'btn',onclick:async()=>{msg.textContent='Saving...';try{const r=await api(o.save,{items});items=r.items.map(x=>({...x}));draw();msg.textContent='Saved.';toast('Saved');}catch(e){msg.textContent=e.message;}}},'Save');
  const actions=[h('button',{type:'button',class:'btn ghost',onclick:()=>{items.push({...o.blank});draw();}},'+ Add '+o.noun.toLowerCase()),save];
  if(o.resetable)actions.push(h('button',{type:'button',class:'btn ghost',onclick:async()=>{if(!confirm('Replace your lessons with the original starter lessons?'))return;const r=await api(o.save,{reset:true});items=r.items.map(x=>({...x}));draw();toast('Restored');}},'Restore starter lessons'));
  c.append(h('div',{class:'card'},box,h('div',{class:'row'},...actions,msg)));
}

// ---------------------------------------------------------------- panels
const PANELS={};

function capaBox(){
  const b=me&&me.capaBox;if(!b)return null;
  const fee=Number(b.fee)||29,ref=Number(b.referral)||100,tot=fee+ref;
  return h('div',{class:'capa-box'},
    h('div',{class:'cb-l'},h('span',{class:'cb-tag'},'Optional \u00b7 not part of your free account'),h('h2',{},'Copy and Paste Ads (CAPA)'),h('p',{},'A separate paid membership run by CAPA. It includes website hosting, 19 marketing funnels, a CRM, automated follow-up and training.')),
    h('div',{class:'cb-r'},h('b',{class:'cb-p'},'$'+tot+' one-time'),h('p',{},'$'+fee+' admin fee to CAPA + $'+ref+' paid directly to '+(b.fromSponsor?'your referrer':'the program owner')+'.'),
      h('a',{class:'btn cb-btn',href:b.link,target:'_blank',rel:'sponsored noopener noreferrer'},'See CAPA (opens CAPA\u2019s site)'),
      h('p',{class:'cb-fine'},'Run by CAPA, not by us. Review their membership terms before joining. No refunds and no income is guaranteed.')));
}
function bizBox(){
  const b=me&&me.bizBox;if(!b)return null;
  return h('div',{class:'capa-box'},
    h('div',{class:'cb-l'},h('span',{class:'cb-tag'},b.owner?'Optional \u00b7 from the program owner':'Optional \u00b7 from your sponsor'),h('h2',{},b.name),b.text?h('p',{},b.text):null),
    h('div',{class:'cb-r'},b.price?h('b',{class:'cb-p'},b.price):null,b.note?h('p',{},b.note):null,
      h('a',{class:'btn cb-btn',href:b.link,target:'_blank',rel:'sponsored noopener noreferrer'},(b.button||'See '+b.name)+' (opens a new site)'),
      h('p',{class:'cb-fine'},b.owner?'We may earn a commission if you join. Review the terms before you buy. No income is guaranteed.':'Shared by '+b.who+', not by us. We have not checked their claims. '+b.who+' may earn a commission if you join. No income is guaranteed.')));
}
async function capaLinkBox(){
  if(!me||me.role!=='member')return null;
  let d;try{d=await api('/api/member/capa');}catch{return null;}
  me.capaStatus=d.status;
  const kids=[];
  const tok=new URLSearchParams(location.search).get('capa');
  if(tok&&d.status!=='confirmed'){
    let li=null;try{li=await api('/api/member/capa/link-info?t='+encodeURIComponent(tok));}catch{}
    const msg=h('p',{class:'err',role:'alert'});
    const clean=()=>history.replaceState(null,'',location.pathname+'#home');
    if(li&&li.valid)return h('div',{class:'capa-box capa-link open'},h('div',{class:'cb-l',style:'flex:1 1 100%'},h('span',{class:'cb-tag ok'},'Your confirm link'),h('h2',{},'Unlock your CAPA page referral link'),h('p',{},li.from+' sent you this after your CAPA payment. Only press the button if you have paid and joined CAPA.'),h('div',{class:'row'},h('button',{type:'button',class:'btn',onclick:async()=>{try{await api('/api/member/capa/redeem',{t:tok});clean();goPanel('home');}catch(e){msg.textContent=e.message;}}},'Unlock my CAPA link')),msg));
    clean();toast('That confirm link is not valid for this account, was already used, or has expired.');
  }
  if(d.status==='confirmed'){
    kids.push(h('span',{class:'cb-tag ok'},'Unlocked'),h('h2',{},'Your CAPA page referral link'),h('p',{},'Share this link. People who join CAPA from it are your referrals.'),linkLine('CAPA page','/overview?ref='+me.code),
      h('div',{class:'row'},h('button',{type:'button',class:'btn ghost sm',onclick:()=>goPanel('pages')},'Save my own CAPA link')));
  }else{
    const ref=h('input',{type:'text',maxlength:200,placeholder:'Your CAPA signup reference or receipt number','aria-label':'CAPA reference'}),msg=h('p',{class:'err',role:'alert'});
    kids.push(h('span',{class:'cb-tag'},'\ud83d\udd12 Locked'),h('h2',{},'Your CAPA page referral link'));
    if(d.status==='pending'){
      kids.push(h('p',{},d.escalated?'Sent to the owner to confirm (your sponsor did not confirm within '+d.days+' days).':'Waiting for '+(d.sponsor||'your sponsor')+' to confirm. If they have not by '+d.days+' days after you sent it, it goes to the owner.'),h('p',{class:'muted'},'Your reference: '+d.reference));
    }else{
      kids.push(h('p',{},'This unlocks after you join CAPA'+(me.capaBox?' through the box above':'')+' and your sponsor confirms it.'));
      if(d.declined)kids.push(h('p',{class:'err'},'It was not confirmed. Check your reference and send it again.'));
      kids.push(h('div',{class:'row'},ref,h('button',{type:'button',class:'btn sm',onclick:async()=>{try{await api('/api/member/capa/mark',{reference:ref.value});goPanel('home');}catch(e){msg.textContent=e.message;}}},'I\u2019ve joined CAPA')),msg);
    }
  }
  return h('div',{class:'capa-box capa-link'+(d.status==='confirmed'?' open':'')},h('div',{class:'cb-l',style:'flex:1 1 100%'},...kids));
}
async function capaWaitingCard(){
  let rows=[],others=[];
  try{if(me.role==='admin'){const d=await api('/api/admin/capa');rows=d.waiting;others=d.others||[];}else{const d=await api('/api/member/capa');rows=d.waiting;others=d.others||[];}}catch{return null;}
  if(!rows.length&&!others.length)return null;
  const admin=me.role==='admin',url=admin?'/api/admin/capa/confirm':'/api/member/capa/confirm',lurl=admin?'/api/admin/capa/link':'/api/member/capa/link';
  const mk=x=>{const out=h('div',{class:'meta'});return h('div',{},h('button',{type:'button',class:'btn ghost sm',onclick:async()=>{try{const d=await api(lurl,{code:x.code});const u=link(d.path);out.replaceChildren(h('div',{class:'keybox',style:'margin-top:8px'},h('input',{type:'text',readonly:true,value:u,'aria-label':'Confirm link'}),h('button',{type:'button',class:'btn ghost sm',onclick:()=>copy(u)},'Copy')),h('span',{},'Send this to '+x.name+'. It works once, only for their account, and expires in '+d.days+' days.'));}catch(e){toast(e.message);}}},'Make confirm link'),out);};
  const pend=rows.map(x=>h('div',{class:'req'},h('strong',{},x.name),' ',h('span',{class:'meta'},'<'+x.email+'>'+(admin?(x.sponsor?' \u00b7 sponsor '+x.sponsor:' \u00b7 no sponsor')+(x.escalated?' \u00b7 escalated':''):'')),h('div',{class:'meta'},'Reference: '+x.reference+' \u00b7 sent '+String(x.requested_at||'').slice(0,10)),
      h('div',{class:'row'},h('button',{type:'button',class:'btn sm',onclick:async()=>{try{await api(url,{code:x.code,ok:true});goPanel('home');}catch(e){toast(e.message);}}},'Confirm they joined'),h('button',{type:'button',class:'btn ghost sm',onclick:async()=>{try{await api(url,{code:x.code,ok:false});goPanel('home');}catch(e){toast(e.message);}}},'Not yet')),mk(x)));
  const unlockBtn=x=>admin?h('button',{type:'button',class:'btn sm',style:'margin-left:8px',onclick:async()=>{if(!confirm('Unlock '+x.name+'\u2019s CAPA referral link yourself?'))return;try{await api('/api/admin/capa/unlock',{code:x.code});goPanel('home');}catch(e){toast(e.message);}}},'Unlock now'):null;
  const oth=others.map(x=>h('div',{class:'req'},h('strong',{},x.name),' ',h('span',{class:'meta'},'<'+x.email+'> \u00b7 '+(admin?(x.sponsor?'sponsor '+x.sponsor:'no sponsor'):'not unlocked yet')),h('div',{class:'row'},unlockBtn(x),mk(x))));
  return h('div',{class:'card'},h('h2',{},admin?'CAPA confirmations':'People you referred: CAPA'),h('p',{class:'muted'},admin?'Confirm waiting requests, or press Unlock now to unlock anyone directly when their sponsor has not. Make confirm link gives you a one-time link to send them.':'When someone pays you, press Make confirm link and send it to them. They click it and their CAPA link unlocks.'),...pend,...oth);
}
async function earningsCard(){
  if(!me||me.role!=='member'||!me.unlocked)return null;
  let d;try{d=await api('/api/member/commissions');}catch{return null;}
  const t=d.totals;
  const act=h('div',{});
  if(d.openRequest)act.append(h('p',{class:'ok'},'\u2713 Cash-out of '+usd(d.openRequest.amount_cents)+' sent to the owner on '+dshort(d.openRequest.created)+'. You will be paid with the way you saved in My payments.'));
  else if(d.canCashOut){
    act.append(h('button',{type:'button',class:'btn lg',onclick:async()=>{if(!d.hasPay){toast('Add a way to be paid in My payments first.');goPanel('pay');return;}if(!confirm('Ask the owner to pay you '+usd(t.payable)+'?'))return;try{await api('/api/member/cashout',{});toast('Cash-out sent to the owner');goPanel('home');}catch(e){toast(e.message);}}},'Cash out '+usd(t.payable)));
    if(!d.hasPay)act.append(h('p',{class:'err small'},'Add a way to be paid in My payments first.'));
  }
  else act.append(h('p',{class:'muted small'},t.payable>0?'Cash-out opens when '+usd(d.minPayout)+' is ready.':'Commissions become ready '+d.holdDays+' days after each payment. Cash-out opens at '+usd(d.minPayout)+'.'));
  return h('div',{class:'card'},h('div',{class:'row'},h('h2',{style:'margin:0;flex:1'},'Your affiliate earnings'),h('button',{type:'button',class:'btn ghost sm',onclick:()=>goPanel('commissions')},'Details')),
    h('div',{class:'tiles',style:'margin-top:12px'},...[[usd(t.payable),'Owed to you now'],[String(d.activeMembers),'Active paying members'],[usd(t.pending+t.requested),'On the way'],[usd(t.paid),'Paid to you']].map(([v,l])=>h('div',{class:'tile'},h('b',{},v),h('span',{},l)))),act,
    d.taxNeeded?h('p',{class:'muted small'},'Before your first payout the owner needs a tax form (W-9 for US members) from you. Message the owner to send it.'):null,
    h('p',{class:'muted small'},d.pct+'% of each monthly payment from people you referred, while they stay subscribed, and '+d.starterPct+'% of their starter pack. Results vary and no income is guaranteed.'));
}
async function unmatchedCard(){   // Stripe took a payment but no account here has that email
  if(!me||me.role!=='admin')return null;
  let d;try{d=await api('/api/admin/unmatched');}catch{return null;}
  if(!d.items.length)return null;
  return h('div',{class:'card',style:'border:2px solid #c62828'},h('h2',{},'\u26a0 Payments with no matching account ('+d.items.length+')'),h('p',{class:'muted'},'These people paid on Stripe with an email that has no account here, so nothing was opened. Ask them to sign up with that email (their access then needs a quick fix from you), or refund them in Stripe.'),
    ...d.items.slice(0,10).map(x=>h('div',{class:'req'},h('strong',{},x.amount_cents==null?'?':usd(x.amount_cents)),' '+(x.kind==='starter'?'starter pack':'monthly plan')+' \u00b7 ',h('span',{class:'meta'},x.email+' \u00b7 '+dshort(x.at)),
      h('div',{class:'row',style:'margin-top:6px'},h('button',{type:'button',class:'btn ghost sm',onclick:async()=>{try{await api('/api/admin/unmatched/dismiss',{id:x.id});goPanel('home');}catch(e){toast(e.message);}}},'Dismiss')))));
}
async function cashoutsCard(){
  if(!me||me.role!=='admin')return null;
  let d;try{d=await api('/api/admin/cashouts');}catch{return null;}
  if(!d.open.length)return null;
  return h('div',{class:'card',style:'border:2px solid #c62828'},h('h2',{},'\ud83d\udd14 Cash-out requests ('+d.open.length+')'),h('p',{class:'muted'},'Pay each person with one of their saved ways, then press Mark paid.'),
    ...d.open.map(q=>h('div',{class:'req'},h('strong',{},usd(q.amount_cents)),' to '+q.name+' ',h('span',{class:'meta'},'<'+q.email+'> \u00b7 '+q.count+' commission'+(q.count===1?'':'s')+' \u00b7 asked '+dshort(q.created)),
      d.taxRequired?h('div',{class:'row',style:'margin:6px 0'},h('span',{class:'pill '+(q.tax?'ok':'lock')},q.tax?'\u2713 Tax form on file':'No tax form on file'),h('button',{type:'button',class:'btn ghost sm',onclick:async()=>{try{await api('/api/admin/taxform',{code:q.member,on:!q.tax});goPanel('home');}catch(e){toast(e.message);}}},q.tax?'Remove tick':'Tax form received')):null,
      h('div',{class:'meta'},q.methods.length?'Pay with: '+q.methods.map(m=>m.label+' '+m.text).join(' \u00b7 '):'They have no payment method saved.'),
      h('div',{class:'row',style:'margin-top:8px'},...q.methods.filter(m=>m.url).map(m=>h('a',{class:'btn ghost sm',href:m.url,target:'_blank',rel:'noopener noreferrer'},'Open '+m.label)),
        h('button',{type:'button',class:'btn sm',onclick:async()=>{if(!confirm('Mark '+usd(q.amount_cents)+' as paid to '+q.name+'?'))return;try{await api('/api/admin/cashouts/pay',{id:q.id});toast('Marked paid');goPanel('home');}catch(e){toast(e.message);}}},'Mark paid'),
        h('button',{type:'button',class:'btn ghost sm',onclick:async()=>{try{await api('/api/admin/cashouts/decline',{id:q.id});toast('Declined');goPanel('home');}catch(e){toast(e.message);}}},'Decline')))));
}
PANELS.home=async c=>{
  if(me.role==='member'&&!me.unlocked){   // starter members: a short Home with the CAPA boxes only
    const clb=await capaLinkBox();
    c.append(head('Welcome back, '+me.name.split(' ')[0],'Here is where you are today.'),capaBox()||document.createDocumentFragment(),bizBox()||document.createDocumentFragment(),clb||document.createDocumentFragment(),
      h('div',{class:'card'},h('h2',{},'Your starter pack'),h('p',{class:'muted'},'Open Training and Starter downloads in the menu. Upgrade to the full back office when you are ready.'),h('button',{type:'button',class:'btn',onclick:()=>goPanel('training')},'Go to Training')));
    return;}
  if(me.role==='admin'){
    const [st,mem,rq]=await Promise.all([api('/api/admin/stats'),api('/api/admin/members'),api('/api/admin/requests')]);
    const pending=rq.requests.filter(x=>(x.status||'pending')==='pending').length;
    c.append(head('Owner dashboard','Your sales page, members and requests at a glance.'),
      h('div',{class:'tiles'},...[[mem.members.length,'Members'],[mem.members.filter(m=>m.unlocked).length,'Unlocked'],[pending,'Requests waiting'],[st.owner.offer_view||0,'Starter page views']].map(([v,l])=>h('div',{class:'tile'},h('b',{},String(v)),h('span',{},l)))),
      await unmatchedCard()||document.createDocumentFragment(),
      await cashoutsCard()||document.createDocumentFragment(),
      await capaWaitingCard()||document.createDocumentFragment(),
      (()=>{const w=mem.members.filter(x=>x.biz&&!x.biz.approved);return w.length?h('div',{class:'card'},h('h2',{},'Business cards waiting for you'),h('p',{class:'muted'},w.length+' member'+(w.length===1?'':'s')+' asked to show a business card to the people they invite.'),h('button',{type:'button',class:'btn',onclick:()=>goPanel('members')},'Review them')):document.createDocumentFragment();})(),
      h('div',{class:'card'},h('h2',{},'Your pages'),linkLine('Starter page ($37)','/starter'),linkLine('CAPA page','/overview')),
      h('div',{class:'card'},h('h2',{},'Next steps'),h('div',{class:'row'},
        h('button',{type:'button',class:'btn',onclick:()=>goPanel('reqs')},'Review requests'),h('button',{type:'button',class:'btn ghost',onclick:()=>goPanel('training')},'Edit training'),h('button',{type:'button',class:'btn ghost',onclick:()=>goPanel('products')},'Edit products'),h('button',{type:'button',class:'btn ghost',onclick:()=>goPanel('pay')},'Payment methods'))));
    return;}
  const [st,pay,off,tr,ld,cm]=await Promise.all([api('/api/member/stats'),api('/api/member/pay'),api('/api/member/offer'),api('/api/member/training'),api('/api/member/leads').catch(()=>({leads:[]})),api('/api/member/commissions').catch(()=>({rows:[],activeMembers:0}))]);
  const doneN=Object.keys(tr.done).filter(id=>tr.items.some(x=>x.id===id)).length;
  const steps=[
    ['Add a payment method',Object.keys(pay.pay).length>0,'pay','Add'],
    ['Save your CAPA affiliate link',!!String(off.mine.affiliateLink||'').trim(),'pages','Add'],
    ['Complete your first lesson',doneN>0,'training','Start'],
    ['Share your link and get your first visit',(st.stats.offer_view||0)+(st.stats.overview_view||0)>0,null,'Copy link']];
  const firstCourse=(tr.categories||[])[0],fcItems=firstCourse?tr.items.filter(x=>x.category===firstCourse.id):[];
  const visits=(st.stats.offer_view||0)+(st.stats.overview_view||0);
  const steps2=[   // shown once the first four are done
    ['Finish the '+(firstCourse?firstCourse.name:'first')+' course',fcItems.length>0&&fcItems.every(x=>tr.done[x.id]),'training','Continue'],
    ['Get your first lead',(ld.leads||[]).length>0,null,'Copy link'],
    ['Reach 10 visits on your links',visits>=10,null,'Copy link'],
    ['Earn your first commission',(cm.rows||[]).length>0||(cm.activeMembers||0)>0,'commissions','See how']];
  const stage1=steps.every(s=>s[1]),allDone=stage1&&steps2.every(s=>s[1]);
  const shown=stage1?steps2:steps;
  const pct=Math.round(shown.filter(s=>s[1]).length/shown.length*100);
  const ordered=(tr.categories||[]).flatMap(k=>tr.items.filter(x=>x.category===k.id));   // courses in their order, lessons in theirs
  const seq=ordered.length?ordered:tr.items,next=seq.find(x=>!tr.done[x.id]);
  const courseOf=id=>(tr.categories||[]).find(k=>k.id===id),inCourse=id=>seq.filter(x=>x.category===id);
  const nextCourse=next&&courseOf(next.category),cDone=next?inCourse(next.category).filter(x=>tr.done[x.id]).length:0,cTotal=next?inCourse(next.category).length:0;
  const prevDone=nextCourse&&cDone===0?[...(tr.categories||[])].reverse().find(k=>(tr.categories||[]).indexOf(k)<(tr.categories||[]).indexOf(nextCourse)&&inCourse(k.id).length&&inCourse(k.id).every(x=>tr.done[x.id])):null;
  const [clb,cwc,ern]=await Promise.all([capaLinkBox(),capaWaitingCard(),earningsCard()]);
  c.append(head('Welcome back, '+me.name.split(' ')[0],'Here is where you are today.'),
    h('div',{class:'card'},h('div',{class:'row'},h('h2',{style:'margin:0;flex:1'},stage1?(allDone?'Getting started: all done':'Next 4 steps'):'Getting started'),h('strong',{},pct+'%')),stage1&&!allDone?h('p',{class:'ok small',style:'margin:6px 0'},'\u2713 First 4 steps done. Here are the next four.'):null,h('div',{class:'progress','aria-hidden':'true'},h('i',{style:'width:'+pct+'%'})),
      h('ul',{class:'todo'},...shown.map(([t,ok,to,btn])=>h('li',{class:ok?'done':''},h('span',{class:'dot','aria-hidden':'true'},ok?'✓':''),h('span',{class:'t'},t),ok?null:h('button',{type:'button',class:'btn sm ghost',onclick:()=>to?goPanel(to):copy(link('/offer?ref='+off.code))},btn))))),
    ern||document.createDocumentFragment(),
    managePlanCard()||document.createDocumentFragment(),
    capaBox()||document.createDocumentFragment(),
    bizBox()||document.createDocumentFragment(),
    clb||document.createDocumentFragment(),
    cwc||document.createDocumentFragment(),
    tilesOf(st.stats),
    h('div',{class:'card'},h('h2',{},'Your links'),linkLine('Starter page ($37)','/starter?ref='+off.code),capaLine('/overview?ref='+off.code),linkLine('Free sample page','/free?ref='+off.code)),
    h('div',{class:'card'},h('h2',{},'Training'),h('p',{class:'muted'},doneN+' of '+tr.items.length+' lessons complete.'),
      next&&prevDone?h('p',{class:'ok'},'\u2713 You finished '+prevDone.name+'. Next course: '+nextCourse.name+'.'):null,
      next&&nextCourse?h('p',{class:'muted small'},nextCourse.name+': '+cDone+' of '+cTotal+' lessons done'):null,
      next?h('button',{type:'button',class:'btn',onclick:()=>{window._openLesson=next.id;goPanel('training');}},doneN?'Continue: '+next.title:'Start: '+next.title):h('div',{},h('p',{},'\u2713 You have finished every lesson. Well done!'),h('button',{type:'button',class:'btn ghost',onclick:()=>goPanel('training')},'Review any lesson'))));
};

async function trainingPanel(c){
  if(me.role==='admin'){
    const cd=await api('/api/admin/categories');let cats=cd.items.map(x=>({...x}));
    const cbox=h('div'),cmsg=h('span',{class:'muted small',role:'status'});
    const cdraw=()=>{cbox.replaceChildren(...cats.map((k,i)=>{const inp=h('input',{type:'text',maxlength:40,'aria-label':'Course name',style:'flex:1;min-width:180px'});inp.value=k.name;inp.addEventListener('input',()=>{k.name=inp.value;});
      return h('div',{class:'row',style:'margin:6px 0'},inp,
        h('button',{type:'button',class:'btn ghost sm',disabled:i===0,onclick:()=>{[cats[i-1],cats[i]]=[cats[i],cats[i-1]];cdraw();}},'↑'),
        h('button',{type:'button',class:'btn ghost sm',disabled:i===cats.length-1,onclick:()=>{[cats[i+1],cats[i]]=[cats[i],cats[i+1]];cdraw();}},'↓'),
        h('button',{type:'button',class:'btn ghost sm',disabled:cats.length<2,onclick:()=>{cats.splice(i,1);cdraw();}},'Remove'));}));};
    cdraw();
    c.append(head('Training','Members see one Training area. Each course below is a tab inside it, and every lesson belongs to one course.'),
      h('div',{class:'card'},h('h2',{},'Courses'),h('p',{class:'muted'},'Rename, reorder, add or remove courses. A lesson in a removed course moves to the first course.'),cbox,
        h('div',{class:'row'},h('button',{type:'button',class:'btn ghost',onclick:()=>{if(cats.length<12){cats.push({name:''});cdraw();}}},'+ Add course'),
          h('button',{type:'button',class:'btn',onclick:async()=>{cmsg.textContent='Saving...';try{await api('/api/admin/categories',{items:cats});toast('Saved');goPanel('training');}catch(e){cmsg.textContent=e.message;}}},'Save courses'),cmsg)));
    return listEditor(c,{title:'Lessons',sub:'In the lesson text use "# Heading", "- bullet", "1. step" and "Tip: ..." lines. Links starting with https:// become clickable.',load:'/api/admin/training',save:'/api/admin/training',noun:'Lesson',empty:'No lessons yet.',resetable:true,blank:{title:'',minutes:5,summary:'',video:'',body:'',category:cats[0].id},
      fields:[{key:'title',label:'Title'},{key:'category',label:'Course',select:cats.filter(k=>k.id).map(k=>[k.id,k.name])},{key:'minutes',label:'Minutes',num:true},{key:'summary',label:'Short summary'},{key:'video',label:'YouTube link (optional)',ph:'https://www.youtube.com/watch?v=...'},{key:'body',label:'Lesson text',rows:9},{key:'starter',label:'Include in the $37 starter pack',check:true},{key:'monthly',label:'Only for the $12/month plan',check:true}]});
  }
  const d=await api('/api/member/training');let done={...d.done};
  const all=d.items,cats=d.categories,locked=d.locked||[];let cat=cats.length?cats[0].id:null;
  const lessons=()=>all.filter(x=>x.category===cat);
  const wrap=h('div');c.append(wrap);
  const tabs=()=>cats.length<2?null:h('div',{class:'ctabs',role:'tablist'},...cats.map(k=>{const l=all.filter(x=>x.category===k.id),n=l.filter(x=>done[x.id]).length;
    return h('button',{type:'button',role:'tab','aria-selected':String(k.id===cat),class:'ctab'+(k.id===cat?' on':''),onclick:()=>{cat=k.id;renderList();}},k.name,h('small',{},n+'/'+l.length));}));
  const lockedIn=()=>locked.filter(x=>x.category===cat);
  const cta=()=>lockedIn().length?h('div',{class:'card capa-link'},h('span',{class:'cb-tag'},'\ud83d\udd12 Monthly plan \u00b7 '+d.monthly.price),h('h2',{},'Unlock the monthly plan training'),h('p',{},'Fresh lessons on posting your own ads by hand, adapting them for each site, building an email list and staying inside the rules. Cancel any time. Results vary and no income is guaranteed.'),d.monthly.url?h('a',{class:'btn',href:payUrl(d.monthly.url),target:'_blank',rel:'noopener noreferrer'},'Join the '+d.monthly.price+' plan'):h('p',{class:'muted'},'Ask your sponsor or the owner how to join.')):null;
  function renderList(){const list=lessons(),n=list.filter(x=>done[x.id]).length,total=all.filter(x=>done[x.id]).length;
    wrap.replaceChildren(...[head('Training',total+' of '+all.length+' lessons complete'),tabs(),h('div',{class:'progress'},h('i',{style:'width:'+(list.length?n/list.length*100:0)+'%'})),
      ...list.map((x,i)=>h('div',{class:'card',style:'display:flex;gap:14px;align-items:center;flex-wrap:wrap'},
        h('span',{'aria-hidden':'true',style:'display:grid;place-items:center;width:30px;height:30px;border-radius:50%;flex:none;color:#fff;border:2px solid '+(done[x.id]?'var(--ok)':'#cbbfc0')+';background:'+(done[x.id]?'var(--ok)':'#cbbfc0')},done[x.id]?'✓':String(i+1)),
        h('div',{style:'flex:1;min-width:200px'},h('strong',{},x.title),h('div',{class:'muted small'},(x.minutes?x.minutes+' min · ':'')+x.summary)),
        h('button',{type:'button',class:'btn sm '+(done[x.id]?'ghost':''),onclick:()=>open(i)},done[x.id]?'Review':'Open'))),cta(),...lockedIn().map(x=>h('div',{class:'card',style:'display:flex;gap:14px;align-items:center;opacity:.75'},h('span',{'aria-hidden':'true',style:'font-size:22px'},'\ud83d\udd12'),h('div',{style:'flex:1'},h('strong',{},x.title),h('div',{class:'muted small'},(x.minutes?x.minutes+' min \u00b7 ':'')+x.summary))))].filter(Boolean));}
  function open(i){const list=lessons(),x=list[i];
    wrap.replaceChildren(h('button',{type:'button',class:'linkbtn',onclick:renderList},'← All lessons'),
      h('div',{class:'card'},h('div',{class:'muted small'},(cats.find(k=>k.id===cat)||{name:''}).name+' · Lesson '+(i+1)+' of '+list.length+(x.minutes?' · '+x.minutes+' min':'')),h('h1',{},x.title),videoEl(x.video),h('div',{class:'lesson-body'},richText(x.body)),
        h('div',{class:'row',style:'margin-top:20px'},
          h('button',{type:'button',class:'btn '+(done[x.id]?'ghost':''),onclick:async()=>{try{const r=await api('/api/member/training/done',{id:x.id,done:!done[x.id]});done=r.done;open(i);toast(done[x.id]?'Marked complete':'Marked incomplete');}catch(e){toast(e.message);}}},done[x.id]?'✓ Completed (undo)':'Mark as complete'),
          i>0?h('button',{type:'button',class:'btn ghost',onclick:()=>open(i-1)},'← Previous'):null,
          i<list.length-1?h('button',{type:'button',class:'btn ghost',onclick:()=>open(i+1)},'Next lesson →'):null)));window.scrollTo(0,0);}
  renderList();
  if(window._openLesson){const x=all.find(y=>y.id===window._openLesson);window._openLesson=null;if(x){cat=x.category;open(lessons().findIndex(y=>y.id===x.id));}}
}
PANELS.training=c=>trainingPanel(c);

PANELS.products=async c=>{
  if(me.role==='admin')return listEditor(c,{title:'Products',sub:'What unlocked members get access to. Each product has a button that opens your access link.',load:'/api/admin/products',save:'/api/admin/products',noun:'Product',empty:'No products yet. Add the first one.',blank:{title:'',description:'',image:'',url:'',button:'Open'},
    fields:[{key:'title',label:'Name'},{key:'description',label:'Description',rows:3},{key:'image',label:'Picture link (https, optional)'},{key:'url',label:'Access link (https)',hint:'Where the member goes to use or download it'},{key:'button',label:'Button text',ph:'Open'},{key:'starter',label:'Include in the $37 starter pack',check:true}]});
  const d=await api('/api/member/products');c.append(head('Products','Everything included with your upgrade.'));
  if(!d.items.length){c.append(h('div',{class:'card'},h('p',{class:'muted'},'Products will appear here soon.')));return;}
  c.append(h('div',{class:'grid'},...d.items.map(x=>h('div',{class:'gcard'},x.image?h('img',{src:x.image,alt:'',loading:'lazy',referrerpolicy:'no-referrer'}):null,h('div',{class:'gb'},h('h3',{},x.title),x.description?h('p',{class:'muted'},x.description):null,h('a',{class:'btn',href:x.url,target:'_blank',rel:'noopener noreferrer'},x.button||'Open'))))));
};

PANELS.bonuses=async c=>{
  if(me.role==='admin')return listEditor(c,{title:'Bonuses',sub:'Free downloads for unlocked members. Use a share link from Google Drive, Dropbox or similar.',load:'/api/admin/downloads',save:'/api/admin/downloads',noun:'Bonus',empty:'No bonuses yet.',blank:{title:'',description:'',url:'',image:''},
    fields:[{key:'title',label:'Title'},{key:'description',label:'Short description'},{key:'url',label:'Download link (https)'},{key:'image',label:'Picture for the starter page',image:true},{key:'starter',label:'Include in the $37 starter pack (members can add it to their starter page)',check:true}]});
  const d=await api('/api/member/downloads');let bp={eligible:false,picked:[]};try{bp=await api('/api/member/bonus-pick');}catch{}
  c.append(head('Bonus downloads','Yours to keep as an unlocked member.'+(bp.eligible?' On the monthly plan you can also choose which starter bonuses show on your starter page.':'')));
  if(!d.items.length){c.append(h('div',{class:'card'},h('p',{class:'muted'},'No bonuses are available yet. Check back soon.')));return;}
  let picked=[...bp.picked];const count=h('span',{class:'muted small',role:'status'});
  const note=()=>{count.textContent=picked.length?picked.length+' of 6 chosen for your starter page.':'None chosen: your starter page shows the owner\u2019s default six.';};
  const save=async()=>{try{await api('/api/member/bonus-pick',{ids:picked});note();}catch(e){count.textContent=e.message;}};
  if(bp.eligible){c.append(h('div',{class:'card'},h('strong',{},'Your starter page bonuses'),h('p',{class:'muted small'},'Press \u201cAdd to my starter page\u201d on up to 6 bonuses marked as starter bonuses. Everything marked is included for anyone who buys through your link.'),count));note();}
  c.append(h('div',{class:'grid'},...d.items.map(x=>{const row=h('div',{class:'gb'},h('h3',{},x.title),x.description?h('p',{class:'muted'},x.description):null,h('a',{class:'btn',href:x.url,target:'_blank',rel:'noopener noreferrer'},'Download'));
    if(bp.eligible&&x.starter){const b=h('button',{type:'button',class:'btn ghost',style:'margin-left:8px'});const upd=()=>{b.textContent=picked.includes(x.id)?'Remove from my starter page':'Add to my starter page';};upd();
      b.onclick=async()=>{if(picked.includes(x.id))picked=picked.filter(i=>i!==x.id);else{if(picked.length>=6){toast('You can show up to 6 bonuses.');return;}picked.push(x.id);}upd();await save();};row.append(b);}
    return h('div',{class:'gcard'},row);})));
};


// Owner picture upload: the browser shrinks the picture to a JPEG, the server checks it and stores it in a named spot.
function shrinkImage(file,max,ok,bad){
  const img=new Image(),u=URL.createObjectURL(file);
  img.onload=()=>{const r=Math.min(1,max/Math.max(img.width,img.height)),w=Math.max(1,Math.round(img.width*r)),hh=Math.max(1,Math.round(img.height*r)),cv=document.createElement('canvas');cv.width=w;cv.height=hh;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,hh);x.drawImage(img,0,0,w,hh);let q=.85,d=cv.toDataURL('image/jpeg',q);while(d.length>400000&&q>.3){q-=.1;d=cv.toDataURL('image/jpeg',q);}URL.revokeObjectURL(u);ok(d);};
  img.onerror=()=>{URL.revokeObjectURL(u);bad();};img.src=u;
}
function imagePicker(slot,initial,onChange){
  let cur=initial||'';
  const prev=h('div',{class:'pp-prev'}),msg=h('span',{class:'muted small',role:'status'}),file=h('input',{type:'file',accept:'image/*',style:'display:none'});
  const draw=()=>{prev.replaceChildren(cur?h('img',{src:cur,alt:'',style:'max-width:100%;max-height:100%;object-fit:contain'}):h('span',{class:'muted small'},'No picture'));};
  prev.style.cssText='width:120px;height:90px;border:1px dashed #cdbcbc;border-radius:8px;display:flex;align-items:center;justify-content:center;background:#faf6f6;overflow:hidden;flex:none';
  const set=u=>{cur=u;draw();onChange(u);};
  file.addEventListener('change',()=>{const f=file.files[0];file.value='';if(!f)return;if(!/^image\//.test(f.type)){msg.textContent='Please choose an image file.';return;}
    msg.textContent='Uploading...';shrinkImage(f,900,async d=>{try{const r=await api('/api/admin/image',{slot,data:d});set(r.url);msg.textContent='Uploaded. Press Save at the bottom to publish.';}catch(e){msg.textContent=e.message;}},()=>{msg.textContent='That picture could not be read.';});});
  const rm=async()=>{try{if(/^\/pimg\//.test(cur))await api('/api/admin/image',{slot,remove:true});set('');msg.textContent='Removed. Press Save at the bottom to publish.';}catch(e){msg.textContent=e.message;}};
  draw();
  return h('div',{class:'row',style:'align-items:center;gap:12px;margin:6px 0'},prev,h('div',{},h('div',{class:'row'},h('button',{type:'button',class:'btn sm',onclick:()=>file.click()},'Choose picture'),h('button',{type:'button',class:'btn sm ghost',onclick:rm},'Remove')),file,h('div',{},msg)));
}
function bonusEditor(prefix,text){
  const lines=String(text||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,6).map(x=>{const [t,...r]=x.split('|');return [t.trim(),r.join('|').trim()];});
  const rows=[];const box=h('div',{});
  for(let n=0;n<6;n++){const st={title:(lines[n]||['',''])[0],img:(lines[n]||['',''])[1]};rows.push(st);
    const ti=h('input',{type:'text',maxlength:60,placeholder:'Bonus '+(n+1)+' title'});ti.value=st.title;ti.addEventListener('input',()=>{st.title=ti.value;});
    box.append(h('div',{style:'border:1px solid #eadcdc;border-radius:10px;padding:10px;margin:8px 0'},ti,imagePicker(prefix+(n+1),st.img,u=>{st.img=u;})));}
  return {el:box,get value(){return rows.filter(r=>r.title.trim()).map(r=>r.title.trim().replace(/\|/g,'/')+(r.img?' | '+r.img:'')).join('\n');}};
}
async function pagesForm(c,admin){
  const d=admin?await api('/api/admin/offer'):await api('/api/member/offer');
  const keys=admin?FIELDS.map(x=>x[0]):d.fields,vals=admin?d.offer:d.mine,defs=admin?null:d.defaults;const inputs={};
  const form=h('div',{class:'card'});
  for(const [k,label,hint,rows] of FIELDS){if(!keys.includes(k))continue;
    const IMGSLOTS={artwork:'art',starterArtwork:'sart',starterHeroImage:'shero',starterShot:'shot'};
    if(admin&&IMGSLOTS[k]){const st={value:vals[k]||''};inputs[k]=st;form.append(h('label',{},label,h('span',{class:'hint'},hint)),imagePicker(IMGSLOTS[k],st.value,u=>{st.value=u;}));continue;}
    if(admin&&(k==='bonuses'||k==='starterBonuses')){const be=bonusEditor(k==='bonuses'?'b':'sb',vals[k]);inputs[k]=be;form.append(h('label',{},label,h('span',{class:'hint'},hint)),be.el);continue;}
    const i=rows>1?h('textarea',{rows}):h('input',{type:'text'});i.value=vals[k]||'';
    if(defs){const dv=String(defs[k]||'').replace(/\s+/g,' ').slice(0,90);i.placeholder=dv?'Default: '+dv:'(no default)';}
    inputs[k]=i;form.append(h('label',{},label,h('span',{class:'hint'},hint)),i);}
  let en;if(admin){en=h('input',{type:'checkbox'});en.checked=d.offer.enabled!==false;form.append(h('label',{class:'check'},en,' Show this offer'));}
  const msg=h('span',{class:'muted small',role:'status'});
  const save=h('button',{type:'button',class:'btn',onclick:async()=>{msg.textContent='Saving...';try{const b={};for(const k in inputs)b[k]=inputs[k].value;if(admin)b.enabled=en.checked;await api(admin?'/api/admin/offer':'/api/member/offer',b);msg.textContent='Saved.';toast('Saved');}catch(e){msg.textContent=e.message;}}},'Save');
  const prev=admin?h('button',{type:'button',class:'btn ghost',onclick:()=>renderOffer({title:inputs.capaAdTitle.value,text:inputs.capaAdText.value,button:inputs.capaAdButton.value,link:'/overview'})},'Preview login ad'):null;
  c.append(form,h('div',{class:'row'},save,prev,msg));
}
PANELS.pages=async c=>{
  c.append(head(me.role==='admin'?'Default pages':'My links',me.role==='admin'?'The default wording and pictures on every page. Members on the monthly plan can rebrand the wording on their own copy. Prices, terms and payment text stay yours.':'Copy your links, rebrand your pages and save your own CAPA affiliate link.'));
  if(me.role==='member'){try{me.capaStatus=(await api('/api/member/capa')).status;}catch{}}
  const code=me.role==='admin'?null:(await api('/api/member/offer')).code;
  c.append(h('div',{class:'card'},h('h2',{},me.role==='admin'?'Default pages':'Your links — share these'),linkLine('Starter page ($37)',code?'/starter?ref='+code:'/starter'),capaLine(code?'/overview?ref='+code:'/overview'),linkLine('Free sample page',code?'/free?ref='+code:'/free')));
  if(me.role==='member'){
    const mo=await api('/api/member/offer');
    if(!mo.capaOk)c.append(h('div',{class:'card'},h('h2',{},'Your own CAPA link'),h('p',{class:'muted'},'\ud83d\udd12 Locked. You can save your own CAPA affiliate link after you join CAPA and your sponsor confirms it.'),h('button',{type:'button',class:'btn',onclick:()=>goPanel('home')},'Go to the CAPA box on Home')));
    if(!mo.rebrand){const mp=me.monthlyPlan||{};c.append(h('div',{class:'card'},h('h2',{},'Rebrand your pages \u2014 monthly plan'),h('p',{class:'muted'},'Members on the '+(mp.price||'$12/month')+' plan can change the headline, sub-headline, button text and video on their own copy of the sales pages. Everything else, including prices, terms and payment details, stays as set by the owner.'),mp.url?h('a',{class:'btn',href:payUrl(mp.url),target:'_blank',rel:'noopener noreferrer'},'Join the monthly plan'):h('p',{class:'muted small'},'Ask the owner how to join the monthly plan.')));}
    if(mo.fields.length)await pagesForm(c,false);
    return;}
  await pagesForm(c,me.role==='admin');
};

PANELS.pay=async c=>{
  const admin=me.role==='admin';const d=await api(admin?'/api/admin/pay':'/api/member/pay');const code=admin?null:(await api('/api/member/offer')).code;
  c.append(head(admin?'Payments':'My payments',admin?'Your own payment methods. Visitors see these when their sponsor has none.':'People you invite pay you directly on your sales page, and you unlock them once you have been paid. Leave all empty to use the owner’s methods.'));
  const inputs={},form=h('div',{class:'card'});
  for(const k of PAYKEYS){const i=h('input',{type:'text',maxlength:400});i.value=d.pay[k]||'';if(!admin&&d.ownerPay&&d.ownerPay[k])i.placeholder='Owner default: '+d.ownerPay[k];inputs[k]=i;form.append(h('label',{},LABEL[k],h('span',{class:'hint'},PAYHINT[k])),i);}
  const msg=h('span',{class:'muted small',role:'status'});
  const base=code?'/offer?ref='+code:'/offer',built=h('input',{type:'text',readonly:true,'aria-label':'Payment link'}),checks={};
  const upd=()=>{const on=PAYKEYS.filter(k=>checks[k].checked);built.value=link(base)+(on.length?(base.includes('?')?'&':'?')+'pay='+on.join(','):'');};
  const bx=h('div',{class:'row'},...PAYKEYS.map(k=>{const cb=h('input',{type:'checkbox'});cb.checked=!!(d.pay[k]);cb.onchange=upd;checks[k]=cb;return h('label',{class:'check',style:'margin:0'},cb,LABEL[k]);}));
  c.append(form,h('div',{class:'row'},h('button',{type:'button',class:'btn',onclick:async()=>{msg.textContent='Saving...';try{const b={};for(const k in inputs)b[k]=inputs[k].value;await api(admin?'/api/admin/pay':'/api/member/pay',b);msg.textContent='Saved.';toast('Saved');}catch(e){msg.textContent=e.message;}}},'Save payment methods'),msg),
    h('div',{class:'card',style:'margin-top:18px'},h('h2',{},'Build a payment link'),h('p',{class:'muted'},'Choose which saved methods the sales page shows, then copy the link.'),bx,h('div',{class:'linkrow'},built,h('button',{type:'button',class:'btn ghost sm',onclick:()=>copy(built.value)},'Copy'))));
  upd();
};

function avatarEl(photo,name,cls){
  if(photo)return h('img',{class:'av-img '+(cls||''),src:photo,alt:''});
  const ini=String(name||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  return h('span',{class:'av-ini '+(cls||''),'aria-hidden':'true'},ini);
}
// Picture picker: shrinks the chosen image to a small square JPEG in the browser, then uploads it.
function photoPicker(current,url,onChange){
  const prev=h('div',{class:'photo-prev'},avatarEl(current,me.name||'Owner','big-av'));
  const msg=h('span',{class:'muted small',role:'status'});
  const file=h('input',{type:'file',accept:'image/*',style:'display:none'});
  const send=async body=>{msg.textContent='Saving...';try{const r=await api(url,body);prev.replaceChildren(avatarEl(r.photo,me.name||'Owner','big-av'));onChange&&onChange(r.photo);msg.textContent=r.photo?'Picture saved.':'Picture removed.';toast(r.photo?'Picture saved':'Picture removed');}catch(e){msg.textContent=e.message;}};
  file.addEventListener('change',()=>{const f=file.files[0];if(!f)return;if(!/^image\//.test(f.type)){msg.textContent='Please choose an image file.';return;}
    const img=new Image(),u=URL.createObjectURL(f);img.onload=()=>{const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d'),m=Math.min(img.width,img.height);x.fillStyle='#fff';x.fillRect(0,0,S,S);x.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,S,S);URL.revokeObjectURL(u);send({data:cv.toDataURL('image/jpeg',0.85)});file.value='';};
    img.onerror=()=>{msg.textContent='That picture could not be read.';};img.src=u;});
  return h('div',{class:'photo-row'},prev,h('div',{},h('div',{class:'row'},h('button',{type:'button',class:'btn sm',onclick:()=>file.click()},'Upload picture'),h('button',{type:'button',class:'btn sm ghost',onclick:()=>send({remove:true})},'Remove')),file,msg,h('p',{class:'muted small',style:'margin:6px 0 0'},'A square photo of your face or logo works best.')));
}
function heroStrip(){
  const s=me&&me.sponsorCard;if(!s)return null;
  const ini=(s.name||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase();
  const bits=[];
  if(s.email)bits.push(h('a',{href:'mailto:'+s.email},s.email));
  if(s.phone)bits.push(h('a',{href:'tel:'+s.phone.replace(/[^0-9+]/g,'')},s.phone));
  if(s.link)bits.push(h('a',{href:s.link,target:'_blank',rel:'noopener noreferrer'},'Message me'));
  return h('div',{class:'hero-strip'},h('div',{class:'hs-in'},avatarEl(s.photo,s.name,'hs-av'),
    h('div',{class:'hs-who'},h('span',{class:'hs-k'},s.who),h('strong',{},s.name)),
    s.business?h('div',{class:'hs-biz'},h('span',{class:'hs-k'},'Primary business'),h('strong',{},s.business)):null,
    bits.length?h('div',{class:'hs-contact'},...bits):null));
}
PANELS.profile=async c=>{
  const admin=me.role==='admin';
  const d=await api(admin?'/api/admin/profile':'/api/member/profile'),p=d.profile||{};if(admin)d.name='';
  c.append(head('My profile',admin?'This is what members with no sponsor see in the banner at the top of their back office. Fill in only what you are happy to share.':'This is what the people you invite see in the banner at the top of their back office. Fill in only what you are happy to share.'));
  const f={name:h('input',{type:'text',maxlength:60,placeholder:'Your name'}),business:h('input',{type:'text',maxlength:60,placeholder:'Your business name'}),email:h('input',{type:'text',maxlength:254,placeholder:'you@example.com'}),phone:h('input',{type:'text',maxlength:25,placeholder:'Optional'}),link:h('input',{type:'text',maxlength:300,placeholder:'https://... (Messenger, WhatsApp or similar)'}),bizLink:h('input',{type:'text',maxlength:300,placeholder:'https://...'}),bizText:h('textarea',{maxlength:160,rows:2,placeholder:'One or two plain sentences about what it is'}),bizPrice:h('input',{type:'text',maxlength:40,placeholder:'For example: $49 one-time, or $19/month, or Free'}),bizNote:h('input',{type:'text',maxlength:140,placeholder:'Small line under the price (optional)'}),bizButton:h('input',{type:'text',maxlength:30,placeholder:'See the offer'})};
  for(const k in f)f[k].value=p[k]||'';
  const msg=h('span',{class:'muted small',role:'status'});
  c.append(h('div',{class:'card'},h('h2',{},'Your picture'),photoPicker(d.photo,admin?'/api/admin/avatar':'/api/member/avatar',p=>{me.photo=p;}),h('hr',{style:'border:0;border-top:1px solid #eadcdc;margin:18px 0'}),admin?h('label',{},'Your name',h('span',{class:'hint'},'Shown on the banner.'),f.name):h('p',{class:'muted'},'Your name on the banner: '+d.name),
    h('label',{},'Primary business',h('span',{class:'hint'},'Shown next to your name.'),f.business),
    h('label',{},'Contact email',f.email),h('label',{},'Contact phone',h('span',{class:'hint'},'Optional. Leave empty if you prefer not to share.'),f.phone),
    h('label',{},'Message link',h('span',{class:'hint'},'Optional full https:// link where people can message you.'),f.link)),
    h('div',{class:'card'},h('h2',{},'Your business card'),h('p',{class:'muted'},admin?'Optional. Members who have no sponsor card see this on their Home page, in the same style as the CAPA card. It needs no approval. Your business name is the "Primary business" above.':'Optional. The people you invite see a card on their Home page for the business above, in the same style as the CAPA card. The owner approves it first, and it needs approving again whenever you change it. Only promote a real business you use yourself. No income claims, nothing misleading, nothing illegal or adult.'),
      admin?null:h('p',{},d.bizApproved?h('span',{class:'pill ok'},'APPROVED \u00b7 showing'):(p.bizLink?h('span',{class:'pill lock'},'WAITING FOR OWNER APPROVAL'):h('span',{class:'muted small'},'Not set up. Fill in your business name above, then a link and a short line below.'))),
      h('label',{},'Short description',h('span',{class:'hint'},'Plain text, up to 160 characters.'),f.bizText),h('label',{},'Price',h('span',{class:'hint'},'Shown big on the card.'),f.bizPrice),h('label',{},'Under the price',h('span',{class:'hint'},'Optional small line, for example who gets paid.'),f.bizNote),h('label',{},'Button words',h('span',{class:'hint'},'Optional. "(opens a new site)" is added for you.'),f.bizButton),h('label',{},'Link to your business',h('span',{class:'hint'},'A full https:// link.'),f.bizLink)),
    h('div',{class:'row'},h('button',{type:'button',class:'btn',onclick:async()=>{msg.textContent='Saving...';try{const b={};for(const k in f)b[k]=f[k].value;await api(admin?'/api/admin/profile':'/api/member/profile',b);msg.textContent='Saved.';toast('Saved');}catch(e){msg.textContent=e.message;}}},'Save'),msg));
};
PANELS.leads=async c=>{
  const admin=me.role==='admin',d=await api(admin?'/api/admin/leads':'/api/member/leads');
  c.append(head(admin?'Leads':'My leads',admin?'Everyone who signed up on a free sample page, with the member whose link they used.':'People who signed up on your free sample page and agreed to hear from you. Export the file and add it to your autoresponder.'));
  if(!admin)c.append(h('div',{class:'card'},h('h2',{},'Your free sample page — share this link'),linkLine('Free sample page','/free?ref='+d.code)));
  const card=h('div',{class:'card'});c.append(card);
  card.append(h('div',{class:'row',style:'justify-content:space-between;align-items:center'},h('strong',{},d.leads.length+' lead'+(d.leads.length===1?'':'s')),h('a',{class:'btn sm',href:admin?'/api/admin/leads.csv':'/api/member/leads.csv'},'Export CSV')));
  card.append(h('p',{class:'muted small'},'Only email people who agreed, include an unsubscribe link and your mailing address, and never re-import someone who unsubscribed.'));
  if(!d.leads.length){card.append(h('p',{class:'muted'},'No leads yet.'));return;}
  card.append(...d.leads.map(x=>h('div',{class:'req'},h('div',{},h('strong',{},x.name),' ',h('span',{class:'meta'},'<'+x.email+'>')),
    h('div',{class:'meta'},date(x.at)+(admin?' · member: '+(x.ref||'owner'):'')),
    h('div',{class:'row',style:'margin-top:6px'},h('button',{type:'button',class:'btn sm ghost',onclick:async()=>{if(!confirm('Delete this lead?'))return;try{await api(admin?'/api/admin/leads/delete':'/api/member/leads/delete',{id:x.id});toast('Deleted');goPanel('leads');}catch(e){toast(e.message);}}},'Delete')))));
};
PANELS.stats=async c=>{
  if(me.role==='admin'){const s=await api('/api/admin/stats');c.append(head('Stats','Visits and clicks on your default pages, and on each member’s page.'),tilesOf(s.owner),h('div',{class:'card'},h('h2',{},'Your pages, last 14 days'),statsTable(s.owner)));
    if(s.members.length)c.append(h('div',{class:'card'},h('h2',{},'Members'),h('div',{style:'overflow-x:auto'},h('table',{class:'st'},h('tr',{},...['Member','Starter page','CAPA page','Join clicks','Pay clicks','Requests'].map(x=>h('th',{},x))),...s.members.map(x=>h('tr',{},...[x.name,x.offer_view||0,x.overview_view||0,x.join_click||0,x.pay_click||0,x.request||0].map(v=>h('td',{},String(v)))))))));return;}
  const s=await api('/api/member/stats');c.append(head('Stats','Visits and clicks on your links.'),tilesOf(s.stats),h('div',{class:'card'},h('h2',{},'Last 14 days'),statsTable(s.stats)));
};

PANELS.reqs=async c=>{
  const admin=me.role==='admin';c.append(head(admin?'Requests':'People who paid me',admin?'Buyers with a sponsor pay two people: the sponsor confirms the referral payment, you confirm the fee, and they unlock automatically. Buyers without a sponsor pay only you.':'Check your payment app, then confirm the referral payment. The owner confirms the fee, and your buyer is unlocked when both are confirmed.'));
  const card=h('div',{class:'card'});c.append(card);
  const load=async()=>{const d=await api(admin?'/api/admin/requests':'/api/member/requests');card.replaceChildren(reqRows(d.requests,admin,load));};await load();
};


const usd=c=>'$'+(c/100).toFixed(2),dshort=v=>String(v||'').slice(0,10);
const sTag=st=>h('span',{class:'pill '+(st==='paid'||st==='payable'?'ok':'lock')},{pending:'Waiting',payable:'Ready to pay',paid:'Paid',reversed:'Reversed'}[st]||st);
PANELS.commissions=async c=>{
  if(me.role==='admin'){
    const d=await api('/api/admin/commissions');
    const hook=(label,url,on,how)=>h('div',{style:'margin:10px 0'},h('strong',{},label),h('div',{class:'keybox'},h('input',{type:'text',readonly:true,value:url,'aria-label':label}),h('button',{type:'button',class:'btn ghost sm',onclick:()=>copy(url)},'Copy')),h('div',{class:'muted small'},(on?'\u2713 Secret is set on the server. ':'Not switched on: set the secret on the server first. ')+how));
    c.append(head('Commissions','Paid to the member who referred each monthly subscriber: '+d.settings.pct+'% of each payment, one level only, ready '+d.settings.holdDays+' days after the payment. A refund takes the latest one back.'),
      h('div',{class:'tiles'},...[[usd(d.totals.payable),'Ready to pay'],[usd(d.totals.pending),'Waiting'],[usd(d.totals.paid),'Paid']].map(([v,l])=>h('div',{class:'tile'},h('b',{},v),h('span',{},l)))),
      h('div',{class:'card'},h('h2',{},'Payment webhook'),h('p',{class:'muted'},'Point your payment platform here. When someone pays, renews, fails, cancels or is refunded, their monthly plan updates by itself.'),
        hook('Stripe (Stripe\u2019s own format)',d.hooks.stripe,d.hooks.stripeOn,'Events: invoice.paid, invoice.payment_failed, customer.subscription.deleted, charge.refunded. Secret: STRIPE_WEBHOOK_SECRET.'),
        hook('Any other platform (signed JSON)',d.hooks.generic,d.hooks.genericOn,'Send JSON {id, type, email, amount_cents} with header X-Signature = hex HMAC-SHA256 of the body. type is payment_succeeded, payment_failed, canceled or refunded. Secret: MONTHLY_WEBHOOK_SECRET.')));
    const payable=d.rows.filter(r=>r.status==='payable'||r.status==='pending'),card=h('div',{class:'card'},h('h2',{},'Ledger'));
    if(!d.rows.length)card.append(h('p',{class:'muted'},'No commissions yet. They appear when a referred member\u2019s monthly payment arrives.'));
    for(const r of d.rows)card.append(h('div',{class:'req'},h('strong',{},usd(r.commission_cents)),' to '+r.referrer_name+' ',sTag(r.status),h('div',{class:'meta'},(r.kind==='starter'?'Starter pack from ':'Monthly plan from ')+r.subscriber_name+' \u00b7 payment '+usd(r.payment_cents)+' \u00b7 '+r.pct+'% \u00b7 '+dshort(r.created)+(r.status==='pending'||r.status==='payable'?' \u00b7 ready '+dshort(r.payable_after):'')+(r.paid_at?' \u00b7 paid '+dshort(r.paid_at):'')+(r.reversed_after_paid?' \u00b7 REVERSED AFTER PAYING: ask for it back':'')),
      r.status==='payable'?h('div',{class:'row',style:'margin-top:6px'},h('button',{type:'button',class:'btn sm',onclick:async()=>{try{await api('/api/admin/commissions/pay',{ids:[r.id]});toast('Marked paid');goPanel('commissions');}catch(e){toast(e.message);}}},'Mark as paid')):null));
    c.append(card);return;}
  const d=await api('/api/member/commissions');
  c.append(head('Commissions','You earn '+d.pct+'% of each monthly payment from the people you referred, for as long as they stay subscribed. Each one is ready to pay '+d.holdDays+' days after the payment, and a refund takes it back. One level only.'),
    h('div',{class:'tiles'},...[[usd(d.totals.payable),'Ready to be paid'],[usd(d.totals.pending),'Waiting for the '+d.holdDays+' days'],[usd(d.totals.paid),'Paid to you']].map(([v,l])=>h('div',{class:'tile'},h('b',{},v),h('span',{},l)))));
  const card=h('div',{class:'card'},h('h2',{},'Your commissions'));
  if(!d.rows.length)card.append(h('p',{class:'muted'},'Nothing yet. When someone you referred joins the monthly plan, each payment shows here. Results vary and no income is guaranteed.'));
  for(const r of d.rows)card.append(h('div',{class:'req'},h('strong',{},usd(r.commission_cents)),' ',sTag(r.status),h('div',{class:'meta'},(r.kind==='starter'?'Starter pack from ':'Monthly plan from ')+r.who+' \u00b7 payment '+usd(r.payment_cents)+' \u00b7 '+dshort(r.created)+(r.status==='pending'||r.status==='payable'?' \u00b7 ready '+dshort(r.payable_after):'')+(r.paid_at?' \u00b7 paid '+dshort(r.paid_at):''))));
  c.append(card);
};

PANELS.members=async c=>{
  const d=await api('/api/admin/members');c.append(head('Members','Everyone with an account. Unlock or lock access here.'));
  const card=h('div',{class:'card'});c.append(card);
  card.append(...(d.members.length?d.members.map(x=>h('div',{class:'req'},h('div',{},h('strong',{},x.name),' ',h('span',{class:'meta'},'<'+x.email+'>'),' ',h('span',{class:'pill '+(x.unlocked?'ok':'lock')},x.unlocked?'UNLOCKED':'LOCKED')),
    h('div',{class:'meta'},(x.sponsor?'Sponsor: '+x.sponsor+' · ':'')+(x.unlocked&&x.unlocked_by?'Unlocked by '+x.unlocked_by+' · ':'')+x.customised+' page field(s) changed · /offer?ref='+x.code),
    h('div',{class:'row',style:'margin-top:8px'},h('button',{type:'button',class:'btn sm ghost',onclick:async()=>{try{await api('/api/admin/member-unlock',{code:x.code,unlocked:!x.unlocked});toast('Updated');goPanel('members');}catch(e){toast(e.message);}}},x.unlocked?'Lock':'Unlock'),h('button',{type:'button',class:'btn sm ghost',style:'margin-left:8px',onclick:async()=>{try{await api('/api/admin/monthly',{code:x.code,active:!x.monthly});toast('Updated');goPanel('members');}catch(e){toast(e.message);}}},x.monthly?'End monthly plan':'Give monthly plan'),x.monthly?h('span',{class:'pill ok',style:'margin-left:8px'},'MONTHLY'):null),
    x.biz?h('div',{class:'meta',style:'margin-top:8px;overflow-wrap:anywhere'},h('strong',{},'Business card: '+(x.biz.name||'(no name)')+' '),h('span',{class:'pill '+(x.biz.approved?'ok':'lock')},x.biz.approved?'SHOWING':'NEEDS APPROVAL'),h('div',{},x.biz.text),h('a',{href:x.biz.link,target:'_blank',rel:'noopener noreferrer'},x.biz.link),
      h('div',{class:'row',style:'margin-top:6px'},h('button',{type:'button',class:'btn sm '+(x.biz.approved?'ghost':''),onclick:async()=>{try{await api('/api/admin/biz',{code:x.code,approved:!x.biz.approved});toast('Updated');goPanel('members');}catch(e){toast(e.message);}}},x.biz.approved?'Hide':'Approve'),
        h('button',{type:'button',class:'btn sm ghost',onclick:async()=>{if(!confirm('Remove this business card?'))return;try{await api('/api/admin/biz',{code:x.code,remove:true});toast('Removed');goPanel('members');}catch(e){toast(e.message);}}},'Remove'))):null)):[h('p',{class:'muted'},'No members yet.')]));
};

// locked member: one clear upgrade screen
function finalBox(){const cb=h('input',{type:'checkbox',id:'final'+Math.random().toString(36).slice(2)});return {el:h('label',{class:'check',style:'margin:12px 0'},cb,' I understand direct payments are final and not refundable. All sales are final.'),ok:()=>cb.checked};}
function offerSeen(){try{return sessionStorage.getItem('capaSeen')==='1';}catch{return false;}}
function renderOffer(preview){
  const done=()=>{if(!preview){try{sessionStorage.setItem('capaSeen','1');}catch{}}renderApp();};
  const c=preview||me.capa;
  $('#app').replaceChildren(h('div',{class:'oto'},
    h('div',{class:'oto-top'},h('span',{},'Optional offer'),h('button',{type:'button',class:'oto-skip',onclick:done},'Skip This Offer →')),
    h('div',{class:'oto-stage'},h('div',{class:'oto-card'},
      h('div',{class:'oto-eb'},'Optional offer'),h('h1',{},c.title||'Recommended for you'),h('p',{class:'oto-sub'},c.text||''),
      h('a',{class:'oto-btn',href:c.link,target:'_blank',rel:'noopener noreferrer',onclick:()=>setTimeout(done,150)},c.button||'See the offer'),
      c.needLink?h('button',{type:'button',class:'oto-no',onclick:()=>{done();goPanel('pages');}},'Add my own CAPA link (this screen stops once you do)'):null,
      h('button',{type:'button',class:'oto-no',onclick:done},'No thanks, continue to dashboard'),
      h('p',{class:'oto-fine'},'Advertisement. We may earn a commission if you join.')))));
}
function managePlanCard(){   // members who pay by card: where to cancel or update the card
  const mp=me&&me.monthlyPlan;if(!mp||!mp.active||mp.via==='owner')return null;
  return h('div',{class:'card'},h('div',{class:'row'},h('h2',{style:'margin:0;flex:1'},'Your '+mp.price+' plan'),h('span',{class:'pill ok'},'ACTIVE')),
    h('p',{class:'muted'},mp.portal?'Update your card, see your receipts or cancel. If you cancel, you keep access until the end of the period you already paid for.':'To cancel or update your card, use the link in your payment receipt email from Stripe. If you cancel, you keep access until the end of the period you already paid for.'),
    mp.portal?h('a',{class:'btn ghost',href:mp.portal,target:'_blank',rel:'noopener noreferrer'},'Manage or cancel your plan'):null);
}
// Stripe checkout links open with the member's account email already filled in, so the payment matches their account.
function payUrl(u){try{const x=new URL(u);if(/(^|\.)stripe\.com$/.test(x.hostname)&&me&&me.email){x.searchParams.set('prefilled_email',me.email);}return x.href;}catch{return u;}}
function monthlyPlanCard(full){
  const mp=me&&me.monthlyPlan;if(!mp||mp.active)return null;
  return h('div',{class:'card'},h('span',{class:'cb-tag'},(full?'Unlocks the full back office \u00b7 ':'Monthly plan \u00b7 ')+mp.price),h('h2',{},full?'The '+mp.price+' plan':'Training that keeps growing'),
    full?h('ul',{},h('li',{},'Your own links and payment buttons'),h('li',{},'Your leads, stats and commissions'),h('li',{},'All the training and products'),h('li',{},'Fresh lessons every month on posting your own ads by hand, building an email list and staying inside the rules')):null,
    h('p',{},(full?'It opens by itself as soon as your first payment goes through. ':'Fresh lessons every month on posting your own ads by hand, adapting them for each site, building an email list and staying inside the rules. ')+'Cancel any time. Results vary and no income is guaranteed.'),
    mp.url?h('a',{class:'btn lg',href:payUrl(mp.url),target:'_blank',rel:'noopener noreferrer'},'Join the '+mp.price+' plan'):h('div',{},h('button',{type:'button',class:'btn lg',disabled:true},'Join the '+mp.price+' plan'),h('p',{class:'muted small'},'The payment link is not switched on yet. Please check back soon.')));
}
PANELS.upgrade=async c=>{
  const d=await api('/api/member/upgrade'),last=d.mine[0];
  if(d.unlocked||(last&&last.status==='approved')){await boot();return;}
  const pending=last&&last.status==='pending',split=d.split;
  if(!d.fullOn&&!pending){   // the $129 full upgrade is switched off: starter pack, then the monthly plan opens everything
    const needStarter=!d.starter&&d.starterReq!=='approved';
    c.append(head(needStarter?'Upgrade your account':'Unlock the full back office',needStarter?'Start with the $37 starter pack. The $12/month plan then opens the full back office.':'You have the starter pack. The $12/month plan opens the full back office.'));
    if(needStarter)c.append(h('div',{class:'card'},h('h3',{},'What you get with the starter pack'),h('ul',{},h('li',{},'Ready-to-post copy-and-paste ads'),h('li',{},'Quick-start training that shows you what to do'),h('li',{},'Starter downloads: swipe files and templates to keep'))),starterCard());
    c.append(monthlyPlanCard(true)||document.createDocumentFragment());
    return;
  }
  const total=split?'Pay '+(d.referralAmount||'')+' to '+d.sponsor+' and '+(d.feeAmount||'')+' to the owner.':'You pay the owner directly with one of the options below.';
  c.append(head(me.starter?'Upgrade to the full back office':'Upgrade your account',me.starter?'You have the starter pack. Upgrade to get your own links, payment buttons and everything else.':'Start with the $37 starter pack, or unlock the full back office for $129.'),
    h('div',{class:'card'},h('div',{class:'stepper'},h('div',{class:'done','data-n':'1'},'Account created'),h('div',{class:pending?'done':'now','data-n':'2'},'Pay'),h('div',{class:pending?'now':'','data-n':'3'},'Confirmation'),h('div',{'data-n':'4'},'Unlocked')),
      ...(!d.starter&&d.starterReq!=='approved'?[
        h('p',{},h('strong',{},'Starter pack \u2014 '+(d.starterAmount||'$37')+' one time'),' \u2014 the easy way to start. No monthly fee.'),
        h('h3',{style:'margin-top:16px'},'What you get with the starter pack'),h('ul',{},h('li',{},'Ready-to-post copy-and-paste ads'),h('li',{},'Quick-start training that shows you what to do'),h('li',{},'Starter downloads: swipe files and templates to keep')),
        h('p',{class:'muted',style:'margin-top:16px'},h('strong',{},'Want everything?'),' The full upgrade is '+(d.price||'$129 one-time')+' ($100 referral payment and $29 administration fee, no monthly fee). It adds your own links and payment buttons, all the training and products, stats and your list of buyers.')
      ]:[
        h('p',{},h('strong',{},d.price||''),d.terms?' \u2014 '+d.terms:''),h('p',{},total),
        h('h3',{style:'margin-top:20px'},'What you get'),h('ul',{},h('li',{},'Your own links to the starter and CAPA pages'),h('li',{},'Your own payment buttons, so people you invite pay you directly'),h('li',{},'Step-by-step training and products'),h('li',{},'Bonus downloads, stats and your list of buyers'))])));
  const methods=(list)=>list.map(m=>h('div',{class:'method'},m.url?h('a',{class:'btn',href:m.url,target:'_blank',rel:'noopener noreferrer'},'Pay with '+m.label):h('strong',{},m.label),h('span',{class:'h'},m.text),m.url?null:h('button',{type:'button',class:'btn ghost sm',onclick:()=>copy(m.text)},'Copy')));
  // One set of payment buttons when both packs are paid to the same place (no split payment, nothing pending yet).
  const same=!split&&!d.starter&&d.starterReq!=='approved'&&d.starterReq!=='pending'&&!pending&&(d.payments||[]).length&&JSON.stringify(d.payments)===JSON.stringify(d.starterPayments||[]);
  if(same){
    const amtS=d.starterAmount||'$37',amtF=(d.price||'$129 one-time').replace(/\s*one-time/i,'');
    c.append(h('div',{class:'card'},h('h2',{},'Step 1 \u2014 Pay'),h('p',{},'Pay '+(d.starterTo?d.starterTo:'the owner')+' with one of these: '+amtS+' for the starter pack, or '+amtF+' for the full upgrade. Then do step 2.'),...methods(d.payments)));
    let pick='starter';const ref=h('input',{type:'text',maxlength:200,placeholder:'Payment reference (for example a transaction ID)','aria-label':'Payment reference'}),msg=h('p',{class:'err',role:'alert'}),fin=finalBox();
    const btn=h('button',{type:'button',class:'btn lg'},'I\u2019ve paid \u2014 open my starter pack');
    const opts=h('div',{class:'row',style:'gap:16px;margin:6px 0 10px'});
    const mkOpt=(v,label)=>{const r=h('input',{type:'radio',name:'pack',value:v});r.checked=v===pick;r.onchange=()=>{pick=v;btn.textContent=v==='starter'?'I\u2019ve paid \u2014 open my starter pack':'I\u2019ve paid \u2014 unlock my account';};return h('label',{style:'display:flex;gap:6px;align-items:center;cursor:pointer'},r,label);};
    opts.append(mkOpt('starter','Starter pack \u2014 '+amtS),mkOpt('full','Full upgrade \u2014 '+amtF));
    btn.onclick=async()=>{if(!fin.ok()){msg.textContent='Please tick the box to confirm.';return;}try{await api('/api/request',pick==='starter'?{own:true,kind:'starter',reference:ref.value,agreeFinal:true}:{own:true,reference:ref.value,feeReference:'',agreeFinal:true});toast('Sent');goPanel('upgrade');}catch(e){msg.textContent=e.message;}};
    c.append(h('div',{class:'card'},h('h2',{},'Step 2 \u2014 Tell us you paid'),h('p',{},'Which one did you pay for?'),opts,ref,fin.el,h('div',{class:'row',style:'margin-top:12px'},btn),msg));
    c.append(monthlyPlanCard()||document.createDocumentFragment());
    return;
  }
  if(split){
    c.append(h('div',{class:'card'},h('h2',{},'Payment 1 — '+d.referralAmount+' to '+d.sponsor),h('p',{},'This is the referral payment. It goes straight to your sponsor.'),...methods(d.referralPayments)));
    c.append(h('div',{class:'card'},h('h2',{},'Payment 2 — '+d.feeAmount+' administration fee to the owner'),h('p',{},'Both payments are needed before you unlock.'),...(d.feePayments.length?methods(d.feePayments):[h('p',{},d.paymentNote||'Contact the owner for payment instructions.')])));
  }else{
    const pay=h('div',{class:'card'},h('h2',{},'Step 1 — Pay'));
    if(d.payments.length){pay.append(h('p',{},'Pay the owner with one of these, then do step 2.'),...methods(d.payments));}
    else pay.append(h('p',{},d.paymentNote||'Contact the owner for payment instructions.'));
    c.append(pay);
  }
  const conf=h('div',{class:'card'},h('h2',{},split?'Step 2 — Send both payment references':'Step 2 — Tell us you paid'));
  if(pending){
    if(last.split)conf.append(h('p',{},'Waiting for confirmation:'),h('p',{},h('span',{class:'pill '+(last.referral_ok?'ok':'lock'),style:'margin-right:6px'},(last.referral_ok?'✓ ':'… ')+'Referral — '+d.sponsor),h('span',{class:'pill '+(last.fee_ok?'ok':'lock')},(last.fee_ok?'✓ ':'… ')+'Fee — owner')));
    else conf.append(h('p',{},'Your request is waiting for the owner to confirm your payment.'));
    conf.append(h('p',{class:'muted small'},'References: '+last.reference+(last.split?' / '+(last.fee_reference||''):'')+' · sent '+date(last.at)+'. Your back office opens as soon as everything is confirmed.'));
  }else{if(last&&last.status==='declined')conf.append(h('p',{class:'err'},'Your last request was declined. You can send a new one.'));
    const ref=h('input',{type:'text',maxlength:200,placeholder:split?'Reference for the '+d.referralAmount+' payment to '+d.sponsor:'Payment reference (for example a transaction ID)','aria-label':'Payment reference'});
    const fee=split?h('input',{type:'text',maxlength:200,placeholder:'Reference for the '+d.feeAmount+' administration fee','aria-label':'Fee reference'}):null,msg=h('p',{class:'err',role:'alert'});
    const ufinal=finalBox();conf.append(ref);if(fee)conf.append(fee);conf.append(ufinal.el);
    conf.append(h('div',{class:'row',style:'margin-top:12px'},h('button',{type:'button',class:'btn lg',onclick:async()=>{if(!ufinal.ok()){msg.textContent='Please tick the box to confirm.';return;}try{await api('/api/request',{own:true,reference:ref.value,feeReference:fee?fee.value:'',agreeFinal:true});goPanel('upgrade');}catch(e){msg.textContent=e.message;}}},split?'I’ve paid both — unlock my account':'I’ve paid — unlock my account')),msg);}
  c.append(conf);
  if(!d.starter&&d.starterReq!=='approved')c.append(starterCard());
  c.append(monthlyPlanCard()||document.createDocumentFragment());
  function starterCard(){
    const sc=h('div',{class:'card'},h('h2',{},'Starter pack \u2014 '+(d.starterAmount||'$37')+' one time'),h('p',{},'The easy way to start: copy-and-paste ads, quick-start training and downloads. The starter pack itself has no monthly fee. '+(d.starterUrl?'You pay by card on Stripe and your starter pack opens by itself.':'Your payment goes '+(d.starterTo?'straight to '+d.starterTo:'to the owner')+'.')));
    if(d.starterUrl&&d.starterReq!=='pending'){sc.append(h('a',{class:'btn lg',href:payUrl(d.starterUrl),target:'_blank',rel:'noopener noreferrer'},'Pay '+(d.starterAmount||'$37')+' by card'),h('p',{class:'muted small'},'Secure payment on Stripe. Use the same email as your account here so your pack opens by itself. All sales are final.'));return sc;}
    if(d.starterReq==='pending')sc.append(h('p',{},h('span',{class:'pill lock'},'… Waiting for '+(d.starterTo||'the owner')+' to confirm your starter payment')));
    else{
      for(const m of d.starterPayments||[])sc.append(h('div',{class:'method'},m.url?h('a',{class:'btn',href:m.url,target:'_blank',rel:'noopener noreferrer'},'Pay with '+m.label):h('strong',{},m.label),h('span',{class:'h'},m.text),m.url?null:h('button',{type:'button',class:'btn ghost sm',onclick:()=>copy(m.text)},'Copy')));
      const sfinal=finalBox();
    const sref=h('input',{type:'text',maxlength:200,placeholder:'Reference for your starter payment','aria-label':'Starter payment reference'}),smsg=h('p',{class:'err',role:'alert'});
      sc.append(sref,sfinal.el,h('div',{class:'row',style:'margin-top:12px'},h('button',{type:'button',class:'btn',onclick:async()=>{if(!sfinal.ok()){smsg.textContent='Please tick the box to confirm.';return;}try{await api('/api/request',{own:true,kind:'starter',reference:sref.value,agreeFinal:true});toast('Sent');goPanel('upgrade');}catch(e){smsg.textContent=e.message;}}},'I’ve paid — open my starter pack')),smsg);
    }
    return sc;
  }
};

async function boot(){
  try{me=await api('/api/me');}catch{me={role:'none'};}
  if(me.role==='none'){try{sessionStorage.removeItem('capaSeen');}catch{}renderAuth();return;}
  renderApp();
}
boot();
})();
