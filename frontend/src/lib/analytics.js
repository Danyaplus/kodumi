const api=(import.meta.env.VITE_ADMIN_API_URL||'').trim().replace(/\/+$/,'');
const choiceKey='wcdw-analytics-choice',visitorKey='wcdw-analytics-visitor',sessionKey='wcdw-analytics-session';
const timeout=30*60*1000;
export const blocked=()=>navigator.doNotTrack==='1'||window.doNotTrack==='1'||navigator.globalPrivacyControl===true;
export function getChoice(){try{return blocked()?'denied':localStorage.getItem(choiceKey)||'';}catch{return 'denied';}}
export function setChoice(value){try{localStorage.setItem(choiceKey,value);if(value!=='allowed'){localStorage.removeItem(visitorKey);sessionStorage.removeItem(sessionKey);}}catch{}window.dispatchEvent(new Event('wcdw-analytics-choice'));}
function device(){const ua=navigator.userAgent;return /iPad|Tablet/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)||(/Android/i.test(ua)&&!/Mobile/i.test(ua))?'tablet':/Mobile|iPhone|iPod|Android/i.test(ua)?'mobile':'desktop';}
function browser(){const ua=navigator.userAgent;return /Edg(?:A|iOS)?\//.test(ua)?'Edge':/OPR\/|OPiOS/.test(ua)?'Opera':/SamsungBrowser/.test(ua)?'Samsung Internet':/Firefox|FxiOS/.test(ua)?'Firefox':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'Other';}
function source(){try{if(!document.referrer)return 'direct';const u=new URL(document.referrer),h=u.hostname.toLowerCase();if(u.origin===location.origin)return 'internal';if(/(^|\.)google\.[a-z.]+$/.test(h))return 'google';if(/(^|\.)bing\.com$/.test(h))return 'bing';if(/(^|\.)duckduckgo\.com$/.test(h))return 'duckduckgo';if(/(^|\.)yahoo\.com$/.test(h))return 'yahoo';if(/(^|\.)(t\.me|telegram\.org)$/.test(h))return 'telegram';if(/(^|\.)(facebook\.com|instagram\.com|tiktok\.com|youtube\.com|reddit\.com|linkedin\.com|x\.com|twitter\.com)$/.test(h))return 'social';return 'other';}catch{return 'other';}}
function send(data){if(!api||getChoice()!=='allowed')return;fetch(api+'/api/visit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});}
function session(now){let s;try{s=JSON.parse(sessionStorage.getItem(sessionKey)||'null');}catch{}if(!s?.id||!Number.isFinite(s.last)||now-s.last>timeout)s={id:crypto.randomUUID(),source:source(),last:now};s.last=now;sessionStorage.setItem(sessionKey,JSON.stringify(s));return s;}
export function startAnalytics(path,lang){if(!api||getChoice()!=='allowed'||!crypto.randomUUID||!/^\/(?:[a-z0-9-]+\/)*$/.test(path)||path.startsWith('/admin/'))return ()=>{};
 let visitor;try{visitor=localStorage.getItem(visitorKey)||crypto.randomUUID();localStorage.setItem(visitorKey,visitor);}catch{return ()=>{};}
 let page=null,active=0,visibleSince=null,lastVisible=0;
 const count=now=>{if(visibleSince!==null){active=Math.min(86400000,active+Math.max(0,Math.min(45000,now-visibleSince)));visibleSince=now;}};
 const emit=type=>{if(page)send({...page,type,active:Math.floor(active/1000)});};
 const open=now=>{try{const s=session(now);page={path,lang,visitor,session:s.id,pageId:crypto.randomUUID(),device:device(),browser:browser(),source:s.source};active=0;visibleSince=now;lastVisible=now;emit('view');}catch{page=null;}};
 const beat=()=>{if(document.visibilityState!=='visible'||getChoice()!=='allowed')return;const now=Date.now();if(!page||now-lastVisible>timeout){open(now);return;}count(now);lastVisible=now;try{session(now);}catch{}emit('heartbeat');};
 const hide=()=>{if(visibleSince===null)return;count(Date.now());visibleSince=null;emit('heartbeat');};
 const visibility=()=>{if(document.visibilityState==='visible'){const now=Date.now();if(!page||now-lastVisible>timeout)open(now);else{visibleSince=now;beat();}}else hide();};
 const pageShow=e=>{if(e.persisted)visibility();};
 if(document.visibilityState==='visible')open(Date.now());const timer=setInterval(beat,25000);document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',hide);window.addEventListener('pageshow',pageShow);
 return ()=>{clearInterval(timer);hide();document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',pageShow);};
}
