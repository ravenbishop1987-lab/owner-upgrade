// Renders the Owner upgrade sales page from the saved offer.
(async()=>{const el=(t,x)=>{const e=document.createElement(t);e.textContent=x;return e};
try{
 const REF=new URLSearchParams(location.search).get('ref')||'';const STARTER=document.body.dataset.plan==='starter';const r=await fetch(STARTER?'/api/starter?ref='+encodeURIComponent(REF):'/api/offer?ref='+encodeURIComponent(REF)+'&pay='+encodeURIComponent(new URLSearchParams(location.search).get('pay')||''));const d=await r.json();if(!d.ok)throw Error(d.error||'Offer unavailable');
 const o=STARTER?{...d.offer,artwork:d.offer.starterHeroImage||'',headline:d.offer.starterHeadline,subheadline:d.offer.starterSub,benefits:d.offer.starterItems,price:d.amount+' one-time',joinText:'Get the starter pack',bonuses:d.offer.starterBonuses,terms:'One-time payment. All sales are final. Results vary and depend on effort. No income is promised or guaranteed.',quick:'Price | '+d.amount+' one time\nDelivery | Opens after your payment is confirmed\nIncludes | Ads, training and downloads\nAccess | Your own members area',steps:'Pay | Pay '+(d.direct?d.sponsorName:'the owner')+' with one of the options.\nConfirm | Send your payment reference and create your free account.\nStart | Your starter pack opens when the payment is confirmed.\nBuild | Use your ads and training to start promoting.',fit:'You want ready-made ads you can post today\nYou want simple step-by-step training\nYou want a low-cost way to get started',notFit:'You expect guaranteed income\nYou want something for nothing\nYou are not willing to post ads or follow the training',faq:'What do I get? | The starter pack: ready-made ads, quick-start training and downloads.\nIs income guaranteed? | No. Results vary and depend on your effort.\nHow do I get access? | Once your payment is confirmed you log in to your members area and everything opens.\nIs there a refund? | No. You pay the seller directly, so all sales are final. Read everything before you buy.'}:d.offer,pays=d.payments||[];const track=t=>{try{fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:t,ref:REF}),keepalive:true});}catch{}};track('offer_view');if(o.enabled===false)throw Error('This offer is not available right now.');
 if(STARTER&&typeof o.benefits==='string')o.benefits=o.benefits.split('\n').filter(x=>!/upgrade/i.test(x)).join('\n');
