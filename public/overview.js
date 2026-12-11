// One-page overview. Every join button goes to the affiliate link saved in the editor.
(async()=>{const q=s=>[...document.querySelectorAll(s)];
let o={};try{o=(await (await fetch('/api/offer?ref='+encodeURIComponent(new URLSearchParams(location.search).get('ref')||''))).json()).offer||{};}catch{}
let link='';try{const u=new URL(o.affiliateLink||'');if(u.protocol==='https:'&&!u.username&&!u.password)link=u.href;}catch{}
const REF=new URLSearchParams(location.search).get('ref')||'';const track=t=>{try{fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:t,ref:REF}),keepalive:true});}catch{}};track('overview_view');
const label=o.overviewButton||'Join CAPA';
q('[data-free-signup]').forEach(a=>{a.textContent=link?label:'Link coming soon';a.removeAttribute('data-free-signup');
  if(link){a.href=link;a.target='_blank';a.rel='sponsored noopener noreferrer';a.addEventListener('click',()=>track('join_click'));}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');}});
q('.yr').forEach(e=>e.textContent=new Date().getFullYear());
q('[data-brand]').forEach(e=>{e.textContent=o.overviewBrand||'Copy And Paste Ads';});
const h=document.querySelector('.income-disclaimer');
if(link&&!document.getElementById('aff-note')){const n=document.createElement('p');n.id='aff-note';n.className='fine';n.style.textAlign='center';n.textContent='Affiliate disclosure: the person who shared this page may earn a commission if you join.';(h||document.body).after(n);}
})();
