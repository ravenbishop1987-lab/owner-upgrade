// Sales pages never show em dashes, whatever wording was typed or saved.
(()=>{const fix=n=>{if(n.nodeType===3){if(n.nodeValue.indexOf('—')>-1)n.nodeValue=n.nodeValue.replace(/\s*—\s*/g,', ');}else if(n.childNodes&&n.nodeName!=='SCRIPT'&&n.nodeName!=='STYLE')n.childNodes.forEach(fix);};
const go=()=>{fix(document.body);new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(fix))).observe(document.body,{childList:true,subtree:true});};
if(document.body)go();else document.addEventListener('DOMContentLoaded',go);})();