if(STARTER)for(const k in o)if(typeof o[k]==='string')o[k]=o[k].replace(/copy[- ]and[- ]paste ads?/gi,m=>/ads/i.test(m)?'ready-made ads':'ready-made ad').replace(/copy[- ]and[- ]paste/gi,'ready-made').replace(/\bready-made ad pack\b/gi,'Ready-Made Ad Pack').replace(/^ready-made/,'Ready-made').replace(/\nready-made/g,'\nReady-made');
const price=o.price||'$129 one-time';
 const s={...o,price,faq:o.faq||'What does it cost? | '+price+'\nIs income guaranteed? | No.\nHow do I activate? | Submit your payment reference for administrator verification.'};
 window.renderMasterSales({title:STARTER?'the Starter Pack':'Owner Upgrade',description:o.subheadline,sales:s,link:'#upgrade-action'});
 document.querySelector('.bar .pr').textContent=STARTER?'Starter pack':'Owner upgrade';if(STARTER)for(const e of document.querySelectorAll('body *'))if(e.children.length===0&&e.textContent.trim()==='the Starter Pack')e.textContent='Starter Pack';
 if(STARTER){const M={'Confirm current pricing with the provider.':'One payment. No monthly fees and nothing hidden.','Review any additional fees, eligibility and refund terms.':'Paid directly to the seller. All sales are final, and results vary.','Confirm current offer details before joining.':'Pay once. Start posting ads today.','Review payment and refund conditions with the provider.':'Payment goes directly to the seller. All sales are final.','Review the provider terms before purchasing.':'Please read everything above before you buy. All sales are final.','Independent affiliate promotion. No income, leads or sales are guaranteed.':'Independent promotion. No income, leads or sales are guaranteed. All sales are final.','Additional conditions':'Payment and terms','Explore digital product bonuses covering marketing, traffic, AI and online business.':'Six bonuses are included with your Starter Pack.','Explore your next opportunity':'The Starter Pack','Explore the opportunity':'What you get','Review the offer before deciding to join.':'Four simple steps to get started.','Results depend on program terms and individual effort. No income is guaranteed.':'The Starter Pack is '+d.amount+', paid once. Results depend on your effort. No income is guaranteed, and all sales are final.','Review the opportunity and decide if it is right for you.':'Get ready-made ads and simple training for one low payment.','Explore Starter Pack':'Get the Starter Pack','Explore the Starter Pack':'Get the Starter Pack','Ready to explore Starter Pack?':'Ready to get the Starter Pack?','Ready to explore the Starter Pack?':'Ready to get the Starter Pack?'};
  {const bg=document.querySelector('.pricebox .big');if(bg)bg.textContent=bg.textContent.replace(/\s*one-time/i,'');const on=document.querySelector('.pricebox .once');if(on)on.textContent='One-time payment. Start posting ads today.'}
  for(const e of document.querySelectorAll('body *'))if(e.children.length===0){const t=e.textContent.trim();if(M[t])e.textContent=M[t];else if(/^(the )?Starter Pack(:| .) /i.test(t))e.textContent=t.replace(/^the /i,'The ')}}
 // Bonuses: one per line, "Title | image". Image may be an https link or one of the built-in /img/ pictures.
 {const sec=document.querySelector('.capa-bonuses'),grid=document.querySelector('.builder-bonus-grid');
  const items=String(o.bonuses||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,6).map(x=>{const [t,...r]=x.split('|');return [t.trim(),r.join('|').trim()]});
  if(sec&&grid){sec.hidden=!items.length;
   sec.querySelector('.eb').textContent='Membership bonuses';sec.querySelector('h2').textContent='Bonus Digital Products';sec.querySelector('.hd p').textContent=STARTER?(items.length>=6?'Six bonuses':items.length+(items.length===1?' bonus is':' bonuses are'))+(items.length>=6?' are':'')+' included with your Starter Pack.':'Explore digital product bonuses covering marketing, traffic, AI and online business.';
   grid.replaceChildren(...items.map(([t,src])=>{const f=document.createElement('figure');if(/^(https:\/\/|\/img\/[\w.-]+$|\/pimg\/[\w-]+\.jpg(\?v=\d+)?$)/.test(src)){const i=document.createElement('img');i.src=src;i.alt=t;i.loading='lazy';f.append(i);}if(f.querySelector('img')){f.classList.add('pic');return f;}if(!f.querySelector('img')){const ph=document.createElement('div');ph.textContent=t;ph.style.cssText='aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;padding:14px;background:#180909;color:#fff;font-weight:700;text-align:center;border-radius:14px';f.classList.add('pic');f.append(ph);return f;}const c=document.createElement('figcaption');c.textContent=t;f.append(c);return f;}));}}
 document.querySelector('.micro').textContent=o.terms||'';
 if(STARTER)try{const q=x=>document.querySelector(x),sec=x=>{const e=q(x);return e&&e.closest('section')};
  const feat=sec('.dark'),steps=sec('.row4'),fit=sec('.two'),bon=q('.capa-bonuses'),cost=sec('.cards2'),price=sec('.pricebox'),faq=sec('.faqgrid');
  const eb=(s,t)=>{if(!s)return;let e=s.querySelector('.eb');if(!e){e=document.createElement('span');e.className='eb';const hd=document.createElement('div');hd.className='hd';hd.style.marginBottom='18px';hd.append(e);(s.querySelector('.wrap')||s).prepend(hd);}e.textContent=t;};
  for(const x of ['.short','.cards2','.builder-owner-note','.faqgrid + .honest']){const e=q(x);if(e)e.remove();}
  if(steps&&cost&&cost.parentNode)cost.parentNode.insertBefore(steps,price||cost.nextSibling);   // how to join comes after the cost, right before the buy box
  for(const s of [steps,fit]){if(s){s.style.paddingTop='';s.style.paddingBottom='';}}
  {const price2=d.offer.starterArtwork||d.offer.artwork,L=q('.pricebox .l');if(L&&price2&&/^(https:\/\/|\/pimg\/)/.test(price2)){const im=document.createElement('img');im.src=price2;im.alt='Starter Pack';L.replaceChildren(im);}
   const hi=q('.hero-video img');if(hi){hi.style.cssText='width:100%;height:100%;object-fit:contain';}
   const shot=d.offer.starterShot;if(feat&&shot&&/^(https:\/\/|\/pimg\/)/.test(shot)){const w=feat.querySelector('.wrap')||feat,im=document.createElement('img');im.src=shot;im.alt='Inside the members area';im.loading='lazy';im.style.cssText='display:block;max-width:760px;width:100%;margin:28px auto 0;border-radius:14px;border:1px solid rgba(255,255,255,.18)';w.append(im);}
   const mc=q('.micro');if(mc&&STARTER){const pl=document.createElement('p');pl.textContent=d.amount+' one-time. Your starter pack opens as soon as your payment is confirmed.';pl.style.cssText='margin:10px 0 4px;font-weight:700';mc.parentNode.insertBefore(pl,mc);}}
  eb(feat,'Step 1: See what you get');eb(fit,'Step 2: Check it is right for you');eb(bon,'Step 3: See your bonuses');eb(cost,'Step 4: Know the cost');eb(steps,'Step 5: Pay and confirm');eb(price,'Step 6: Get your starter pack');eb(faq,'Questions before you buy');
  // Slides: each step is one slide that fits the screen (no scrolling), with Back / Next and a progress bar.
  {const hdr=q('header.top'),fin=[...document.querySelectorAll('main > section')].pop(),foot=q('footer'),top=q('.bar'),groups=[[hdr],[feat],[fit],[bon],[cost],[steps],[price],[faq,fin!==faq?fin:null]].map(g=>g.filter(Boolean)).filter(g=>g.length);
   const names=['Welcome','What you get','Is it for you','Bonuses','Cost','How to join','Get started','Questions'];
   const css=document.createElement('style');css.textContent='html.has-slides,html.has-slides body{height:100%;overflow:hidden}.slide-stage{display:flex;flex-direction:column;justify-content:center;overflow:auto}.slide-stage>*{display:flex;flex-direction:column;justify-content:center;flex:1 0 auto!important;min-height:0!important;margin:0!important}.slide-stage.measure>*{flex:none!important}.slide-on{animation:slidein .35s ease}@keyframes slidein{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}.slide-bar{position:fixed;left:0;right:0;bottom:0;z-index:40;background:#0b0606;border-top:2px solid #dc2626;padding:8px 14px 6px}.slide-row{display:flex;align-items:center;gap:12px;justify-content:space-between}.slide-bar button{font:inherit;font-weight:700;border-radius:10px;padding:9px 18px;cursor:pointer;border:1px solid #dc2626;background:#dc2626;color:#fff}.slide-bar button.ghost{background:transparent;color:#fff;border-color:#5a3a3a}.slide-bar button:disabled{opacity:.35;cursor:default}.slide-mid{flex:1;max-width:520px;color:#e8d8d8;font-size:14px;text-align:center}.slide-dots{display:flex;gap:6px;justify-content:center;margin-top:5px}.slide-dots i{width:26px;height:6px;border-radius:3px;background:#3a2222;cursor:pointer}.slide-dots i.on{background:#dc2626}.slide-bar footer{background:none!important;border:0!important;padding:4px 0 0!important;margin:0!important;font-size:11px;line-height:1.3;text-align:center}.slide-bar footer *{font-size:11px!important;margin:0!important;padding:0!important}.slide-shot{max-height:34vh;object-fit:contain}@media(max-width:700px){.slide-stage .pricebox .l img,.slide-stage .hero-video img{max-height:22vh;width:auto;max-width:100%;object-fit:contain}.slide-stage .pricebox .l{padding:10px!important}.slide-stage .hero-video{aspect-ratio:auto!important}.slide-bar button{padding:9px 12px;white-space:nowrap}}';document.head.append(css);document.documentElement.classList.add('has-slides');
   const stage=document.createElement('div');stage.className='slide-stage';(hdr||top).parentNode.insertBefore(stage,hdr||top.nextSibling);for(const g of groups)for(const e of g)stage.append(e);
   const sh=q('.slide-stage img[alt="Inside the members area"]');if(sh)sh.classList.add('slide-shot');
   const bar=document.createElement('div');bar.className='slide-bar';bar.setAttribute('role','navigation');bar.setAttribute('aria-label','Steps');
   const row=document.createElement('div');row.className='slide-row';
   const back=document.createElement('button');back.type='button';back.className='ghost';back.textContent='← Back';
   const next=document.createElement('button');next.type='button';next.textContent='Next →';
   const mid=document.createElement('div');mid.className='slide-mid';const lab=document.createElement('div');lab.setAttribute('aria-live','polite');const dots=document.createElement('div');dots.className='slide-dots';
   groups.forEach((g,i)=>{const d=document.createElement('i');d.title=names[i]||('Step '+i);d.onclick=()=>go(i);dots.append(d);});
   mid.append(lab,dots);row.append(back,mid,next);bar.append(row);if(foot)bar.append(foot);document.body.append(bar);
   let cur=0;
   const fitIt=()=>{const S=Math.max(240,innerHeight-(top?top.offsetHeight:0)-bar.offsetHeight);stage.style.height=S+'px';const els=groups[cur];
    stage.classList.add('measure');els.forEach(e=>{e.style.zoom=1;});let H=els.reduce((a,e)=>a+e.offsetHeight,0);
    if(H>S){const f=Math.max(.5,S/H*.98);els.forEach(e=>{e.style.zoom=f;});}stage.classList.remove('measure');};
   const go=i=>{cur=Math.max(0,Math.min(groups.length-1,i));groups.forEach((g,n)=>g.forEach(e=>{e.hidden=n!==cur;e.style.display=n===cur?'':'none';if(n===cur){e.classList.remove('slide-on');void e.offsetWidth;e.classList.add('slide-on');}}));
    [...dots.children].forEach((d,n)=>d.classList.toggle('on',n===cur));lab.textContent=(names[cur]||'')+' ('+(cur+1)+' of '+groups.length+')';back.disabled=cur===0;next.disabled=cur===groups.length-1;next.textContent=cur===0&&innerWidth>600?'See what you get →':'Next →';fitIt();stage.scrollTop=0;};
   back.onclick=()=>go(cur-1);next.onclick=()=>go(cur+1);addEventListener('resize',fitIt);addEventListener('load',()=>setTimeout(fitIt,50));document.querySelectorAll('.slide-stage img').forEach(im=>im.addEventListener('load',fitIt));
   document.addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(document.querySelector('.pd-overlay,[role=dialog]'))return;if(e.key==='ArrowRight')go(cur+1);else if(e.key==='ArrowLeft')go(cur-1);});
   go(0);}

 }catch{}

 const skip=document.getElementById('offer-skip');if(skip)skip.closest('nav').remove();

 // ---- Payment popup: step 1 = pay the sponsor, step 2 = confirm and create the account ----
 const css=document.createElement('style');css.textContent=`
 #pay-dialog{border:0;border-radius:18px;padding:0;width:min(520px,calc(100% - 24px));max-height:calc(100% - 24px);overflow:auto;color:#1b1212;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,.45)}
 #pay-dialog::backdrop{background:rgba(0,0,0,.7)}
 #pay-dialog .pd{padding:26px 24px 24px;position:relative}
 #pay-dialog h2{margin:0 0 6px;font-size:24px;color:#1b1212}
 #pay-dialog p{margin:8px 0;color:#3b2b2b;line-height:1.5}
 #pay-dialog .pd-step{font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#b3261e;margin:0 0 6px}
 #pay-dialog .pd-x{position:absolute;top:10px;right:12px;border:0;background:none;font-size:28px;line-height:1;cursor:pointer;color:#555;padding:6px 10px}
 #pay-dialog .pd-methods{display:grid;gap:10px;margin:14px 0}
 #pay-dialog .pd-m{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;border:1px solid #eadcdc;border-radius:12px;padding:10px 12px}
 #pay-dialog .pd-m span.h{font-size:14px;color:#5a4646;word-break:break-all}
 #pay-dialog a.btn{color:#fff!important;text-decoration:none;font-weight:700;padding:10px 16px}
 #pay-dialog input{display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:11px 12px;font:inherit;border:1px solid #cdbcbc;border-radius:10px}
 #pay-dialog .pd-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:14px}
 #pay-dialog .pd-link{background:none;border:0;color:#b3261e;text-decoration:underline;cursor:pointer;font:inherit;padding:6px 2px}
 #pay-dialog .pd-note{font-size:13px;color:#6b5a5a}`;document.head.append(css);
 const dlg=document.createElement('dialog');dlg.id='pay-dialog';dlg.setAttribute('aria-labelledby','pd-title');document.body.append(dlg);
 const inner=()=>{const w=document.createElement('div');w.className='pd';const x=el('button','×');x.type='button';x.className='pd-x';x.setAttribute('aria-label','Close');x.onclick=()=>dlg.close();w.append(x);return w;};
 const show=n=>{dlg.replaceChildren(n);};
 const copy=(text,btn)=>{const done=()=>{btn.textContent='Copied';setTimeout(()=>btn.textContent='Copy',1500);};try{navigator.clipboard.writeText(text).then(done,done);}catch{done();}};

 const FINAL='All sales are final. This is a digital product and direct payments are not refundable.';
 const split=!!d.split,total=split?3:2;
 function methodsBox(list){const box=document.createElement('div');box.className='pd-methods';
  for(const m of list){const row=document.createElement('div');row.className='pd-m';
   if(m.url){const a=el('a','Pay with '+m.label);a.href=m.url;a.target='_blank';a.rel='sponsored noopener noreferrer';a.className='btn';a.addEventListener('click',()=>track('pay_click'));const sp=el('span',m.text);sp.className='h';row.append(a,sp);}
   else{const sp=el('span',m.text);sp.className='h';row.append(el('strong',m.label),sp);const c=el('button','Copy');c.type='button';c.className='btn ghost sm';c.onclick=()=>{copy(m.text,c);track('pay_click');};row.append(c);}
   box.append(row);}
  return box;}
 function payStep(n,title,intro,list,amount,next,nextLabel){
  const w=inner();{const st=el('p','Step '+n+' of '+total+': Pay');st.className='pd-step';w.append(st);}
  const h=el('h2',title);h.id='pd-title';w.append(h);
  if(amount){const am=el('p',amount);am.style.cssText='font-size:30px;font-weight:800;margin:4px 0;color:#b3261e';w.append(am);}
  w.append(el('p',intro));
  if(list.length)w.append(methodsBox(list));else if(o.paymentNote)w.append(el('p',o.paymentNote));
  const act=document.createElement('div');act.className='pd-actions';
  const nb=el('button',nextLabel);nb.type='button';nb.className='btn xl';nb.style.color='#fff';nb.onclick=next;act.append(nb);
  if(n>1){const back=el('button','← Back');back.type='button';back.className='pd-link';back.onclick=stepPay;act.append(back);}
  w.append(act);{const fn=el('p',FINAL);fn.className='pd-note';fn.style.fontWeight='700';w.append(fn);}if(list.length&&o.paymentNote){const nt=el('p',o.paymentNote);nt.className='pd-note';w.append(nt);}
  show(w);}
 function stepStripe(){   // the starter pack is paid by card on Stripe: make the free account first, then go to checkout
  const w=inner();const st=el('p','Starter pack: '+price);st.className='pd-step';w.append(st);
  const h=el('h2','Create your account, then pay by card');h.id='pd-title';w.append(h);
  w.append(el('p','Make your free account first. Then you pay securely on Stripe and your starter pack opens by itself, usually within a minute. Use the same email for both.'));
  const mk=(ph,type,ac)=>{const i=document.createElement('input');i.placeholder=ph;i.type=type||'text';i.maxLength=200;i.setAttribute('aria-label',ph);if(ac)i.autocomplete=ac;return i;};
  const name=mk('Your name','text','name'),email=mk('Your email','email','email'),pw=mk('Choose a password (at least 8 characters)','password','new-password');
  w.append(name,email,pw,el('p',FINAL));const msg=el('p','');msg.setAttribute('role','status');
  const btn=el('button','Create account and pay '+price.replace(/\s*one-time/i,''));btn.type='button';btn.className='btn xl';btn.style.color='#fff';
  btn.onclick=async()=>{msg.textContent='';btn.disabled=true;try{
   const x=await fetch('/api/member/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name.value,email:email.value,password:pw.value,ref:REF})});const j=await x.json();if(!j.ok)throw Error(j.error||'Unable to create the account');
   const u=new URL(d.starterUrl);u.searchParams.set('prefilled_email',email.value.trim().toLowerCase());location.href=u.href;}
   catch(e){msg.textContent=e.message;btn.disabled=false;}};
  const act=document.createElement('div');act.className='pd-actions';act.append(btn);w.append(act,msg);show(w);
 }
 function stepPay(){
  if(STARTER&&d.starterUrl)return stepStripe();
  if(split)return payStep(1,'Pay '+(d.sponsorName||'your sponsor')+' directly','This is the referral payment. It goes straight to the person who invited you. Pay with one of the options, then press next.',d.referralPayments||[],d.referralAmount,stepFee,'I’ve paid, next');
  payStep(1,STARTER&&d.direct?'Pay '+d.sponsorName+' directly':pays.length?'Pay directly':(STARTER?'Starter pack':'Owner Upgrade')+': '+price,(o.terms?o.terms+' ':'')+'Pay with one of the options, then come back and press “I’ve paid”.',pays,price,stepConfirm,pays.length?'I’ve paid, next':'Continue');
 }
 function stepFee(){payStep(2,'Pay the administration fee','This second payment goes to the owner and covers your account setup. Both payments are needed before your account unlocks.',d.feePayments||[],d.feeAmount,stepConfirm,'I’ve paid, next');}
 function stepConfirm(){
  const w=inner();{const st=el('p','Step '+total+' of '+total+': Confirm');st.className='pd-step';w.append(st);}
  const h=el('h2','Confirm your payment'+(split?'s':''));h.id='pd-title';w.append(h);
  w.append(el('p',split?'Create your free account and send both payment references. Your sponsor confirms the referral payment and the owner confirms the fee. You are unlocked automatically when both are confirmed.':'Create your free account so you can follow your request. After '+(STARTER&&d.direct?d.sponsorName:'the owner')+' confirms your payment '+(STARTER?'your starter pack opens.':'your account is unlocked.')));
  const mk=(ph,type,ac)=>{const i=document.createElement('input');i.placeholder=ph;i.type=type||'text';i.maxLength=200;i.setAttribute('aria-label',ph);if(ac)i.autocomplete=ac;return i;};
  const name=mk('Your name','text','name'),email=mk('Your email','email','email'),pw=mk('Choose a password (at least 8 characters)','password','new-password'),ref=mk(split?'Reference for the '+d.referralAmount+' payment to '+(d.sponsorName||'your sponsor'):'Payment reference (for example a transaction ID or note)');
  const fee=split?mk('Reference for the '+d.feeAmount+' administration fee'):null;
  w.append(name,email,pw,ref);if(fee)w.append(fee);
  const agree=document.createElement('input');agree.type='checkbox';agree.id='pd-final';agree.style.cssText='display:inline-block;width:auto;margin:3px 8px 0 0';
  const agl=document.createElement('label');agl.htmlFor='pd-final';agl.textContent='I understand direct payments are final and not refundable.';agl.style.cssText='display:flex;align-items:flex-start;margin:10px 0;font-size:14px;cursor:pointer';agl.prepend(agree);w.append(agl);
  const msg=el('p','');msg.setAttribute('role','status');
  const btn=el('button',o.joinText||'Request Owner upgrade');btn.type='button';btn.className='btn xl';btn.style.color='#fff';
  btn.onclick=async()=>{msg.textContent='';if(!agree.checked){msg.textContent='Please tick the box to confirm.';return;}btn.disabled=true;try{
   const x=await fetch('/api/request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name.value,email:email.value,password:pw.value,reference:ref.value,feeReference:fee?fee.value:'',ref:REF,kind:STARTER?'starter':'upgrade',agreeFinal:agree.checked})});const j=await x.json();if(!j.ok)throw Error(j.error||'Unable to send');stepDone();}
   catch(e){msg.textContent=e.message;btn.disabled=false;}};
  const back=el('button','← Back');back.type='button';back.className='pd-link';back.onclick=split?stepFee:stepPay;
  const act=document.createElement('div');act.className='pd-actions';act.append(btn,back);w.append(act,msg);show(w);
 }
 function stepDone(){
  const w=inner();const h=el('h2','Thank you!');h.id='pd-title';w.append(h,el('p',split?'Your account is created and your request was sent. You are unlocked as soon as your sponsor confirms the referral payment and the owner confirms the fee.':'Your account is created and your request was sent. '+(STARTER?'Your starter pack opens':'You will be unlocked')+' once '+(STARTER&&d.direct?d.sponsorName:'the owner')+' confirms your payment.'));
  const a=el('a','Open your account');a.href='/';a.className='btn xl';a.style.color='#fff';const act=document.createElement('div');act.className='pd-actions';act.append(a);w.append(act);show(w);
 }
 const open=e=>{if(e)e.preventDefault();stepPay();if(!dlg.open)dlg.showModal();};
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
 for(const a of document.querySelectorAll('a[href="#upgrade-action"]')){a.removeAttribute('rel');a.removeAttribute('target');a.href='#pay';a.addEventListener('click',open);}
 if(location.hash==='#pay')open();
}catch(e){document.body.hidden=false;document.body.replaceChildren(el('h1','Owner upgrade unavailable'),el('p',e.message));}
})();
