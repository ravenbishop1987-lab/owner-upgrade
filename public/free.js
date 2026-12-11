// Public capture page: name + email + consent. Leads are saved for the member whose link was used.
(async()=>{
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e;};
const REF=new URLSearchParams(location.search).get('ref')||'';
const card=document.getElementById('card');
try{
 const d=await (await fetch('/api/capture?ref='+encodeURIComponent(REF))).json();if(!d.ok)throw Error(d.error||'Unavailable');
 const host=d.host||'the site owner';
 const form=document.createElement('form');form.noValidate=true;
 const name=document.createElement('input');name.type='text';name.placeholder='Your first name';name.maxLength=60;name.autocomplete='given-name';name.setAttribute('aria-label','Your first name');
 const email=document.createElement('input');email.type='email';email.placeholder='Your best email';email.maxLength=254;email.autocomplete='email';email.setAttribute('aria-label','Your email');
 const hp=document.createElement('input');hp.type='text';hp.className='hp';hp.tabIndex=-1;hp.autocomplete='off';hp.setAttribute('aria-hidden','true');
 const ck=document.createElement('input');ck.type='checkbox';
 const lab=el('label',null,'ck');lab.append(ck,el('span','Yes, send me the free sample and occasional emails from '+host+'. I can unsubscribe at any time.'));
 const msg=el('p','','err');msg.setAttribute('role','alert');
 const btn=el('button','Send me the free sample','btn');btn.type='submit';
 form.append(name,email,hp,lab,btn,msg);
 card.replaceChildren(el('div','Free sample','eb'),el('h1',d.headline),el('p',d.text,'sub'),form,
   el('p','Your name and email are shared only with '+host+(d.host?' and the site owner':'')+'. No income is promised or guaranteed.','fine'));
 form.addEventListener('submit',async e=>{e.preventDefault();msg.textContent='';btn.disabled=true;
  try{const r=await fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name.value,email:email.value,consent:ck.checked,website:hp.value,ref:REF})});const j=await r.json();if(!j.ok)throw Error(j.error||'Please try again.');
   const done=[el('div','You are in','eb'),el('h1','Thank you, '+name.value.trim().split(' ')[0]+'!')];
   if(j.gift&&j.gift.url){done.push(el('p','Here is your free sample.','sub'));const a=el('a',j.gift.title||'Download your free sample','btn');a.href=j.gift.url;a.target='_blank';a.rel='noopener noreferrer';done.push(a);}
   else done.push(el('p','Your request was received. '+host+' will be in touch.','sub'));
   const nx=el('a','Want the full starter pack? See it here','alt');nx.href='/starter'+(d.starterRef?'?ref='+encodeURIComponent(d.starterRef):'');done.push(nx);
   card.replaceChildren(...done);}
  catch(er){msg.textContent=er.message;btn.disabled=false;}});
}catch(e){card.replaceChildren(el('h1','Page unavailable'),el('p',e.message,'sub'));}
})();
