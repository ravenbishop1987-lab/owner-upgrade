(()=>{
const $=id=>document.getElementById(id);
const set=(eb,h,p)=>{$('eb').textContent=eb;$('h').textContent=h;$('p').textContent=p;};
const btn=(text,href)=>{const a=document.createElement('a');a.className='btn';a.textContent=text;a.href=href;$('act').replaceChildren(a);};
let tries=0;
async function check(){
  let me;try{me=await (await fetch('/api/me',{cache:'no-store'})).json();}catch{me={role:'none'};}
  if(me.role!=='member'){
    $('spin').hidden=true;
    set('Almost there','Log in to open your plan','Log in with the same email you used to pay. Your plan opens as soon as your payment is confirmed. If you do not have an account yet, create one with that same email.');
    btn('Log in or create account','/');return;
  }
  const open=me.unlocked||(me.monthlyPlan&&me.monthlyPlan.active);
  if(open){
    $('spin').hidden=true;$('tick').hidden=false;$('list').hidden=false;
    set('You are in','Welcome, '+String(me.name||'').split(' ')[0]+'!','Your plan is active and your back office is open.');
    $('fine').textContent='You can manage or cancel your plan any time from your Home page.';
    btn('Open my back office','/#home');return;
  }
  if(++tries<=20){setTimeout(check,3000);return;}
  $('spin').hidden=true;
  set('Still checking','This is taking longer than usual','Your payment may still be going through. Refresh this page in a few minutes. If your account does not open, message the owner or your sponsor and include your payment receipt. Make sure you paid with the same email as your account.');
  btn('Go to my account','/');
}
check();
})();
