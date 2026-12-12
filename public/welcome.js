(()=>{
const $=id=>document.getElementById(id);
const set=(eb,h,p)=>{$('eb').textContent=eb;$('h').textContent=h;$('p').textContent=p;};
const link=(text,href,cls)=>{const a=document.createElement('a');a.className=cls||'btn';a.textContent=text;a.href=href;return a;};
const PLAN=new URLSearchParams(location.search).get('plan');   // 'starter' or 'pro' (set in each Stripe Payment Link's redirect address)
const LISTS={
  starter:['Ready-to-post copy-and-paste ads','Quick-start training that shows you what to do','Starter downloads: swipe files and templates to keep'],
  pro:['Your own links and payment buttons','Your leads, stats and commissions','All the training and products, plus fresh monthly lessons']
};
const fill=k=>{$('list').replaceChildren(...LISTS[k].map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));$('list').hidden=false;};
let tries=0;
async function check(){
  let me;try{me=await (await fetch('/api/me',{cache:'no-store'})).json();}catch{me={role:'none'};}
  if(me.role!=='member'){
    $('spin').hidden=true;
    set('Almost there','Log in to open your '+(PLAN==='pro'?'plan':'pack'),'Log in with the same email you used to pay. It opens as soon as your payment is confirmed. If you do not have an account yet, create one with that same email.');
    $('act').replaceChildren(link('Log in or create account','/'));return;
  }
  const pro=!!(me.unlocked||(me.monthlyPlan&&me.monthlyPlan.active));
  const starter=!!(me.starter||pro);
  const ready=PLAN==='pro'?pro:PLAN==='starter'?starter:starter;
  if(ready){
    const kind=PLAN==='starter'?'starter':(pro?'pro':'starter');
    $('spin').hidden=true;$('tick').hidden=false;fill(kind);
    const first=String(me.name||'').split(' ')[0];
    if(kind==='pro'){
      set('You are in','Welcome, '+first+'!','Your $12/month plan is active and your full back office is open.');
      $('fine').textContent='You can manage or cancel your plan any time from your Home page.';
      $('act').replaceChildren(link('Open my back office','/#home'));
    }else{
      set('You are in','Welcome, '+first+'!','Your starter pack is open.');
      $('fine').textContent='You pay once for the starter pack. Want your own links, leads and commissions as well? The optional $12/month plan opens the full back office.';
      $('act').replaceChildren(link('Open my starter pack','/#home'),link('See the full back office','/#upgrade','btn'));
    }
    return;
  }
  if(++tries<=20){setTimeout(check,3000);return;}
  $('spin').hidden=true;
  set('Still checking','This is taking longer than usual','Your payment may still be going through. Refresh this page in a few minutes. If it does not open, message the owner or your sponsor and include your payment receipt. Make sure you paid with the same email as your account.');
  $('act').replaceChildren(link('Go to my account','/'));
}
check();
})();
