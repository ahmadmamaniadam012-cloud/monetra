import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,updateProfile,sendPasswordResetEmail,reauthenticateWithCredential,EmailAuthProvider,updatePassword,deleteUser} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,collection,collectionGroup,doc,setDoc,updateDoc,deleteDoc,getDoc,query,where,onSnapshot,serverTimestamp,addDoc,orderBy,limit,increment,arrayUnion,arrayRemove,Timestamp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {CONFIG} from "./config.js";

(function(){var sp=document.getElementById('splash');if(!sp)return;try{if(sessionStorage.getItem('splash')==='1'){sp.remove();return}sessionStorage.setItem('splash','1')}catch(e){}})();

var CATS=['Phones & Gadgets','Fashion & Tailoring','Food','Home & Repairs','Beauty','Tutoring','Transport & Delivery','Other'];
var STATES=['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT Abuja','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara'];
var APP_VER='2.0';
var MAX_GIGS=10;
function svcState(l){return l.state||'Taraba'}
function stateOpts(sel,first){return '<option value="">'+first+'</option>'+STATES.map(function(s){return '<option'+(s===sel?' selected':'')+'>'+esc(s)+'</option>'}).join('')}
var CI=[
 '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
 '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 8l11 10M8.5 16L20 6"/>',
 '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10"/><path d="M17 3c-2 2-3 5-3 8h3v10"/>',
 '<path d="M4 20l8-8"/><path d="M10 6l4-3 5 5-3 4z"/>',
 '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
 '<path d="M3 5h8a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3z"/><path d="M21 5h-8"/><path d="M21 5v13h-8"/>',
 '<rect x="2" y="7" width="12" height="9" rx="1"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
 '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>'
];
var IC={
 home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>',
 admin:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 saved:'<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 chev:'<path d="M9 5l7 7-7 7"/>',
 svc:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/>',
 share:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.7 10.7l6.6-3.4M8.7 13.3l6.6 3.4"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7"/><path d="M12 17h.01"/>',
 doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
 dl:'<path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
 out:'<path d="M9 4H5v16h4"/><path d="M16 8l4 4-4 4M20 12H9"/>',
 find:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 jobs:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
 bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',
 pin:'<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 check:'<path d="M5 12l5 5 9-10"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/>'
};
function svg(p,s){return '<svg viewBox="0 0 24 24" width="'+(s||22)+'" height="'+(s||22)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
function ci(c,s){var i=CATS.indexOf(c);return svg(CI[i<0?7:i],s||20)}
function heartSvg(on){return '<svg viewBox="0 0 24 24" width="18" height="18" fill="'+(on?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/></svg>'}
var TICK='<svg viewBox="0 0 24 24" width="15" height="15" aria-label="Verified" role="img"><path fill="currentColor" d="M12 2l2.4 2 3.1-.2 1 3 2.6 1.7-.9 3 .9 3-2.6 1.7-1 3-3.1-.2L12 22l-2.4-2-3.1.2-1-3L2.9 15.5l.9-3-.9-3L5.5 7.8l1-3 3.1.2z"/><path d="M8.5 12l2.5 2.5L15.5 10" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';

var app=document.getElementById('app');
var configured=CONFIG&&CONFIG.firebase&&CONFIG.firebase.apiKey&&CONFIG.firebase.apiKey.indexOf('PASTE')<0;
var S={view:'home',user:null,authReady:false,approved:[],loaded:false,loadErr:false,all:[],mineList:null,prof:null,profs:{},gal:{},
 chats:[],msgs:[],chatId:null,chatMeta:null,ads:[],reviews:[],favs:[],reports:[],ordB:[],ordS:[],ordA:[],reqs:[],banks:null,priv:null,
 otab:'buy',ofilt:'active',pk:0,confirm:'',settings:{commission:7,whatsapp:''},q:'',cat:'All',state:'All',sort:'feat',
 flt:{min:'',max:'',days:0,r4:false,ver:false},tab:'in',err:'',svcId:null,sellerUid:null,oid:null,gid:'',G:null,delAd:null,anim:false,gridAnim:true,
 editName:false,installEvt:null,hist:[],ph:''};
var ST={},SS={},OWN={};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function naira(n){return '₦'+Number(n).toLocaleString('en-NG')}
function wa(num,text){var d=String(num||'').replace(/\D/g,'');if(!d)return '';if(d.charAt(0)==='0')d='234'+d.slice(1);else if(d.length===10)d='234'+d;return 'https://wa.me/'+d+(text?'?text='+encodeURIComponent(text):'')}
function tileColor(c){return 'var(--t'+(Math.max(0,CATS.indexOf(c))%5+1)+')'}
function initials(s){return String(s||'?').trim().split(/\s+/).slice(0,2).map(function(w){return w.charAt(0)}).join('').toUpperCase()||'?'}
function toast(m){var t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},3200)}
function isAdmin(){return !!(S.user&&S.user.email&&CONFIG.adminEmail&&S.user.email.toLowerCase()===String(CONFIG.adminEmail).toLowerCase())}
function ms(t){return t&&t.toMillis?t.toMillis():(typeof t==='number'?t:Date.now())}
function setErr(m){S.err=m;var e=document.getElementById('err');if(e){e.style.color='';e.textContent=m}}
function owner(l){return l.ownerUid||l.id}
function myName(){return (S.prof&&S.prof.name)||(S.user&&S.user.displayName)||'Customer'}
function myGigs(){return S.mineList||[]}
function myLive(){return myGigs().filter(function(x){return x.status==='approved'&&!x.paused})}
function findSvc(id){return S.approved.find(function(x){return x.id===id})||S.all.find(function(x){return x.id===id})||myGigs().find(function(x){return x.id===id})||null}
function minDays(l){var d=pkgs(l).map(function(p){return p.days||0}).filter(function(x){return x>0});return d.length?Math.min.apply(null,d):0}
function pkgs(l){var a=(l.packages||[]).filter(function(p){return p&&p.price>0});if(!a.length&&l.price>0)a=[{name:'Service',price:l.price,days:0,desc:'',rev:1}];return a}
function dateStr(t){try{return new Date(ms(t)).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
function monthYear(t){try{return new Date(ms(t)).toLocaleDateString('en-GB',{month:'short',year:'numeric'})}catch(e){return ''}}
function timeStr(t){try{return new Date(ms(t)).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
function ago(t){var s=Math.max(0,(Date.now()-ms(t))/1000);if(s<60)return 'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400)return Math.floor(s/3600)+' h ago';return Math.floor(s/86400)+' d ago'}

/* ---------- lively helpers (colours, emojis, empty states, confetti) ---------- */
var AVC=[['#0F5C3A','#1B7F55'],['#9A3412','#C2410C'],['#1E40AF','#2563EB'],['#9D174D','#BE185D'],['#5B21B6','#7C3AED'],['#115E59','#0F766E'],['#991B1B','#B91C1C'],['#3F6212','#4D7C0F']];
function avStyle(name){var h=0,s=String(name||'?');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;var c=AVC[h%AVC.length];return 'background:linear-gradient(135deg,'+c[0]+','+c[1]+');color:#fff'}
var CATEMO={'All':'🌍','Phones & Gadgets':'📱','Fashion & Tailoring':'👗','Food':'🍲','Home & Repairs':'🛠️','Beauty':'💄','Tutoring':'📚','Transport & Delivery':'🛵','Other':'✨'};
var CATSHORT={'All':'All','Phones & Gadgets':'Phones','Fashion & Tailoring':'Fashion','Food':'Food','Home & Repairs':'Repairs','Beauty':'Beauty','Tutoring':'Tutors','Transport & Delivery':'Delivery','Other':'More'};
function emptyBox(emo,title,text,cta,go){return '<div class="emptyx"><div class="eb" aria-hidden="true">'+emo+'</div><b>'+title+'</b><p>'+text+'</p>'+(cta?'<button class="btn" type="button" data-go="'+go+'" data-root="1">'+cta+'</button>':'')+'</div>'}
function greet(){var h=new Date().getHours();return h<12?'Good morning':(h<17?'Good afternoon':'Good evening')}
function confetti(n){
  try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}
  var box=document.createElement('div');box.className='cfbox';box.setAttribute('aria-hidden','true');
  var cols=['#F5B72A','#2FBF71','#FF6B6B','#4DABF7','#B197FC','#FFD43B'],k=n||44,h='';
  for(var i=0;i<k;i++){var w=6+Math.random()*6;h+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+cols[i%cols.length]+';width:'+w.toFixed(1)+'px;height:'+(w*1.6).toFixed(1)+'px;animation-duration:'+(1.5+Math.random()*1.5).toFixed(2)+'s;animation-delay:'+(Math.random()*.4).toFixed(2)+'s;--r:'+(Math.floor(Math.random()*720)-360)+'deg"></i>'}
  box.innerHTML=h;document.body.appendChild(box);setTimeout(function(){box.remove()},3800);
}
var CU={};
function countUp(){
  document.querySelectorAll('[data-count]').forEach(function(el){
    var to=Number(el.dataset.count)||0,key=el.dataset.k||'x';
    if(CU[key]===to||to<=0){el.textContent=to;CU[key]=to;return}
    CU[key]=to;var t0=performance.now();
    (function step(t){var p=Math.min(1,(t-t0)/800);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1&&el.isConnected)requestAnimationFrame(step)})(t0);
  });
}

/* ---------- ratings and seller levels ---------- */
function computeStats(){
  OWN={};S.approved.concat(S.all).forEach(function(l){OWN[l.id]=owner(l)});
  ST={};SS={};
  S.reviews.forEach(function(r){
    var v=Math.max(1,Math.min(5,Math.round(Number(r.rating))||1));
    var s=ST[r.serviceId]||(ST[r.serviceId]={sum:0,n:0,d:[0,0,0,0,0]});s.sum+=v;s.n++;s.d[v-1]++;
    var ow=r.sellerUid||OWN[r.serviceId];if(ow){var q=SS[ow]||(SS[ow]={sum:0,n:0});q.sum+=v;q.n++}
  });
}
function rstat(id){var s=ST[id];return s?{avg:s.sum/s.n,n:s.n,d:s.d}:{avg:0,n:0,d:[0,0,0,0,0]}}
function sstat(uid){var s=SS[uid];return s?{avg:s.sum/s.n,n:s.n}:{avg:0,n:0}}
function levelOf(uid){var s=sstat(uid);if(s.n>=20&&s.avg>=4.8)return 3;if(s.n>=10&&s.avg>=4.6)return 2;if(s.n>=3&&s.avg>=4.3)return 1;return 0}
var LV=['New seller','Level 1','Level 2','Top Rated'];
function lvBadge(uid){var n=levelOf(uid);return '<span class="lv lv'+n+'">'+(n===3?'★ ':'')+LV[n]+'</span>'}
function ratingHtml(r){return r.n?'<span class="stars">★ '+r.avg.toFixed(1)+'</span> <span class="cnt">('+r.n+')</span>':'<span class="cnt">New</span>'}

/* ---------- orders ---------- */
var OST={requested:'Waiting for seller',offered:'Offer sent',accepted:'In progress',revision:'Revision requested',delivered:'Delivered',completed:'Completed',cancelled:'Cancelled',declined:'Declined'};
function ostat(o,me){
  if(o.paid&&o.status==='completed')return 'Paid in app';
  if(o.status==='requested'&&o.providerUid===me)return 'New order';
  if(o.status==='offered'&&o.buyerUid===me)return 'New offer';
  return OST[o.status]||o.status;
}
function allOrders(){var m={};S.ordB.concat(S.ordS,S.ordA).forEach(function(o){m[o.id]=o});return Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return ms(b.updatedAt||b.createdAt)-ms(a.updatedAt||a.createdAt)})}
function findOrder(id){return allOrders().find(function(o){return o.id===id})||null}
function needsMe(o){
  if(!S.user)return false;var me=S.user.uid;
  return (o.providerUid===me&&(o.status==='requested'||o.status==='revision'))||(o.buyerUid===me&&(o.status==='delivered'||o.status==='offered'));
}
function needCount(){return S.user?allOrders().filter(needsMe).length:0}
function isActive(o){return ['requested','offered','accepted','revision','delivered'].indexOf(o.status)>-1}
function dueInfo(o){
  if(!o.dueAt||['accepted','revision'].indexOf(o.status)<0)return '';
  var d=ms(o.dueAt)-Date.now(),days=Math.ceil(Math.abs(d)/864e5);
  if(d<0)return 'Overdue by '+days+(days===1?' day':' days');
  return days<=0?'Due today':'Due in '+days+(days===1?' day':' days');
}

/* ---------- payments (off until payApi is set in config.js) ---------- */
var PAYREF=(function(){try{return new URLSearchParams(location.search).get('reference')||''}catch(e){return ''}})();
function payOn(){return !!(CONFIG&&CONFIG.payApi)}
async function api(path,body){
  var h={'content-type':'application/json'};
  if(auth&&auth.currentUser){h.authorization='Bearer '+await auth.currentUser.getIdToken()}
  var r=await fetch(CONFIG.payApi.replace(/\/$/,'')+path,{method:body?'POST':'GET',headers:h,body:body?JSON.stringify(body):undefined});
  var j=await r.json().catch(function(){return {}});
  if(!r.ok)throw new Error(j.error||'Something went wrong. Try again.');
  return j;
}
async function checkPayReturn(){
  if(!PAYREF||!S.user)return;var ref=PAYREF;PAYREF='';
  try{history.replaceState(null,'',location.pathname)}catch(e){}
  try{await api('/verify',{reference:ref});toast('Payment received. Thank you.')}catch(e){toast('We could not confirm the payment yet. If money left your account, the order will update soon.')}
  S.otab='buy';go('orders',{root:true});
}
async function payOrder(oid,btn){
  if(btn)btn.disabled=true;
  try{var r=await api('/pay',{orderId:oid});location.href=r.url}
  catch(e){toast(e.message);if(btn)btn.disabled=false}
}

/* ---------- live data ---------- */
var auth,db,unsubs={},unsubMsgs=null;
function sub(key,q,ok,err){if(unsubs[key]){try{unsubs[key]()}catch(e){}}unsubs[key]=onSnapshot(q,ok,err||function(){})}
function clearSubs(){Object.keys(unsubs).forEach(function(k){try{unsubs[k]()}catch(e){}delete unsubs[k]})}
function rows(s){return s.docs.map(function(d){return Object.assign({id:d.id},d.data({serverTimestamps:'estimate'}))})}
function refresh(){
  var v=S.view;
  if(v==='home')renderGrid();
  else if(v==='saved')renderSaved();
  else if(v==='service'){renderRevs();renderMore();renderSellerBox()}
  else if(v==='seller'||v==='requests'||v==='mygigs'||v==='account'||v==='order'||v==='orders')render();
  else if(v==='admin')renderAdminLists();
}
function ordChanged(){paintNav();if(v1('orders')||v1('order'))render();else if(v1('admin'))renderAdminLists();else if(v1('chat'))renderOffers()}
function v1(x){return S.view===x}
function paintNav(){var n=document.querySelector('.navbar');if(n)n.outerHTML=navbar()}
function getProfile(uid){
  if(!uid)return;
  if(uid===(S.user&&S.user.uid)&&S.prof){S.profs[uid]=S.prof;return}
  if(S.profs[uid]!==undefined)return;
  S.profs[uid]=null;
  getDoc(doc(db,'profiles',uid)).then(function(s){S.profs[uid]=s.exists()?s.data():{};if(S.view==='service')renderSellerBox();else if(S.view==='seller')render()}).catch(function(){S.profs[uid]={}});
}
function loadGallery(id){
  if(S.gal[id]!==undefined)return;S.gal[id]=null;
  getDoc(doc(db,'services',id,'media','gallery')).then(function(s){S.gal[id]=s.exists()&&Array.isArray(s.data().imgs)?s.data().imgs:[];if(S.view==='service'&&S.svcId===id)paintGallery()}).catch(function(){S.gal[id]=[]});
}
function resetUi(){S.otab='buy';S.ofilt='active';S.confirm='';S.tab='in';S.err='';S.editName=false;S.G=null;S.gid='';S.oid=null;S.priv=null;S.prof=null;S.mineList=null}
if(configured){
  var fb=initializeApp(CONFIG.firebase);auth=getAuth(fb);db=getFirestore(fb);
  onSnapshot(query(collection(db,'services'),where('status','==','approved')),function(s){S.approved=rows(s);S.loaded=true;S.loadErr=false;computeStats();refresh()},function(){S.loaded=true;S.loadErr=true;refresh()});
  onSnapshot(collection(db,'ads'),function(s){S.ads=rows(s);S.ads.sort(function(a,b){return ms(a.createdAt)-ms(b.createdAt)});if(S.view==='home')renderAd();if(S.view==='admin')renderAdminLists()},function(){});
  onSnapshot(doc(db,'settings','main'),function(s){if(s.exists()){S.settings=Object.assign(S.settings,s.data());if(S.view==='home')renderAd()}},function(){});
  onSnapshot(collectionGroup(db,'reviews'),function(s){S.reviews=rows(s);computeStats();refresh()},function(){});
  onSnapshot(query(collection(db,'requests'),where('status','==','open')),function(s){S.reqs=rows(s);if(S.view==='requests')render()},function(){});
  if(payOn()){api('/config').then(function(j){S.payMode=j.mode;if(S.view==='orders'||S.view==='order')render()}).catch(function(){})}
  onAuthStateChanged(auth,function(u){
    var changed=(S.user&&S.user.uid)!==(u&&u.uid);
    S.authReady=true;S.user=u;clearSubs();
    S.chats=[];S.all=[];S.favs=[];S.reports=[];S.ordB=[];S.ordS=[];S.ordA=[];
    if(changed)resetUi();
    if(u&&isAdmin()){
      sub('all',collection(db,'services'),function(s){S.all=rows(s);S.mineList=S.all.filter(function(x){return owner(x)===u.uid});computeStats();refresh()});
      sub('reports',collection(db,'reports'),function(s){S.reports=rows(s);S.reports.sort(function(a,b){return ms(b.at)-ms(a.at)});if(S.view==='admin')renderAdminLists()});
      sub('ordA',collection(db,'orders'),function(s){S.ordA=rows(s);ordChanged()});
    }else if(u){
      sub('mine',query(collection(db,'services'),where('ownerUid','==',u.uid)),function(s){S.mineList=rows(s);if(S.view==='mygigs'||S.view==='account'||S.view==='service')render()},function(){S.mineList=[]});
    }
    if(u){
      sub('prof',doc(db,'profiles',u.uid),function(s){
        if(s.exists()){S.profMade=true;S.prof=s.data();S.profs[u.uid]=S.prof;if(S.view==='account'||S.view==='seller'||S.view==='profedit'&&false)render()}
        else if(!S.profMade&&!S.deleting){S.profMade=true;setDoc(doc(db,'profiles',u.uid),{name:(u.displayName||'Customer').slice(0,40),createdAt:serverTimestamp()},{merge:true}).catch(function(){})}
      },function(){});
      sub('ordB',query(collection(db,'orders'),where('buyerUid','==',u.uid)),function(s){S.ordB=rows(s);ordChanged()});
      sub('ordS',query(collection(db,'orders'),where('providerUid','==',u.uid)),function(s){S.ordS=rows(s);ordChanged()});
      sub('priv',doc(db,'private',u.uid),function(s){S.priv=s.exists()?s.data():null;if(S.view==='payout')render()},function(){});
      sub('chats',query(collection(db,'chats'),where('participants','array-contains',u.uid)),function(s){S.chats=rows(s);S.chats.sort(function(a,b){return ms(b.updatedAt)-ms(a.updatedAt)});if(S.view==='inbox')render();paintNav()});
      sub('favs',doc(db,'users',u.uid),function(s){S.favs=(s.exists()&&s.data().favs)||[];refreshHearts()});
    }else{S.profMade=false}
    if(u&&S.view==='auth'){S.view='home';S.anim=true;S.hist=[]}
    if(!u&&AUTHV.indexOf(S.view)>-1){S.view='home';S.hist=[]}
    render();
    if(u)checkPayReturn();
  });
}
var AUTHV=['mygigs','gig','inbox','chat','saved','pass','orders','order','newreq','payout','profedit'];
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();S.installEvt=e;if(S.view==='account')render()});

/* ---------- navigation (with a real back stack) ---------- */
var NATIVE=!!window.Capacitor;
var popping=false;
function snap(){return {view:S.view,svcId:S.svcId,oid:S.oid,sellerUid:S.sellerUid,chatId:S.chatId,gid:S.gid,tab:S.tab}}
function navBackPage(){
  popping=true;
  try{
    var s=S.hist.pop();
    if(s){S.svcId=s.svcId;S.oid=s.oid;S.sellerUid=s.sellerUid;S.gid=s.gid;S.tab=s.tab;if(s.chatId){S.chatId=s.chatId;S.chatMeta=S.chats.find(function(x){return x.id===s.chatId})||S.chatMeta}go(s.view);return true}
    if(S.view!=='home'){go('home');return true}
  }finally{popping=false}
  return false;
}
window.addEventListener('popstate',function(){navBackPage()});
/* Android back button: go to the previous page, close a popup, or press twice at Home to leave */
var APPP=NATIVE&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App,lastBack=0;
if(APPP&&APPP.addListener){
  APPP.addListener('backButton',function(){
    if(document.getElementById('sheet')){closeSheet();return}
    var onb=document.getElementById('onb');if(onb){onb.remove();return}
    if(navBackPage())return;
    if(Date.now()-lastBack<2200){if(APPP.exitApp)APPP.exitApp();return}
    lastBack=Date.now();toast('Press back again to leave Monetra.');
  });
}
function go(v,opt){
  closeSheet();
  if(!popping){
    try{
      if(opt&&opt.root){S.hist=[];history.replaceState({r:1},'')}
      else if(!(opt&&opt.replace)){S.hist.push(snap());history.pushState({n:S.hist.length},'')}
    }catch(e){}
  }
  S.view=v;S.err='';S.ph='';S.anim=true;S.gridAnim=(v==='home'||v==='saved');S.editName=false;
  if(v==='chat')subMsgs();else if(unsubMsgs){unsubMsgs();unsubMsgs=null}
  render();window.scrollTo(0,0);
}
function goBack(fb){if(S.hist.length){if(APPP&&APPP.addListener){navBackPage();return}try{history.back();return}catch(e){}}go(fb||'home',{root:true})}
function backBtn(label){return '<div class="back"><button class="btn ghost small" data-back="1" type="button">'+svg(IC.back,16)+(label||'Back')+'</button></div>'}

/* ---------- bottom bar ---------- */
function navbar(){
  var v=S.view,n=unreadCount(),items=[];
  function b(k,icon,label,on,cnt){return '<button class="nav'+(on?' on':'')+'" type="button" data-go="'+k+'" data-root="1"'+(cnt?' aria-label="'+label+', '+cnt+' new"':'')+'><span class="ni">'+svg(IC[icon],22)+(cnt?'<span class="nb">'+cnt+'</span>':'')+'</span><span class="nl">'+label+'</span></button>'}
  items.push(b('home','home','Home',v==='home'||v==='service'||v==='seller'));
  items.push(b('requests','jobs','Jobs',v==='requests'||v==='newreq'));
  var oc=needCount();
  items.push(b('orders','bag','Orders',v==='orders'||v==='order',oc));
  items.push(b('inbox','chat','Chats',v==='inbox'||v==='chat',n));
  if(isAdmin())items.push(b('admin','admin','Admin',v==='admin'));
  items.push(b('account','user','Account',['account','mygigs','gig','profedit','about','privacy','terms','refunds','cookies','auth','pass','saved','payout','faq'].indexOf(v)>-1));
  return '<nav class="navbar" aria-label="Main">'+items.join('')+'</nav>';
}

/* ---------- render ---------- */
function render(){
  if(!configured){app.innerHTML='<div class="wrap"><div class="panel"><h2>Almost ready</h2><p>This app needs its database connected. Open <b>config.js</b> on GitHub and paste your Firebase details.</p></div></div>';return}
  if(AUTHV.indexOf(S.view)>-1&&!S.user){S.view='auth'}
  if(S.view==='admin'&&!isAdmin())S.view='home';
  if(S.view==='service'&&!S.svcId)S.view='home';
  if(S.view==='seller'&&!S.sellerUid)S.view='home';
  var v=S.view,y=window.scrollY,keep=!S.anim,h='<div class="wrap'+(S.anim?' enter':'')+'">';S.anim=false;
  var V={home:homeView,service:serviceView,seller:sellerView,auth:authView,mygigs:myGigsView,gig:gigView,inbox:inboxView,chat:chatView,saved:savedView,account:accountView,profedit:profEditView,about:aboutView,privacy:privacyView,terms:termsView,refunds:refundsView,cookies:cookiesView,pass:passView,faq:faqView,orders:ordersView,order:orderView,payout:payoutView,requests:requestsView,newreq:newReqView,admin:adminView};
  h+=(V[v]||homeView)();
  app.innerHTML=h+'</div>'+navbar();
  document.body.classList.toggle('inchat',v==='chat');
  if(v==='home'){renderChips();renderGrid();renderAd()}
  if(v==='service'){paintGallery();renderRevs();renderMore();renderSellerBox();renderPkg()}
  if(v==='saved')renderSaved();
  if(v==='chat'){renderMsgs();renderOffers()}
  if(v==='admin')renderAdminLists();
  if(v==='gig')paintGigPhotos();
  if(keep)window.scrollTo(0,y);
}

/* ---------- sheets (bottom popups) ---------- */
var sheetPrev=null;
function closeSheet(){var s=document.getElementById('sheet');if(s){s.remove();var p=sheetPrev;sheetPrev=null;if(p&&document.contains(p)&&p.focus){try{p.focus({preventScroll:true})}catch(e){}}}}
function sheet(html,handler){
  var prev=document.activeElement;closeSheet();sheetPrev=prev&&prev!==document.body?prev:null;var ov=document.createElement('div');ov.id='sheet';
  ov.innerHTML='<div class="sh-bg"></div><div class="sh" role="dialog" aria-modal="true" tabindex="-1"><div class="sh-grab"></div>'+html+'</div>';
  ov.addEventListener('click',function(e){if(e.target.classList.contains('sh-bg')){closeSheet();return}if(handler)handler(e,ov)});
  ov.addEventListener('keydown',function(e){
    if(e.key==='Escape'){e.preventDefault();closeSheet();return}
    if(e.key!=='Tab')return;
    var f=[].slice.call(ov.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]')).filter(function(x){return !x.disabled&&x.offsetParent!==null});
    if(!f.length)return;var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&(document.activeElement===a||document.activeElement===ov.querySelector('.sh'))){e.preventDefault();z.focus()}
    else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
  });
  document.body.appendChild(ov);
  var sh=ov.querySelector('.sh');var h=sh.querySelector('.sh-t');if(h)sh.setAttribute('aria-label',h.textContent);
  try{sh.focus({preventScroll:true})}catch(e){}
  return ov;
}
function confirmSheet(title,msg,label,fn,danger){
  sheet('<div class="sh-t">'+esc(title)+'</div><p class="note" style="margin:0 8px 8px">'+esc(msg)+'</p><button class="btn'+(danger===false?'':' danger')+'" type="button" id="cfGo">'+esc(label)+'</button><button class="btn ghost" type="button" id="cfNo">Cancel</button>',function(e){
    if(e.target.closest('#cfNo')){closeSheet();return}
    if(e.target.closest('#cfGo')){closeSheet();fn()}
  });
}

/* ---------- home ---------- */
function fltCount(){var f=S.flt;return (f.min||f.max?1:0)+(f.days?1:0)+(f.r4?1:0)+(f.ver?1:0)}
function homeStats(){
  var src=S.approved.filter(function(x){return !x.paused}),own={};
  src.forEach(function(l){own[owner(l)]=1});
  return {n:src.length,s:Object.keys(own).length,r:S.reviews.length};
}
function homeView(){
  var ao='<option value="All">All Nigeria</option>'+STATES.map(function(a){return '<option'+(S.state===a?' selected':'')+'>'+esc(a)+'</option>'}).join('');
  var so=[['feat','Featured first'],['top','Top rated'],['new','Newest'],['price','Lowest price']].map(function(x){return '<option value="'+x[0]+'"'+(S.sort===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('');
  var fc=fltCount(),first=S.user?String(myName()).split(' ')[0]:'',st=homeStats();
  var tk=CATS.map(function(c){return '<span>'+CATEMO[c]+' '+esc(c)+'</span>'}).join('');
  return '<header class="hero"><span class="fl f1" aria-hidden="true">🛵</span><span class="fl f2" aria-hidden="true">✂️</span><span class="fl f3" aria-hidden="true">📱</span>'+
   '<div class="brandrow"><span class="logo">M</span><b>Monetra</b></div><div class="hi">'+greet()+(first?', '+esc(first):'')+' 👋</div><h1>Find services across Nigeria.</h1><p>Tailors, repairers, tutors, riders and more. Compare packages, read reviews, then order.</p>'+
   '<div class="heroact"><button class="btn pop" data-go="gig" data-new="1" type="button">Start selling</button><span class="sticker">Free to join</span></div>'+
   (st.n?'<div class="hstats"><div class="hs"><b data-count="'+st.n+'" data-k="svc">'+st.n+'</b><small>services</small></div><div class="hs"><b data-count="'+st.s+'" data-k="sel">'+st.s+'</b><small>sellers</small></div><div class="hs"><b data-count="'+st.r+'" data-k="rev">'+st.r+'</b><small>reviews</small></div></div>':'')+'</header>'+
   '<div class="ticker" aria-hidden="true"><div class="tk">'+tk+tk+'</div></div>'+
   '<div class="search"><span class="si">'+svg(IC.find,18)+'</span><input id="q" type="search" placeholder="Search: tailor, phone repair, delivery..." aria-label="Search services" autocomplete="off" value="'+esc(S.q)+'"></div>'+
   '<div class="cats" id="chips" role="group" aria-label="Categories"></div>'+
   '<div class="filters"><select id="f_state" aria-label="State">'+ao+'</select><select id="f_sort" aria-label="Sort">'+so+'</select><button class="fbtn'+(fc?' on':'')+'" id="fltBtn" type="button">'+svg(IC.filter,16)+'Filters'+(fc?' · '+fc:'')+'</button></div>'+
   '<div id="ad"></div><div id="rows"></div><div class="count" id="count" aria-live="polite"></div><div class="grid" id="grid"></div>'+
   '<footer><span>Meet in a public place and check the work before you pay.</span>'+legalLinks()+'</footer>';
}
function renderChips(){var el=document.getElementById('chips');if(!el)return;el.innerHTML=['All'].concat(CATS).map(function(c){return '<button type="button" class="cat" data-cat="'+esc(c)+'" aria-pressed="'+(c===S.cat)+'" aria-label="'+esc(c)+'"><span class="ce" style="--c:'+(c==='All'?'var(--t1)':tileColor(c))+'">'+CATEMO[c]+'</span><span class="cl">'+esc(CATSHORT[c])+'</span></button>'}).join('')}
function renderAd(){
  var el=document.getElementById('ad');if(!el)return;
  var list=S.ads.filter(function(a){return a.active}).slice(0,3);
  if(!list.length){
    var link=wa(S.settings.whatsapp,'Hello, I want to advertise on Monetra.');
    el.innerHTML='<div class="ad"><div><span class="tag">Advertise here</span><b>Your shop here</b><small>Reach customers across Nigeria every day. Advertise on Monetra.</small></div>'+(link?'<a class="btn small" href="'+esc(link)+'" target="_blank" rel="noopener">Ask about ads</a>':'')+'</div>';
    return;
  }
  el.innerHTML=list.map(function(a){var l=wa(a.phone,'Hello, I saw your ad on Monetra.');return '<div class="ad"><div><span class="tag">Ad</span><b>'+esc(a.name)+'</b><small>'+esc(a.text)+'</small></div>'+(l?'<a class="btn small" data-ad="'+esc(a.id)+'" href="'+esc(l)+'" target="_blank" rel="noopener">Chat</a>':'')+'</div>'}).join('');
  list.forEach(function(a){countAd(a.id,'views')});
}
function countAd(id,f){
  if(!S.authReady||isAdmin())return;
  if(f==='views'){try{var k='v_'+id;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}}
  var u={};u[f]=increment(1);
  updateDoc(doc(db,'ads',id),u).catch(function(){});
}
function listFiltered(src){
  var t=S.q.trim().toLowerCase(),f=S.flt,mn=parseInt(f.min,10)||0,mx=parseInt(f.max,10)||0;
  var l=src.filter(function(x){
    if(x.paused)return false;
    if(S.cat!=='All'&&x.cat!==S.cat)return false;
    if(S.state!=='All'&&svcState(x)!==S.state)return false;
    if(mn&&(x.price||0)<mn)return false;
    if(mx&&(x.price||0)>mx)return false;
    if(f.days){var d=minDays(x);if(!d||d>f.days)return false}
    if(f.r4){var r=rstat(x.id);if(!r.n||r.avg<4)return false}
    if(f.ver&&!x.verified)return false;
    if(!t)return true;
    return (x.title+' '+x.desc+' '+x.area+' '+svcState(x)+' '+x.cat+' '+x.name).toLowerCase().indexOf(t)>-1;
  });
  var s=S.sort;
  l.sort(function(a,b){
    var ra=rstat(a.id),rb=rstat(b.id);
    if(s==='top')return (rb.avg-ra.avg)||(rb.n-ra.n);
    if(s==='new')return ms(b.createdAt)-ms(a.createdAt);
    if(s==='price')return (a.price||1e12)-(b.price||1e12);
    return ((b.featured?1:0)-(a.featured?1:0))||((levelOf(owner(b)))-(levelOf(owner(a))))||((b.verified?1:0)-(a.verified?1:0))||(rb.avg-ra.avg)||(ms(b.createdAt)-ms(a.createdAt));
  });
  return l;
}
function cardHtml(l,i){
  var r=rstat(l.id),fav=S.favs.indexOf(l.id)>-1,ow=owner(l),lv=levelOf(ow),img=l.thumb||l.photo;
  var media=img?'<img src="'+esc(img)+'" alt="Photo for '+esc(l.title)+'" loading="lazy">':'<span class="ti">'+ci(l.cat,64)+'</span>';
  return '<article class="card'+(i>=0?' rise':'')+'"'+(i>=0?' style="--i:'+Math.min(i,8)+'"':'')+' data-svc="'+esc(l.id)+'" tabindex="0" role="button" aria-label="'+esc(l.title)+'">'+
   '<div class="tile" style="background:'+tileColor(l.cat)+'">'+(l.featured?'<span class="badge">Featured</span>':'')+'<button class="heart'+(fav?' on':'')+'" type="button" data-fav="'+esc(l.id)+'" aria-label="Save this service">'+heartSvg(fav)+'</button>'+media+'</div>'+
   '<div class="cbody"><button class="sl" type="button" data-seller="'+esc(ow)+'"><span class="av" style="'+avStyle(l.name)+'">'+esc(initials(l.name))+'</span><span class="sln">'+esc(l.name)+'</span>'+(l.verified?'<span class="vf">'+TICK+'</span>':'')+(lv?'<span class="lv lv'+lv+'">'+LV[lv]+'</span>':'')+'</button>'+
   '<h3>'+esc(l.title)+'</h3><div class="meta">'+ratingHtml(r)+' · '+esc(l.area?l.area+', ':'')+esc(svcState(l))+'</div><div class="price">'+(l.price?'From '+naira(l.price):'Ask price')+'</div></div></article>';
}
function hrow(title,sub,body){return '<section class="hsec"><div class="hh"><h2>'+title+'</h2>'+(sub?'<small>'+sub+'</small>':'')+'</div><div class="hr">'+body+'</div></section>'}
function renderRows(){
  var el=document.getElementById('rows');if(!el)return;
  var filt=S.q.trim()||S.cat!=='All'||S.state!=='All'||fltCount();
  var src=S.approved.filter(function(x){return !x.paused});
  if(!S.loaded||filt||src.length<4){el.innerHTML='';return}
  function score(l){var r=rstat(l.id);return (l.featured?5:0)+(l.verified?1:0)+r.avg*1.2+Math.min(r.n,10)*.4+levelOf(owner(l))}
  var trend=src.slice().sort(function(a,b){return score(b)-score(a)}).slice(0,6),ids={};
  trend.forEach(function(l){ids[l.id]=1});
  var fresh=src.filter(function(l){return !ids[l.id]}).sort(function(a,b){return ms(b.createdAt)-ms(a.createdAt)}).slice(0,6);
  var seen={},sel=[];
  src.slice().sort(function(a,b){return score(b)-score(a)}).forEach(function(l){var u=owner(l);if(!seen[u]){seen[u]=1;sel.push(l)}});
  var h=hrow('🔥 Top picks','Featured and well reviewed',trend.map(function(l){return cardHtml(l,-1)}).join(''));
  if(fresh.length>=2)h+=hrow('✨ Just added','Fresh gigs',fresh.map(function(l){return cardHtml(l,-1)}).join(''));
  if(sel.length>=3)h+=hrow('🏅 Sellers to know','Tap to visit',sel.slice(0,8).map(function(l){
    var u=owner(l),p=profOf(u),ss=sstat(u),lv=levelOf(u);
    return '<button type="button" class="sc" data-seller="'+esc(u)+'"><span class="avatar" style="'+avStyle(l.name)+'">'+(p&&p.photo?'<img src="'+esc(p.photo)+'" alt="Photo of '+esc(l.name)+'">':esc(initials(l.name)))+'</span><b>'+esc(l.name)+'</b><small>'+(ss.n?'★ '+ss.avg.toFixed(1)+' ('+ss.n+')':'New seller')+'</small>'+(lv?'<span class="lv lv'+lv+'">'+LV[lv]+'</span>':'')+'</button>'}).join(''));
  el.innerHTML=h;
}
function renderGrid(){
  var g=document.getElementById('grid');if(!g)return;var cnt=document.getElementById('count');
  if(!S.loaded){g.innerHTML='<div class="card sk"></div><div class="card sk"></div><div class="card sk"></div><div class="card sk"></div>';cnt.textContent='Loading...';return}
  if(S.loadErr&&!S.approved.length){g.innerHTML=emptyBox('📡','Could not load services','Check your data connection and refresh.');cnt.textContent='';return}
  var list=listFiltered(S.approved),filt=S.q.trim()||S.cat!=='All'||S.state!=='All'||fltCount();
  renderRows();countUp();
  cnt.innerHTML='<b>'+(filt?'🔎 Results':'🛍️ All services')+'</b> <span>'+list.length+(list.length===1?' service':' services')+(filt?' found':' available')+'</span>';
  if(!list.length){g.innerHTML=S.approved.length?emptyBox('🔎','Nothing found','Try a shorter word, another state or clear the filters.'):emptyBox('🚀','No services yet','Be the first. It is free to join.','Start selling','gig');return}
  var anim=S.gridAnim;S.gridAnim=false;
  g.innerHTML=list.map(function(l,i){return cardHtml(l,anim?i:-1)}).join('');
}
function openFilters(){
  var f=S.flt;
  var days=[[0,'Any'],[1,'1 day'],[3,'3 days'],[7,'7 days']];
  sheet('<div class="sh-t">Filters</div>'+
   '<div class="form" style="padding:0 6px"><label>Lowest price (₦)<input id="fl_min" inputmode="numeric" value="'+esc(f.min)+'"></label><label>Highest price (₦)<input id="fl_max" inputmode="numeric" value="'+esc(f.max)+'"></label></div>'+
   '<div class="sh-t" style="font-size:.95rem">Delivery time</div><div class="chips" id="fl_days" style="flex-wrap:wrap;padding:0 6px 6px">'+days.map(function(d){return '<button type="button" class="chip" data-fd="'+d[0]+'" aria-pressed="'+(f.days===d[0])+'">'+d[1]+'</button>'}).join('')+'</div>'+
   '<label class="check2"><input id="fl_r4" type="checkbox"'+(f.r4?' checked':'')+'> Rated 4 stars and up</label><label class="check2"><input id="fl_ver" type="checkbox"'+(f.ver?' checked':'')+'> Verified sellers only</label>'+
   '<button class="btn" type="button" id="flGo">Show results</button><button class="btn ghost" type="button" id="flClr">Clear all</button>',function(e,ov){
    var fd=e.target.closest('[data-fd]');
    if(fd){var v=Number(fd.dataset.fd);ov.querySelectorAll('[data-fd]').forEach(function(b){b.setAttribute('aria-pressed',String(Number(b.dataset.fd)===v))});ov._days=v;return}
    if(e.target.closest('#flClr')){S.flt={min:'',max:'',days:0,r4:false,ver:false};closeSheet();if(S.view==='home')render();return}
    if(e.target.closest('#flGo')){
      var pd=ov.querySelector('[data-fd][aria-pressed="true"]');
      S.flt={min:(ov.querySelector('#fl_min').value||'').replace(/\D/g,''),max:(ov.querySelector('#fl_max').value||'').replace(/\D/g,''),days:pd?Number(pd.dataset.fd):0,r4:ov.querySelector('#fl_r4').checked,ver:ov.querySelector('#fl_ver').checked};
      closeSheet();if(S.view==='home')render();
    }
  });
}

/* ---------- saved ---------- */
function savedView(){return '<div class="back"><button class="btn ghost small" data-go="account" type="button">'+svg(IC.back,16)+'Account</button></div><h2 class="ptitle">Saved</h2><div class="grid" id="sgrid"></div>'}
function renderSaved(){
  var g=document.getElementById('sgrid');if(!g)return;
  var list=S.approved.filter(function(x){return S.favs.indexOf(x.id)>-1});
  if(!list.length){g.innerHTML=emptyBox('💚','Nothing saved yet','Tap the heart on any service to keep it here.','Browse services','home');return}
  var anim=S.gridAnim;S.gridAnim=false;
  g.innerHTML=list.map(function(l,i){return cardHtml(l,anim?i:-1)}).join('');
}
function refreshHearts(){
  document.querySelectorAll('[data-fav]').forEach(function(b){var on=S.favs.indexOf(b.dataset.fav)>-1;b.classList.toggle('on',on);if(b.id!=='dfavBtn')b.innerHTML=heartSvg(on)});
  if(S.view==='saved')renderSaved();
  var dh=document.getElementById('dfav');if(dh){var on2=S.favs.indexOf(S.svcId)>-1;dh.innerHTML=heartSvg(on2)+(on2?'Saved':'Save')}
}
async function toggleFav(id){
  if(!S.user){S.tab='in';go('auth');return}
  var on=S.favs.indexOf(id)>-1;
  S.favs=on?S.favs.filter(function(x){return x!==id}):S.favs.concat([id]);refreshHearts();
  if(!on)document.querySelectorAll('[data-fav="'+id+'"]').forEach(function(b){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')});
  try{await setDoc(doc(db,'users',S.user.uid),{favs:on?arrayRemove(id):arrayUnion(id)},{merge:true})}catch(e){toast('Could not save. Try again.')}
}

/* ---------- helpers for people ---------- */
function avatarHtml(name,photo,cls){return '<span class="avatar'+(cls?' '+cls:'')+'"'+(photo?'':' style="'+avStyle(name)+'"')+'>'+(photo?'<img src="'+esc(photo)+'" alt="Photo of '+esc(name||'user')+'">':esc(initials(name)))+'</span>'}
function commissionPct(){var c=Number(S.settings.commission);return isNaN(c)?7:c}
function profOf(uid){return (S.user&&uid===S.user.uid&&S.prof)||S.profs[uid]||null}

/* ---------- gig page ---------- */
function openService(id){S.svcId=id;S.pk=0;go('service')}
function openSeller(uid){S.sellerUid=uid;getProfile(uid);go('seller')}
function statusPill(l){
  if(l.status==='approved')return l.paused?'<span class="pill">Paused</span>':'<span class="pill ok">Live</span>';
  if(l.status==='pending')return '<span class="pill">Waiting for approval</span>';
  return '<span class="pill bad">Removed</span>';
}
function serviceView(){
  var l=findSvc(S.svcId);
  if(!l)return backBtn()+'<div class="empty">This service is not available any more.</div>';
  loadGallery(l.id);
  var ow=owner(l);getProfile(ow);
  var fav=S.favs.indexOf(l.id)>-1,mine=!!S.user&&S.user.uid===ow,r=rstat(l.id);
  var banner=l.status!=='approved'||l.paused?'<div class="banner">'+(l.status==='pending'?'This gig is waiting for approval. Only you and the admin can see it.':l.status==='removed'?'This gig was removed.':'This gig is paused. Customers cannot see it.')+'</div>':'';
  return backBtn()+banner+'<div id="galwrap"></div>'+
   '<h1 class="dtitle">'+esc(l.title)+'</h1>'+
   '<button class="sl big" type="button" data-seller="'+esc(ow)+'">'+avatarHtml(l.name,(profOf(ow)||{}).photo,'sm')+'<span class="sln">'+esc(l.name)+'</span>'+(l.verified?'<span class="vf">'+TICK+'</span>':'')+lvBadge(ow)+'</button>'+
   '<div class="meta" style="margin:4px 0 8px">'+ratingHtml(r)+' · '+svg(IC.pin,13)+' '+esc(l.area?l.area+', ':'')+esc(svcState(l))+'</div>'+
   '<div class="tags"><span class="pill">'+esc(l.cat)+'</span>'+(l.verified?'<span class="pill ok">Verified</span>':'')+(l.featured?'<span class="pill">Featured</span>':'')+'</div>'+
   '<div id="pkg"></div>'+
   '<div class="actions">'+(mine?'':'<button class="btn wa" type="button" data-chat="'+esc(ow)+'" data-title="'+esc(l.title)+'" data-pname="'+esc(l.name)+'">Contact seller</button>')+
   '<button class="btn ghost" type="button" id="dfavBtn" data-fav="'+esc(l.id)+'"><span id="dfav">'+heartSvg(fav)+(fav?'Saved':'Save')+'</span></button>'+
   '<button class="btn ghost" type="button" id="share">Share</button></div>'+
   (l.desc?'<div class="sec"><h2>About this gig</h2><p class="ddesc">'+esc(l.desc)+'</p></div>':'')+
   '<div class="sec" id="sellerbox"></div>'+
   '<div class="sec"><h2>Reviews</h2><div id="rsum"></div><div id="revs"></div></div>'+
   '<div class="sec" id="more"></div>'+
   '<div class="sec"><button class="btn ghost small" type="button" id="rpToggle">'+svg(IC.flag,14)+'Report this gig</button></div>';
}
function paintGallery(){
  var l=findSvc(S.svcId),w=document.getElementById('galwrap');if(!l||!w)return;
  var g=S.gal[l.id],one=l.thumb||l.photo,imgs=g&&g.length?g:(one?[one]:[]);
  if(!imgs.length){w.innerHTML='<div class="dhero" style="background:'+tileColor(l.cat)+'"><span class="ti big">'+ci(l.cat,96)+'</span></div>';return}
  w.innerHTML='<div class="gal" id="gal">'+imgs.map(function(u,i){return '<img src="'+esc(u)+'" alt="'+esc(l.title)+', photo '+(i+1)+' of '+imgs.length+'">'}).join('')+'</div>'+(imgs.length>1?'<div class="dots gd" id="gdots">'+imgs.map(function(_,i){return '<i class="'+(i===0?'on':'')+'"></i>'}).join('')+'</div>':'');
  var gal=document.getElementById('gal');
  if(imgs.length>1)gal.addEventListener('scroll',function(){var i=Math.round(gal.scrollLeft/Math.max(1,gal.clientWidth));document.querySelectorAll('#gdots i').forEach(function(d,k){d.classList.toggle('on',k===i)})});
}
function renderPkg(){
  var l=findSvc(S.svcId),el=document.getElementById('pkg');if(!l||!el)return;
  var ps=pkgs(l);if(!ps.length){el.innerHTML='';return}
  if(S.pk>=ps.length)S.pk=0;var p=ps[S.pk],mine=S.user&&S.user.uid===owner(l),live=l.status==='approved'&&!l.paused,rv=p.rev==null?1:p.rev;
  el.innerHTML='<div class="pk"><div class="pktabs">'+ps.map(function(x,i){return '<button type="button" class="pkt'+(i===S.pk?' on':'')+'" data-pk="'+i+'">'+esc(x.name)+'</button>'}).join('')+'</div><div class="pkbody"><div class="pkp">'+naira(p.price)+'</div>'+
   '<div class="cnt pkm">'+(p.days?'<span>'+svg(IC.clock,14)+p.days+(p.days==1?' day':' days')+' delivery</span>':'')+'<span>'+svg(IC.check,14)+rv+(rv==1?' revision':' revisions')+'</span></div>'+(p.desc?'<p>'+esc(p.desc)+'</p>':'')+
   (mine?'<button class="btn full" type="button" data-gedit="'+esc(l.id)+'">Edit this gig</button>':(live?'<button class="btn full" type="button" id="orderBtn">Order now · '+naira(p.price)+'</button><div class="note">You pay the seller after the work is delivered.</div>':''))+'</div></div>';
}
function renderSellerBox(){
  var l=findSvc(S.svcId),el=document.getElementById('sellerbox');if(!l||!el)return;
  var ow=owner(l),p=profOf(ow)||{},s=sstat(ow);
  el.innerHTML='<h2>About the seller</h2><div class="panel" style="margin-top:0"><div class="prof">'+avatarHtml(l.name,p.photo)+'<div><b>'+esc(l.name)+'</b>'+(l.verified?' <span class="vf">'+TICK+'</span>':'')+'<br>'+lvBadge(ow)+'</div></div>'+
   '<div class="meta" style="margin-top:8px">'+(p.state||p.city?svg(IC.pin,13)+' '+esc((p.city?p.city+', ':'')+(p.state||''))+' · ':'')+(p.createdAt?'Member since '+esc(monthYear(p.createdAt))+' · ':'')+(s.n?s.avg.toFixed(1)+' ★ from '+s.n+(s.n===1?' review':' reviews'):'No reviews yet')+'</div>'+
   (p.bio?'<p class="ddesc">'+esc(p.bio)+'</p>':'')+'<div class="actions"><button class="btn ghost small" type="button" data-seller="'+esc(ow)+'">View profile</button></div></div>';
}
function renderMore(){
  var l=findSvc(S.svcId),el=document.getElementById('more');if(!l||!el)return;
  var ow=owner(l),list=S.approved.filter(function(x){return owner(x)===ow&&x.id!==l.id&&!x.paused}).slice(0,4);
  if(!list.length){el.innerHTML='';return}
  el.innerHTML='<h2>More from '+esc(l.name)+'</h2><div class="grid">'+list.map(function(x){return cardHtml(x,-1)}).join('')+'</div>';
}
function starStr(n){return '★'.repeat(Math.max(0,Math.min(5,Math.round(n))))}
function renderRevs(){
  var l=findSvc(S.svcId);if(!l)return;
  var sum=document.getElementById('rsum'),el=document.getElementById('revs');if(!sum||!el)return;
  var list=S.reviews.filter(function(r){return r.serviceId===l.id}).sort(function(a,b){return ms(b.at)-ms(a.at)});
  var st=rstat(l.id);
  sum.innerHTML=st.n?'<div class="rsum"><span class="big">'+st.avg.toFixed(1)+'</span><div>'+ratingHtml(st)+'<div class="cnt">'+st.n+(st.n===1?' review':' reviews')+'</div></div></div>'+
    '<div class="bars">'+[5,4,3,2,1].map(function(k){var c=st.d[k-1],w=Math.round(c*100/st.n);return '<div class="bar2"><span>'+k+' ★</span><i><b style="width:'+w+'%"></b></i><span class="cnt">'+c+'</span></div>'}).join('')+'</div>':'<div class="note">No reviews yet. Reviews come from customers who finished an order.</div>';
  el.innerHTML=list.map(function(r){
    var del=S.user&&(isAdmin()||r.reviewerUid===S.user.uid||r.id===S.user.uid);
    var canReply=S.user&&!r.reply&&r.sellerUid&&r.sellerUid===S.user.uid;
    return '<div class="rev"><div><b>'+esc(r.name||'Customer')+'</b> <span class="stars">'+starStr(r.rating)+'</span> <span class="cnt">'+esc(dateStr(r.at))+'</span></div>'+(r.text?'<div>'+esc(r.text)+'</div>':'')+
     (r.reply?'<div class="reply"><b>Reply from '+esc(l.name)+'</b><div>'+esc(r.reply)+'</div></div>':'')+
     (canReply?'<button class="btn ghost small" type="button" data-a="reply" data-sid="'+esc(r.serviceId)+'" data-rid="'+esc(r.id)+'">Reply</button> ':'')+
     (del?'<button class="btn ghost small" type="button" data-rvdel="'+esc(r.id)+'" data-sid="'+esc(r.serviceId)+'">Delete</button>':'')+'</div>';
  }).join('');
}
function openReply(sid,rid){
  var r=S.reviews.find(function(x){return x.id===rid&&x.serviceId===sid});if(!r)return;
  sheet('<div class="sh-t">Reply to '+esc(r.name||'Customer')+'</div><p class="note" style="margin:0 8px 6px">'+esc(starStr(r.rating)+(r.text?' — '+r.text:''))+'</p><textarea id="rp_in" rows="3" maxlength="300" placeholder="Say thank you or answer politely"></textarea><div class="err" id="serr" role="alert"></div><button class="btn" type="button" id="rpGo">Post reply</button>',async function(e){
    if(!e.target.closest('#rpGo'))return;
    var tx=(document.getElementById('rp_in').value||'').trim();if(!tx){document.getElementById('serr').textContent='Write your reply.';return}
    try{await updateDoc(doc(db,'services',sid,'reviews',rid),{reply:tx.slice(0,300),replyAt:serverTimestamp()});closeSheet();toast('Reply posted.')}
    catch(x){document.getElementById('serr').textContent='Could not post the reply. Try again.'}
  });
}
function openOrder(){
  var l=findSvc(S.svcId);if(!l)return;
  if(!S.user){S.tab='in';go('auth');return}
  var ow=owner(l);
  if(S.user.uid===ow){toast('This is your own service.');return}
  var ps=pkgs(l),p=ps[Math.min(S.pk,ps.length-1)];if(!p)return;
  var rv=p.rev==null?1:p.rev;
  sheet('<div class="sh-t">Order: '+esc(l.title)+'</div><div class="ordsum"><b>'+esc(p.name)+'</b> · '+naira(p.price)+(p.days?' · '+p.days+(p.days==1?' day':' days'):'')+' · '+rv+(rv==1?' revision':' revisions')+'</div><textarea id="o_note" rows="3" maxlength="300" placeholder="Tell the seller what you need (size, colour, address, date...)"></textarea><div class="note"><b>You pay '+naira(p.price)+'.</b> There is no extra fee for you. '+(payOn()?'You pay the seller after the work is delivered, by card in the app or in cash.':'You pay the seller directly (cash or bank transfer) after the work is delivered.')+' Chat with the seller anytime.</div><div class="err" id="oerr" role="alert"></div><button class="btn" type="button" id="oGo">Send order</button>',async function(e){
    var b=e.target.closest('#oGo');if(!b)return;
    b.disabled=true;
    var me=S.user.uid,bn=myName();
    try{
      try{await setDoc(doc(db,'chats',ow+'_'+me),{providerUid:ow,buyerUid:me,participants:[ow,me],providerName:l.name,buyerName:bn,serviceTitle:l.title},{merge:true})}catch(x){}
      var ref=await addDoc(collection(db,'orders'),{serviceId:l.id,providerUid:ow,buyerUid:me,participants:[ow,me],providerName:l.name,buyerName:bn,serviceTitle:l.title,pkgName:p.name,price:p.price,days:p.days||0,revLimit:Math.max(0,Math.min(5,parseInt(rv,10)||0)),revisions:0,note:(document.getElementById('o_note').value||'').trim().slice(0,300),status:'requested',commissionPct:commissionPct(),createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
      closeSheet();S.oid=ref.id;S.otab='buy';toast('Order sent! 🎉 The seller will reply.');confetti(36);go('order');
    }catch(x){var er=document.getElementById('oerr');if(er)er.textContent='Could not send the order. Check your connection and try again.';b.disabled=false}
  });
}

/* ---------- report ---------- */
function openReport(sid,title,reason){
  if(!S.user){S.tab='in';go('auth');return}
  var reasons=reason?[reason]:['Looks like a scam','Wrong or fake information','Offensive or unsafe','Other'];
  sheet('<div class="sh-t">Report</div><div class="chips" id="rp_r" style="flex-wrap:wrap;padding:0 6px 6px">'+reasons.map(function(x,i){return '<button type="button" class="chip" data-rr="'+i+'" aria-pressed="'+(i===0)+'">'+esc(x)+'</button>'}).join('')+'</div><textarea id="rp_text" rows="3" maxlength="300" placeholder="Tell us more (optional)"></textarea><div class="err" id="serr" role="alert"></div><button class="btn danger" type="button" id="rpSend">Send report</button>',async function(e,ov){
    var rr=e.target.closest('[data-rr]');
    if(rr){ov.querySelectorAll('[data-rr]').forEach(function(b){b.setAttribute('aria-pressed',String(b===rr))});return}
    if(!e.target.closest('#rpSend'))return;
    var sel=ov.querySelector('[data-rr][aria-pressed="true"]');
    try{await addDoc(collection(db,'reports'),{serviceId:sid,serviceTitle:title||'',reporterUid:S.user.uid,reason:sel?reasons[Number(sel.dataset.rr)]:reasons[0],text:(document.getElementById('rp_text').value||'').trim().slice(0,300),status:'open',at:serverTimestamp()});closeSheet();toast('Thank you. We will look into it.')}
    catch(x){document.getElementById('serr').textContent='Could not send the report. Try again.'}
  });
}
async function shareApp(){
  var apk=(CONFIG&&CONFIG.inviteApk)||'https://github.com/ahmadmamaniadam012-cloud/monetra/releases/latest';
  var web=(CONFIG&&CONFIG.inviteWeb)||'https://ahmadmamaniadam012-cloud.github.io/monetra/';
  var text='Monetra: find services across Nigeria, or sell yours. It is free to join.\n\nAndroid app: '+apk+'\niPhone or browser: '+web;
  var P=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Share;
  if(P&&P.share){try{await P.share({title:'Monetra',text:text,dialogTitle:'Invite friends'})}catch(e){}return}
  if(navigator.share){try{await navigator.share({title:'Monetra',text:text})}catch(e){}return}
  try{await navigator.clipboard.writeText(text);toast('Invite copied. Paste it in WhatsApp.')}catch(e){toast('Could not copy. Try again.')}
}

/* ---------- seller profile page ---------- */
function sellerView(){
  var uid=S.sellerUid;getProfile(uid);
  var p=profOf(uid)||{},gigs=S.approved.filter(function(x){return owner(x)===uid&&!x.paused});
  var name=p.name||(gigs[0]&&gigs[0].name)||'Seller',s=sstat(uid),mine=!!S.user&&S.user.uid===uid;
  var verified=gigs.some(function(x){return x.verified});
  var revs=S.reviews.filter(function(r){return (r.sellerUid||OWN[r.serviceId])===uid}).sort(function(a,b){return ms(b.at)-ms(a.at)}).slice(0,12);
  var loc=(p.city?p.city+', ':'')+(p.state||'');
  return backBtn()+'<div class="panel" style="margin-top:8px"><div class="prof">'+avatarHtml(name,p.photo,'xl')+'<div><h1 class="dtitle" style="margin:0">'+esc(name)+(verified?' <span class="vf">'+TICK+'</span>':'')+'</h1>'+lvBadge(uid)+'</div></div>'+
   '<div class="stats"><div><b>'+(s.n?s.avg.toFixed(1)+' ★':'New')+'</b><small>Rating</small></div><div><b>'+s.n+'</b><small>Reviews</small></div><div><b>'+gigs.length+'</b><small>Gigs</small></div></div>'+
   '<div class="meta">'+(loc?svg(IC.pin,13)+' '+esc(loc)+' · ':'')+(p.createdAt?'Member since '+esc(monthYear(p.createdAt)):'')+'</div>'+
   (p.bio?'<p class="ddesc">'+esc(p.bio)+'</p>':(mine?'<p class="note">Add a short bio so customers trust you.</p>':''))+
   '<div class="actions">'+(mine?'<button class="btn" type="button" data-go="profedit">Edit profile</button><button class="btn ghost" type="button" data-go="mygigs">My gigs</button>':(gigs.length?'<button class="btn wa" type="button" data-chat="'+esc(uid)+'" data-title="'+esc(gigs[0].title)+'" data-pname="'+esc(name)+'">Contact me</button>':''))+'</div></div>'+
   '<div class="sec"><h2>Gigs</h2>'+(gigs.length?'<div class="grid">'+gigs.map(function(x){return cardHtml(x,-1)}).join('')+'</div>':'<div class="empty">No live gigs yet.</div>')+'</div>'+
   '<div class="sec"><h2>Reviews</h2>'+(revs.length?revs.map(function(r){var g=findSvc(r.serviceId);return '<div class="rev"><div><b>'+esc(r.name||'Customer')+'</b> <span class="stars">'+starStr(r.rating)+'</span> <span class="cnt">'+esc(dateStr(r.at))+'</span></div>'+(g?'<div class="cnt">'+esc(g.title)+'</div>':'')+(r.text?'<div>'+esc(r.text)+'</div>':'')+(r.reply?'<div class="reply"><b>Reply from '+esc(name)+'</b><div>'+esc(r.reply)+'</div></div>':'')+'</div>'}).join(''):'<div class="note">No reviews yet.</div>')+'</div>';
}

/* ---------- sign in / create account ---------- */
function authView(){
  var up=S.tab==='up';
  return '<div class="authbox"><div class="logo big">M</div><h1>'+(up?'Create your account':'Welcome back')+'</h1><p class="note">'+(up?'Free to join. Order from sellers or sell your own services. Sellers pay '+commissionPct()+'% only when a job is completed.':'Sign in to order, chat, save services and manage your gigs.')+'</p></div>'+
   '<div class="panel"><div class="tabs"><button class="chip" data-tab="in" aria-pressed="'+!up+'" type="button">Sign in</button><button class="chip" data-tab="up" aria-pressed="'+up+'" type="button">Create account</button></div>'+
   '<div class="form">'+(up?'<label class="full">Your name<input id="a_name" maxlength="40" autocomplete="name"></label>':'')+'<label class="full">Email<input id="a_email" type="email" autocomplete="email" inputmode="email"></label><label class="full">Password (6 or more characters)<input id="a_pass" type="password" autocomplete="'+(up?'new-password':'current-password')+'"></label>'+
   (up?'<label class="full check consent"><input id="a_agree" type="checkbox"> <span>I am 18 or older. I agree to the <button class="linkbtn" type="button" data-legal="terms">Terms of service</button> and the <button class="linkbtn" type="button" data-legal="privacy">Privacy policy</button>.</span></label>':'')+
   '<div class="full err" id="err" role="alert">'+esc(S.err)+'</div><div class="full"><button class="btn" id="authGo" type="button">'+(up?'Create account':'Sign in')+'</button> <button class="btn ghost" data-go="home" data-root="1" type="button">Back</button>'+(up?'':' <button class="btn ghost" id="forgot" type="button">Forgot password?</button>')+'</div>'+
   '</div></div>'+legalLinks();
}
function authErr(e){var c=e&&e.code||'';if(c.indexOf('invalid-email')>-1)return 'That email does not look right.';if(c.indexOf('weak-password')>-1)return 'Use a password with at least 6 characters.';if(c.indexOf('email-already')>-1)return 'This email already has an account. Tap Sign in.';if(c.indexOf('invalid-credential')>-1||c.indexOf('wrong-password')>-1||c.indexOf('user-not-found')>-1)return 'Wrong email or password.';if(c.indexOf('too-many')>-1)return 'Too many tries. Wait a few minutes and try again.';if(c.indexOf('network')>-1)return 'No connection. Check your data and try again.';return 'Something went wrong. Try again.'}

/* ---------- account ---------- */
function li(icon,label,sub,attr){return '<button class="li" type="button" '+attr+'><span class="lic">'+svg(IC[icon],20)+'</span><span class="lit">'+label+(sub?'<small>'+sub+'</small>':'')+'</span>'+svg(IC.chev,18)+'</button>'}
function accountView(){
  var help=wa(S.settings.whatsapp,'Hello, I need help with Monetra.');
  var common=(S.installEvt?li('dl','Install Monetra','Add the app to your home screen','id="install"'):'')+li('share','Invite friends','Share the app on WhatsApp','id="share"')+(help?'<a class="li" href="'+esc(help)+'" target="_blank" rel="noopener"><span class="lic">'+svg(IC.help,20)+'</span><span class="lit">Help and contact<small>Chat with us on WhatsApp</small></span>'+svg(IC.chev,18)+'</a>':'')+li('help','Help and FAQ','How Monetra works','data-go="faq"')+li('doc','Policies and contact','Privacy, terms, refunds, cookies','data-go="about"');
  if(!S.user)return '<h2 class="ptitle">Account</h2><div class="panel"><h2>Join Monetra</h2><p class="note">Sign in to order, chat with sellers, save services, leave reviews and sell your own services. It is free to join.</p><div class="actions"><button class="btn" type="button" data-authtab="in">Sign in</button><button class="btn ghost" type="button" data-authtab="up">Create account</button></div></div>'+common;
  var gigs=myGigs(),live=myLive().length,nm=myName(),p=S.prof||{};
  var head=S.editName?'<div class="form"><label class="full">Your name<input id="n_name" maxlength="40" value="'+esc(nm)+'"></label><div class="full"><button class="btn" id="saveName" type="button">Save</button> <button class="btn ghost" id="cancelName" type="button">Cancel</button></div></div>':'<div class="prof">'+avatarHtml(nm,p.photo,'lg')+'<div><b>'+esc(nm)+'</b>'+(!isAdmin()?'<br>'+lvBadge(S.user.uid):'')+'<br><small class="cnt">'+esc(S.user.email)+'</small></div></div>';
  return '<h2 class="ptitle">Account</h2><div class="panel acch">'+head+(S.editName?'':'<div class="actions"><button class="btn small" type="button" data-seller="'+esc(S.user.uid)+'">View my profile</button><button class="btn ghost small" type="button" data-go="profedit">Edit profile</button></div>')+'</div>'+
   li('svc','My gigs',S.mineList===null?'Loading...':(gigs.length?gigs.length+(gigs.length===1?' gig':' gigs')+' · '+live+' live':'Sell your skills. Free to list'),'data-go="mygigs"')+
   li('bag','My orders','Orders you bought and sold','data-go="orders" data-root="1"')+
   (gigs.length&&payOn()?li('doc','Payout account',S.priv?('Paid to '+esc(S.priv.accountName)+' ending '+esc(S.priv.last4)):'Add your bank to get paid in the app','data-go="payout"'):'')+
   li('saved','Saved services',S.favs.length+' saved','data-go="saved"')+
   li('lock','Change password','Use your current password','data-go="pass"')+
   common+
   li('out','Sign out','','id="out"')+
   (isAdmin()?'':li('trash','Delete account','Remove your login, profile, gigs and saved items','id="delAcct"'))+
   '<p class="note" style="text-align:center;margin-top:16px">Monetra version '+APP_VER+'</p>';
}

/* ---------- edit profile ---------- */
function profEditView(){
  var p=S.prof||{},ph=S.ph||p.photo||'';
  return backBtn('Account')+'<div class="panel"><h2>Edit profile</h2><p class="note">This is what customers see on your seller page.</p>'+
   '<div class="form"><div class="full photoprev avprev" id="pe_prev">'+(ph?'<img src="'+esc(ph)+'" alt="Your photo">':'<span>No photo yet</span>')+'</div><label class="full">Profile photo<input id="pe_photo" type="file" accept="image/*"></label>'+
   '<label class="full">Your name<input id="pe_name" maxlength="40" value="'+esc(p.name||myName())+'"></label>'+
   '<label>State<select id="pe_state" aria-label="State">'+stateOpts(p.state||'','Choose your state')+'</select></label><label>City or area<input id="pe_city" maxlength="40" value="'+esc(p.city||'')+'"></label>'+
   '<label class="full">About you (what you do, how long, why customers can trust you)<textarea id="pe_bio" rows="4" maxlength="300">'+esc(p.bio||'')+'</textarea></label>'+
   '<div class="full err" id="err" role="alert"></div><div class="full"><button class="btn" id="peGo" type="button">Save profile</button></div></div></div>';
}
async function saveProfile(btn){
  var g=function(i){return (document.getElementById(i).value||'').trim()};
  var name=g('pe_name');if(!name){setErr('Type your name.');return}
  btn.disabled=true;
  var data={name:name.slice(0,40),bio:g('pe_bio').slice(0,300),state:g('pe_state'),city:g('pe_city').slice(0,40)};
  if(S.ph)data.photo=S.ph;
  try{
    if(auth.currentUser.displayName!==data.name){try{await updateProfile(auth.currentUser,{displayName:data.name})}catch(x){}}
    await setDoc(doc(db,'profiles',S.user.uid),data,{merge:true});
    S.user=auth.currentUser;
    if((S.prof&&S.prof.name)!==data.name){myGigs().forEach(function(x){if(x.name!==data.name)updateDoc(doc(db,'services',x.id),{name:data.name}).catch(function(){})})}
    S.ph='';toast('Profile saved.');goBack('account');
  }catch(x){setErr('Could not save. Check your connection and try again.');btn.disabled=false}
}

/* ---------- help, password, delete ---------- */
function faqView(){
  var q=[['How do I find a service?','Search on Home or pick a category and a state. Use Filters for price, delivery time and rating. Tap a gig to see packages, photos, reviews and the seller.'],
   ['How do I order?','Open a gig, pick a package and tap Order now. The seller accepts, does the work and delivers it. You then pay and complete the order. You can ask for changes if something is wrong.'],
   ['What is a custom offer?','If you chat with a seller about something special, the seller can send you a custom offer with its own price and days. Accept it in Chats or Orders.'],
   ['How do I pay?',payOn()?'Pay in the app by card or bank transfer if the seller has set up a payout account, or pay cash. Meet in a public place and check the work first.':'You pay the seller directly, in cash or by bank transfer, after the work is delivered. Monetra does not hold your money. Meet in a public place and check the work first.'],
   ['What does Monetra charge?',feeLine()+' Buyers pay no extra fee. See the Terms for details.'],
   ['How do I start selling?','Go to Account, tap My gigs and create a gig with up to 3 packages and 3 photos. It is free to list. We check it, then it goes live. You can have many gigs. '+feeLine()],
   ['How do I get paid?',payOn()?'Add your bank in Account, Payout account. Customers who pay in the app are paid straight to your bank. Monetra keeps its agreed percentage.':'Customers pay you directly, in cash or by bank transfer. When a job is completed, Monetra’s '+commissionPct()+'% fee is owed on the order price. Your Orders page shows the total.'],
   ['What are seller levels?','Level 1, Level 2 and Top Rated come from good reviews on completed orders. Deliver on time and be polite to level up.'],
   ['Someone is cheating or lying.','Open their gig or the order and tap Report. Never send money to someone you do not trust.'],
   ['How do I delete my account and data?','Go to Account, then Delete account at the bottom. It removes your login, profile, gigs, saved items and your reviews. Read the Privacy policy to see what may stay.']];
  return backBtn('Account')+'<div class="panel"><h2>Help and FAQ</h2>'+q.map(function(x){return '<details class="faq"><summary>'+esc(x[0])+'</summary><p>'+esc(x[1])+'</p></details>'}).join('')+'</div>';
}
function passView(){
  return backBtn('Account')+'<div class="panel"><h2>Change password</h2><p class="note">For your safety, type your current password first. Use a new password nobody can guess, and do not share it.</p>'+
   '<div class="form"><label class="full">Current password<input id="p_old" type="password" autocomplete="current-password"></label><label class="full">New password (6 or more characters)<input id="p_new" type="password" autocomplete="new-password"></label><label class="full">Type the new password again<input id="p_new2" type="password" autocomplete="new-password"></label>'+
   '<label class="full check" style="flex-direction:row;gap:8px;font-size:.9rem"><input id="p_show" type="checkbox" style="width:auto"> <span>Show passwords</span></label>'+
   '<div class="full err" id="err" role="alert"></div><div class="full"><button class="btn" id="passGo" type="button">Save new password</button> <button class="btn ghost" id="passForgot" type="button">I forgot my current password</button></div></div></div>';
}
async function changePass(btn){
  var o=document.getElementById('p_old').value,n=document.getElementById('p_new').value,n2=document.getElementById('p_new2').value;
  if(!o||!n||!n2){setErr('Fill in all three boxes.');return}
  if(n.length<6){setErr('The new password needs at least 6 characters.');return}
  if(n===o){setErr('The new password must be different from the current one.');return}
  if(n!==n2){setErr('The two new passwords do not match.');return}
  btn.disabled=true;
  try{
    await reauthenticateWithCredential(auth.currentUser,EmailAuthProvider.credential(S.user.email,o));
    await updatePassword(auth.currentUser,n);
    toast('Password changed.');goBack('account');
  }catch(e){
    var c=(e&&e.code)||'';
    setErr(c.indexOf('wrong-password')>-1||c.indexOf('invalid-credential')>-1?'Your current password is wrong.':c.indexOf('too-many')>-1?'Too many tries. Wait a few minutes and try again.':c.indexOf('weak')>-1?'Choose a stronger password.':c.indexOf('network')>-1?'No connection. Check your data.':'Could not change it. Try again.');
    btn.disabled=false;
  }
}
function openDelete(){
  sheet('<div class="sh-t">Delete your account?</div><p class="note" style="margin:0 8px 8px">This removes your login, profile, gigs, saved items, payout details and your reviews. It cannot be undone. Chats and orders you shared with other people may stay for their records, with your name changed to “Deleted user”. Type your password to confirm.</p><input id="d_pass" type="password" autocomplete="current-password" placeholder="Your password" style="width:100%;padding:12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--ink)"><div class="err" id="derr" role="alert"></div><button class="btn danger" type="button" id="dGo">Delete my account</button><button class="btn ghost" type="button" id="dNo">Cancel</button>',async function(e){
    if(e.target.closest('#dNo')){closeSheet();return}
    var b=e.target.closest('#dGo');if(!b)return;
    var pw=document.getElementById('d_pass').value,er=document.getElementById('derr');
    if(!pw){er.textContent='Type your password.';return}
    b.disabled=true;
    try{
      await reauthenticateWithCredential(auth.currentUser,EmailAuthProvider.credential(S.user.email,pw));
      S.deleting=true;var uid=S.user.uid,gs=myGigs().slice();
      for(var i=0;i<gs.length;i++){try{await deleteDoc(doc(db,'services',gs[i].id,'media','gallery'))}catch(x){}try{await deleteDoc(doc(db,'services',gs[i].id))}catch(x){}}
      var rv=S.reviews.filter(function(r){return r.reviewerUid===uid&&r.serviceId});
      for(var j=0;j<rv.length;j++){try{await deleteDoc(doc(db,'services',rv[j].serviceId,'reviews',rv[j].id))}catch(x){}}
      var ch=S.chats.slice();
      for(var k=0;k<ch.length;k++){var up={};up[ch[k].providerUid===uid?'providerName':'buyerName']='Deleted user';try{await updateDoc(doc(db,'chats',ch[k].id),up)}catch(x){}}
      try{await deleteDoc(doc(db,'users',uid))}catch(x){}
      try{await deleteDoc(doc(db,'private',uid))}catch(x){}
      try{await deleteDoc(doc(db,'consents',uid))}catch(x){}
      try{await deleteDoc(doc(db,'profiles',uid))}catch(x){}
      await deleteUser(auth.currentUser);
      closeSheet();go('home',{root:true});toast('Your account was deleted.');
    }catch(x){S.deleting=false;var c=(x&&x.code)||'';er.textContent=c.indexOf('wrong-password')>-1||c.indexOf('invalid-credential')>-1?'Wrong password.':'Could not delete. Try again.';b.disabled=false}
  });
}

/* ---------- payout account (needs the payment server) ---------- */
function payoutView(){
  if(!S.banks&&payOn()){api('/banks').then(function(j){S.banks=j.banks||[];if(S.view==='payout')render()}).catch(function(){S.banks=[];if(S.view==='payout')render()})}
  var opts=(S.banks||[]).map(function(x){return '<option value="'+esc(x.code)+'">'+esc(x.name)+'</option>'}).join('');
  var cur=S.priv?'<div class="note">Saved: <b>'+esc(S.priv.accountName)+'</b>, account ending '+esc(S.priv.last4)+'. Send new details below to change it.</div>':'';
  return backBtn('Account')+'<div class="panel"><h2>Payout account</h2><p class="note">When a customer pays in the app, the money goes straight to this bank account. Monetra keeps its percentage automatically. Use your own account.</p>'+cur+
   '<div class="form"><label class="full">Your bank<select id="b_bank" aria-label="Your bank">'+(S.banks?'<option value="">Choose your bank</option>'+opts:'<option value="">Loading banks...</option>')+'</select></label><label class="full">Account number (10 digits)<input id="b_acct" inputmode="numeric" maxlength="10" autocomplete="off"></label><div class="full err" id="err" role="alert"></div><div class="full"><button class="btn" id="payoutGo" type="button">Save payout account</button></div></div></div>';
}

/* ---------- photos ---------- */
function resize(src,max,cap){
  return new Promise(function(res,rej){
    function withImg(url){
      var im=new Image();im.onerror=rej;
      im.onload=function(){
        var s=Math.min(1,max/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*s)),h=Math.max(1,Math.round(im.height*s));
        var c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);
        var q=.78,u=c.toDataURL('image/jpeg',q);
        while(u.length>cap&&q>.35){q-=.08;u=c.toDataURL('image/jpeg',q)}
        while(u.length>cap&&w>140){w=Math.round(w*.8);h=Math.round(h*.8);c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);u=c.toDataURL('image/jpeg',.6)}
        res(u);
      };
      im.src=url;
    }
    if(typeof src==='string'){withImg(src);return}
    var r=new FileReader();r.onerror=rej;r.onload=function(){withImg(r.result)};r.readAsDataURL(src);
  });
}

/* ---------- my gigs ---------- */
function myGigsView(){
  var gs=S.mineList;
  var head=backBtn('Account').replace('data-back="1"','data-go="account"')+'<h2 class="ptitle">My gigs</h2><p class="note">A gig is one service you sell. You can have many gigs, each with up to 3 packages and 3 photos.</p><div class="actions"><button class="btn pop" type="button" data-go="gig" data-new="1">'+svg(IC.plus,16)+'Create a new gig</button></div>';
  if(gs===null)return head+'<div class="empty">Loading your gigs...</div>';
  if(!gs.length)return head+emptyBox('🛍️','No gigs yet','Create your first gig. It is free, and customers across Nigeria can find you.','');
  gs=gs.slice().sort(function(a,b){return ms(b.createdAt)-ms(a.createdAt)});
  return head+gs.map(function(g){
    var r=rstat(g.id),img=g.thumb||g.photo;
    return '<div class="oc gigrow"><div class="gth" style="background:'+tileColor(g.cat)+'">'+(img?'<img src="'+esc(img)+'" alt="Cover photo of '+esc(g.title)+'">':ci(g.cat,28))+'</div><div class="gmain"><div class="och"><b>'+esc(g.title)+'</b></div><div class="meta">'+statusPill(g)+' '+(g.price?'From '+naira(g.price):'')+' · '+ratingHtml(r)+'</div>'+
     '<div class="acts"><button class="btn ghost small" type="button" data-a="gview" data-id="'+esc(g.id)+'">View</button><button class="btn ghost small" type="button" data-gedit="'+esc(g.id)+'">Edit</button>'+(g.status!=='removed'?'<button class="btn ghost small" type="button" data-a="gpause" data-id="'+esc(g.id)+'">'+(g.paused?'Resume':'Pause')+'</button>':'')+'<button class="btn danger small" type="button" data-a="gdel" data-id="'+esc(g.id)+'">Delete</button></div></div></div>';
  }).join('');
}
function editGig(id){
  var l=id?myGigs().find(function(x){return x.id===id}):null;
  S.gid=l?l.id:'';
  var imgs=[];
  if(l){loadGallery(l.id);var g=S.gal[l.id];imgs=g&&g.length?g.slice():((l.thumb||l.photo)?[l.photo||l.thumb]:[])}
  S.G={imgs:imgs,dirty:false,loading:!!l&&S.gal[l.id]===null};
  go('gig');
}
function pkgForm(d){
  var ps=d.packages||[],names=['Basic','Standard','Premium'];
  return '<div class="full"><b>Packages</b><div class="note">Customers pick a package. Fill Basic. Standard and Premium are optional.</div></div>'+names.map(function(n,i){
    var p=ps.find(function(x){return x.name===n})||(i===0&&!ps.length&&d.price?{price:d.price}:{});
    return '<div class="full pkf"><b>'+n+'</b><div class="row3"><label>Price (₦)<input id="pk'+i+'_p" inputmode="numeric" value="'+esc(p.price||'')+'"></label><label>Days<input id="pk'+i+'_d" inputmode="numeric" value="'+esc(p.days||'')+'"></label><label>Changes<input id="pk'+i+'_r" inputmode="numeric" value="'+esc(p.rev==null?1:p.rev)+'"></label></div><label>What is included<input id="pk'+i+'_t" maxlength="80" value="'+esc(p.desc||'')+'"></label></div>';
  }).join('');
}
function gigView(){
  var d=S.gid?(myGigs().find(function(x){return x.id===S.gid})||{}):{},st=d.status,c=commissionPct();
  var opts=CATS.map(function(x){return '<option'+(x===d.cat?' selected':'')+'>'+esc(x)+'</option>'}).join('');
  var home=S.gid?'':'';
  return backBtn()+'<div class="panel"><h2>'+(S.gid?'Edit gig':'Create a new gig')+'</h2>'+
   (st?'<p>Status: '+statusPill(d)+'</p>'+(st==='approved'?'<p class="note">After you save changes, we check the gig again before it shows.</p>':''):'<p class="note">It is free to list. We check every gig before it goes live.</p>')+
   '<div class="form"><label class="full">Gig title (example: I will repair your phone screen)<input id="g_title" maxlength="80" value="'+esc(d.title||'')+'"></label>'+
   '<label>Category<select id="g_cat" aria-label="Category">'+opts+'</select></label><label>State<select id="g_state" aria-label="State">'+stateOpts(S.gid?svcState(d):(S.prof&&S.prof.state)||'','Choose your state')+'</select></label>'+
   '<label class="full">City or area<input id="g_area" maxlength="40" value="'+esc(d.area||(S.gid?'':(S.prof&&S.prof.city)||''))+'"></label>'+
   '<label class="full">About this gig (what you do, what the customer gets, how you work)<textarea id="g_desc" rows="5" maxlength="800">'+esc(d.desc||'')+'</textarea></label>'+
   '<div class="full"><b>Photos</b><div class="note">Up to 3. The first photo is the cover. Use only photos you took or have the right to use. Do not copy pictures from the internet.</div><div class="gp" id="g_prev"></div><label class="full">Add photos<input id="g_file" type="file" accept="image/*" multiple></label></div>'+
   pkgForm(d)+
   '<div class="full agree"><label class="check" style="flex-direction:row;gap:8px;color:var(--ink);font-size:.9rem"><input id="g_agree" type="checkbox" style="width:auto"'+(d.agreed?' checked':'')+'> <span>I agree that Monetra takes <b>'+esc(c)+'%</b> of the value of jobs completed through Monetra orders, and I accept the <button class="linkbtn" type="button" data-legal="terms">Terms of service</button>. It is free to join.</span></label></div>'+
   '<div class="full err" id="err" role="alert">'+esc(S.err)+'</div><div class="full"><button class="btn" id="gigGo" type="button">'+(S.gid?'Save changes':'Send for approval')+'</button></div></div></div>';
}
function paintGigPhotos(){
  var el=document.getElementById('g_prev');if(!el||!S.G)return;
  if(S.G.loading&&S.gal[S.gid]!==null&&S.gid){S.G.loading=false;var g=S.gal[S.gid];if(g&&g.length&&!S.G.dirty)S.G.imgs=g.slice()}
  var im=S.G.imgs;
  el.innerHTML=S.G.loading?'<div class="note">Loading photos...</div>':(im.length?im.map(function(u,i){return '<div class="gpi"><img src="'+esc(u)+'" alt="Photo '+(i+1)+' of your gig">'+(i===0?'<span class="pill ok">Cover</span>':'<button type="button" class="btn ghost small" data-gx="cover" data-i="'+i+'">Make cover</button>')+'<button type="button" class="btn danger small" data-gx="del" data-i="'+i+'">Remove</button></div>'}).join(''):'<div class="photoprev"><span>No photos yet</span></div>');
}
async function addGigPhotos(files){
  if(!S.G)return;
  var room=3-S.G.imgs.length;if(room<=0){toast('You can add up to 3 photos.');return}
  var list=[].slice.call(files).slice(0,room);
  try{for(var i=0;i<list.length;i++){S.G.imgs.push(await resize(list[i],800,110000))}S.G.dirty=true;paintGigPhotos();toast('Photo ready')}
  catch(e){toast('Could not read that photo.')}
}
async function saveGig(btn){
  var g=function(i){return (document.getElementById(i).value||'').trim()},num=function(i){return parseInt((document.getElementById(i).value||'').replace(/\D/g,''),10)||0};
  var title=g('g_title');
  if(!title){setErr('Write the gig title.');return}
  if(!document.getElementById('g_state').value){setErr('Choose your state.');return}
  var packages=[];['Basic','Standard','Premium'].forEach(function(n,i){var pp=num('pk'+i+'_p');if(pp>0){var rv=document.getElementById('pk'+i+'_r').value.trim();packages.push({name:n,price:pp,days:Math.min(365,num('pk'+i+'_d')),rev:rv===''?1:Math.min(5,num('pk'+i+'_r')),desc:g('pk'+i+'_t').slice(0,80)})}});
  if(!packages.length){setErr('Add a price for at least one package.');return}
  if(!document.getElementById('g_agree').checked){setErr('Please tick the box to agree to the commission.');return}
  var old=S.gid?myGigs().find(function(x){return x.id===S.gid}):null;
  if(!old&&myGigs().length>=MAX_GIGS){setErr('You can have up to '+MAX_GIGS+' gigs.');return}
  var uid=S.user.uid,imgs=S.G?S.G.imgs.slice():[],dirty=!!(S.G&&S.G.dirty);
  btn.disabled=true;
  var data={ownerUid:uid,title:title,name:myName(),price:Math.min.apply(null,packages.map(function(x){return x.price})),packages:packages,cat:document.getElementById('g_cat').value,state:document.getElementById('g_state').value,area:g('g_area'),desc:g('g_desc'),agreed:true,commission:commissionPct()};
  try{
    var sid;
    if(dirty)data.thumb=imgs.length?await resize(imgs[0],360,45000):'';
    if(old){
      sid=old.id;if(old.status==='approved')data.status='pending';
      await updateDoc(doc(db,'services',sid),data);
    }else{
      data.thumb=data.thumb||'';data.featured=false;data.verified=false;data.paused=false;data.status='pending';data.createdAt=serverTimestamp();
      var ref=await addDoc(collection(db,'services'),data);sid=ref.id;
    }
    var warn='';
    if(dirty||!old){
      try{
        if(imgs.length){await setDoc(doc(db,'services',sid,'media','gallery'),{imgs:imgs});S.gal[sid]=imgs}
        else if(old){await deleteDoc(doc(db,'services',sid,'media','gallery'));S.gal[sid]=[]}
      }catch(x){warn=' Photos could not be saved. Edit the gig to add them again.'}
    }
    S.G=null;toast((old?'Saved.':'Sent. We will approve it soon.')+warn);
    var top=S.hist[S.hist.length-1];
    if(top&&top.view==='mygigs')goBack('mygigs');else go('mygigs',{replace:true});
  }catch(x){setErr('Could not save. Check your connection and try again.');btn.disabled=false}
}
function pauseGig(id){
  var g=myGigs().find(function(x){return x.id===id});if(!g)return;
  updateDoc(doc(db,'services',id),{paused:!g.paused}).then(function(){toast(g.paused?'Gig is live again.':'Gig paused.')}).catch(function(){toast('Could not update the gig.')});
}
function deleteGig(id){
  var g=myGigs().find(function(x){return x.id===id});if(!g)return;
  confirmSheet('Delete this gig?','"'+g.title+'" will be removed for good. Orders you already have stay in your Orders list.','Delete gig',async function(){
    try{try{await deleteDoc(doc(db,'services',id,'media','gallery'))}catch(x){}await deleteDoc(doc(db,'services',id));toast('Gig deleted.')}
    catch(x){toast('Could not delete the gig.')}
  });
}

/* ---------- orders list ---------- */
function ordPill(o,me){var cls=o.status==='completed'?'ok':(o.status==='cancelled'||o.status==='declined')?'bad':'';return '<span class="pill '+cls+'">'+esc(ostat(o,me))+'</span>'}
function orderCard(o,sell){
  var me=S.user.uid,other=sell?o.buyerName:o.providerName,due=dueInfo(o);
  return '<div class="oc click" data-oview="'+esc(o.id)+'" role="button" tabindex="0"><div class="och"><b>'+esc(o.serviceTitle)+'</b>'+ordPill(o,me)+'</div><div class="meta">'+esc(o.pkgName)+' · '+naira(o.price)+(o.days?' · '+o.days+(o.days==1?' day':' days'):'')+'</div><div class="meta">'+(sell?'Customer: ':'Seller: ')+esc(other||'')+' · '+ago(o.createdAt)+'</div>'+
   (needsMe(o)?'<div class="turn">Your turn '+svg(IC.chev,14)+'</div>':(due?'<div class="meta">'+svg(IC.clock,13)+' '+esc(due)+'</div>':''))+'</div>';
}
function ordersView(){
  var me=S.user.uid,all=allOrders(),buy=all.filter(function(o){return o.buyerUid===me}),sell=all.filter(function(o){return o.providerUid===me});
  var sl=S.otab==='sell',base=sl?sell:buy,act=S.ofilt==='active';
  var nAct=base.filter(isActive).length,nPast=base.length-nAct;
  var list=base.filter(function(o){return act?isActive(o):!isActive(o)}),stats='';
  if(sl){
    var done=sell.filter(function(o){return o.status==='completed'}),tot=done.reduce(function(a,o){return a+(Number(o.price)||0)},0),fee=done.filter(function(o){return !o.paid}).reduce(function(a,o){return a+Math.round((Number(o.price)||0)*(Number(o.commissionPct)||0)/100)},0);
    stats='<div class="stats"><div><b>'+done.length+'</b><small>Jobs done</small></div><div><b>'+naira(tot)+'</b><small>Earned</small></div><div><b>'+naira(fee)+'</b><small>Share to pay</small></div></div><div class="note">Share to pay is the percentage you agreed to on jobs paid in cash. Jobs paid in the app are split automatically.</div>';
  }
  var empty=sl?(myGigs().length?'No orders here yet. Share your gigs to get customers.':'Create a gig to receive orders. It is free to list.'):'No orders here yet. Open a gig and tap Order now.';
  return '<h2 class="ptitle">Orders</h2>'+(S.payMode==='test'?'<div class="note" style="color:var(--danger)">Payments are in TEST mode. No real money moves.</div>':'')+
   '<div class="tabs"><button class="chip" data-otab="buy" aria-pressed="'+!sl+'" type="button">Buying ('+buy.length+')</button><button class="chip" data-otab="sell" aria-pressed="'+sl+'" type="button">Selling ('+sell.length+')</button></div>'+stats+
   '<div class="tabs"><button class="chip" data-ofilt="active" aria-pressed="'+act+'" type="button">Active ('+nAct+')</button><button class="chip" data-ofilt="past" aria-pressed="'+!act+'" type="button">Past ('+nPast+')</button></div>'+
   (list.map(function(o){return orderCard(o,sl)}).join('')||(sl?(myGigs().length?emptyBox('📣','No orders yet','Share your gigs to get customers.',''):emptyBox('🛍️','No orders yet','Create a gig to receive orders. It is free to list.','Create a gig','mygigs')):emptyBox('📦','No orders yet','Open a gig and tap Order now.','Browse services','home')));
}

/* ---------- order page ---------- */
function stepper(o){
  if(o.status==='cancelled'||o.status==='declined')return '<div class="banner bad">'+OST[o.status]+'</div>';
  var idx={requested:0,offered:0,accepted:1,revision:1,delivered:2,completed:4}[o.status];
  var labels=['Ordered','In progress','Delivered','Completed'];
  return '<ol class="steps">'+labels.map(function(l,i){return '<li class="'+(i<idx?'done':i===idx?'now':'')+'"><i>'+(i<idx?'✓':i+1)+'</i><span>'+l+'</span></li>'}).join('')+'</ol>';
}
function orderActions(o,me){
  var seller=o.providerUid===me,buyer=o.buyerUid===me,b=function(a,l,cls){return '<button class="btn '+(cls||'')+'" type="button" data-a="'+a+'" data-id="'+esc(o.id)+'">'+l+'</button>'},h='',s=o.status;
  if(seller){
    if(s==='requested')h=b('o_accept','Accept order')+b('o_decline','Decline','danger');
    else if(s==='accepted'||s==='revision')h=b('o_deliver','Deliver the work');
    else if(s==='offered')h=b('o_withdraw','Withdraw offer','ghost');
  }else if(buyer){
    if(s==='requested'||s==='accepted')h=b('o_cancel','Cancel order','ghost');
    else if(s==='offered')h=b('o_accept','Accept offer')+b('o_decline','Decline','danger');
    else if(s==='delivered'){
      var pp=profOf(o.providerUid),left=Math.max(0,(o.revLimit==null?2:o.revLimit)-(o.revisions||0));
      h=(payOn()&&pp&&pp.payoutReady?b('o_pay','Pay '+naira(o.price)+' in app'):'')+b('o_complete','I paid cash, complete order',payOn()&&pp&&pp.payoutReady?'ghost':'')+(left>0?b('o_revise','Ask for changes ('+left+' left)','ghost'):'<div class="note">No change requests left. Chat with the seller or report a problem.</div>');
    }else if(s==='completed'){
      var ex=S.reviews.find(function(r){return r.id===o.id&&r.serviceId===o.serviceId});
      h=b('o_review',ex?'Edit my review':'Rate this seller',ex?'ghost':'');
    }
  }
  return h;
}
function orderView(){
  var o=findOrder(S.oid);
  if(!o)return backBtn('Orders')+'<div class="empty">Loading this order...</div>';
  var me=S.user.uid,seller=o.providerUid===me,buyer=o.buyerUid===me,other=seller?o.buyerName:o.providerName;
  if(buyer)getProfile(o.providerUid);
  var due=dueInfo(o),pct=Number(o.commissionPct)||0,fee=Math.round((Number(o.price)||0)*pct/100);
  var rev=S.reviews.find(function(r){return r.id===o.id&&r.serviceId===o.serviceId});
  var sv=findSvc(o.serviceId);
  var act=orderActions(o,me);
  return backBtn('Orders')+'<div class="och" style="margin-top:6px"><h1 class="dtitle" style="margin:0">'+esc(o.serviceTitle)+'</h1></div><div style="margin:6px 0 4px">'+ordPill(o,me)+(o.custom?' <span class="pill">Custom offer</span>':'')+'</div>'+
   stepper(o)+
   (needsMe(o)?'<div class="banner">It is your turn. '+(seller?(o.status==='requested'?'Accept or decline this order.':'The customer asked for changes. Fix them and deliver again.'):(o.status==='offered'?'The seller sent you an offer.':'The work is delivered. Check it, then pay or ask for changes.'))+'</div>':'')+
   '<div class="panel" style="margin-top:12px"><div class="kv"><span>Package</span><b>'+esc(o.pkgName)+'</b></div><div class="kv"><span>Price</span><b>'+naira(o.price)+'</b></div>'+(o.days?'<div class="kv"><span>Delivery time</span><b>'+o.days+(o.days==1?' day':' days')+'</b></div>':'')+(due?'<div class="kv"><span>Deadline</span><b>'+esc(due)+(o.dueAt?' · '+esc(dateStr(o.dueAt)):'')+'</b></div>':'')+
   '<div class="kv"><span>Changes used</span><b>'+(o.revisions||0)+' of '+(o.revLimit==null?2:o.revLimit)+'</b></div><div class="kv"><span>Ordered</span><b>'+esc(dateStr(o.createdAt))+'</b></div><div class="kv"><span>'+(seller?'Customer':'Seller')+'</span><b>'+(seller?esc(other||''):'<button class="linkbtn" type="button" data-seller="'+esc(o.providerUid)+'">'+esc(other||'')+'</button>')+'</b></div><div class="kv"><span>Order number</span><b>#'+esc(o.id.slice(-6).toUpperCase())+'</b></div></div>'+
   (o.note?'<div class="panel"><h2>'+(o.custom?'Offer details':'What the customer needs')+'</h2><p class="ddesc" style="margin:0">'+esc(o.note)+'</p></div>':'')+
   (o.deliveryNote||o.deliveredAt?'<div class="panel"><h2>Delivery</h2><div class="cnt">'+esc(dateStr(o.deliveredAt))+'</div><p class="ddesc" style="margin:4px 0 0">'+esc(o.deliveryNote||'Work delivered.')+'</p></div>':'')+
   (o.revisionNote?'<div class="panel"><h2>Changes asked for</h2><p class="ddesc" style="margin:0">'+esc(o.revisionNote)+'</p></div>':'')+
   (o.status==='completed'?'<div class="panel"><h2>Payment</h2><p class="ddesc" style="margin:0">'+(o.paid?'Paid in the app.'+(seller?' Monetra’s '+pct+'% share ('+naira(fee)+') was split automatically.':''):'Paid in cash.'+(seller?' You owe Monetra '+pct+'% of the price: '+naira(fee)+'. Pay it to the admin.':''))+'</p></div>':'')+
   (rev?'<div class="panel"><h2>Review</h2><div><span class="stars">'+starStr(rev.rating)+'</span></div>'+(rev.text?'<p class="ddesc" style="margin:4px 0 0">'+esc(rev.text)+'</p>':'')+(rev.reply?'<div class="reply"><b>Seller reply</b><div>'+esc(rev.reply)+'</div></div>':'')+(seller&&!rev.reply?'<div class="actions"><button class="btn ghost small" type="button" data-a="reply" data-sid="'+esc(rev.serviceId)+'" data-rid="'+esc(rev.id)+'">Reply</button></div>':'')+'</div>':'')+
   (act?'<div class="actions col">'+act+'</div>':'')+
   '<div class="actions"><button class="btn ghost" type="button" data-a="o_chat" data-id="'+esc(o.id)+'">'+svg(IC.chat,16)+'Chat</button>'+(sv&&sv.status==='approved'?'<button class="btn ghost" type="button" data-svc="'+esc(sv.id)+'">View gig</button>':'')+'<button class="btn ghost" type="button" data-a="o_report" data-id="'+esc(o.id)+'">'+svg(IC.flag,16)+'Report a problem</button></div>';
}
async function setOrder(o,patch,okMsg){
  patch.updatedAt=serverTimestamp();
  try{await updateDoc(doc(db,'orders',o.id),patch);if(okMsg)toast(okMsg);return true}
  catch(e){toast('Could not update. Check your connection and try again.');return false}
}
function noteSheet(title,help,ph,label,req,fn){
  sheet('<div class="sh-t">'+esc(title)+'</div><p class="note" style="margin:0 8px 6px">'+esc(help)+'</p><textarea id="ns_in" rows="4" maxlength="500" placeholder="'+esc(ph)+'"></textarea><div class="err" id="serr" role="alert"></div><button class="btn" type="button" id="nsGo">'+esc(label)+'</button>',async function(e){
    if(!e.target.closest('#nsGo'))return;
    var v=(document.getElementById('ns_in').value||'').trim();
    if(req&&!v){document.getElementById('serr').textContent='Please write a short message.';return}
    e.target.closest('#nsGo').disabled=true;
    var ok=await fn(v);if(ok)closeSheet();else{var b=document.getElementById('nsGo');if(b)b.disabled=false}
  });
}
function openReview(o){
  var ex=S.reviews.find(function(r){return r.id===o.id&&r.serviceId===o.serviceId}),rate=ex?Number(ex.rating):0;
  sheet('<div class="sh-t">'+(ex?'Your review':'Rate your experience')+'</div><div class="note" style="margin:0 8px">'+esc(o.serviceTitle)+'</div><div class="starpick" id="starpick" style="padding:0 6px">'+[1,2,3,4,5].map(function(i){return '<button type="button" class="st'+(i<=rate?' on':'')+'" data-rate="'+i+'" aria-label="'+i+' stars">★</button>'}).join('')+'</div><textarea id="rv_text" rows="3" maxlength="300" placeholder="Tell others about your experience">'+esc(ex?ex.text:'')+'</textarea><div class="err" id="serr" role="alert"></div><button class="btn" type="button" id="rvGo">'+(ex?'Update review':'Post review')+'</button>',async function(e,ov){
    var st=e.target.closest('[data-rate]');
    if(st){rate=Number(st.dataset.rate);ov.querySelectorAll('.st').forEach(function(b,i){b.classList.toggle('on',i<rate)});return}
    if(!e.target.closest('#rvGo'))return;
    var er=document.getElementById('serr');
    if(!rate){er.textContent='Tap the stars to rate.';return}
    var text=(document.getElementById('rv_text').value||'').trim().slice(0,300);
    try{
      if(ex)await updateDoc(doc(db,'services',o.serviceId,'reviews',o.id),{rating:rate,text:text,at:serverTimestamp()});
      else await setDoc(doc(db,'services',o.serviceId,'reviews',o.id),{serviceId:o.serviceId,sellerUid:o.providerUid,orderId:o.id,reviewerUid:S.user.uid,name:myName(),rating:rate,text:text,at:serverTimestamp()});
      closeSheet();toast('Thanks for your review! ⭐');confetti(30);
    }catch(x){er.textContent='Could not post the review. Try again.'}
  });
}
function openChatForOrder(o){
  var id=o.providerUid+'_'+o.buyerUid;
  S.chatMeta={id:id,providerUid:o.providerUid,buyerUid:o.buyerUid,participants:[o.providerUid,o.buyerUid],providerName:o.providerName,buyerName:o.buyerName,serviceTitle:o.serviceTitle};
  showChat(id);
}
function orderAct(a,oid){
  var o=findOrder(oid);if(!o)return;
  if(a==='o_accept'){var p={status:'accepted',acceptedAt:serverTimestamp()};if(o.days>0)p.dueAt=Timestamp.fromMillis(Date.now()+o.days*864e5);setOrder(o,p,'Order accepted.');return}
  if(a==='o_decline'){confirmSheet('Decline this?','The order will be closed.','Decline',function(){setOrder(o,{status:'declined'})});return}
  if(a==='o_cancel'){confirmSheet('Cancel this order?','The seller will be told. You can order again later.','Cancel order',function(){setOrder(o,{status:'cancelled'})});return}
  if(a==='o_withdraw'){confirmSheet('Withdraw this offer?','The customer will not be able to accept it.','Withdraw',function(){setOrder(o,{status:'cancelled'})});return}
  if(a==='o_deliver'){noteSheet('Deliver the work','Tell the customer what you did. They will check it, then pay.','Message to the customer (optional)','Mark as delivered',false,function(v){return setOrder(o,{status:'delivered',deliveredAt:serverTimestamp(),deliveryNote:v.slice(0,500)},'Delivered. The customer was told.')});return}
  if(a==='o_revise'){noteSheet('Ask for changes','Say clearly what should be changed. You have '+Math.max(0,(o.revLimit==null?2:o.revLimit)-(o.revisions||0))+' change request(s) left.','What should the seller fix?','Send request',true,function(v){return setOrder(o,{status:'revision',revisionNote:v.slice(0,500),revisions:(o.revisions||0)+1},'Request sent.')});return}
  if(a==='o_complete'){confirmSheet('Complete this order?','Only continue if you paid the seller in cash and you are happy with the work.','Yes, I paid cash',async function(){var ok=await setOrder(o,{status:'completed',completedAt:serverTimestamp()},'Order completed. 🎉');if(ok){confetti(40);openReview(o)}},false);return}
  if(a==='o_pay'){payOrder(oid);return}
  if(a==='o_review'){openReview(o);return}
  if(a==='o_chat'){openChatForOrder(o);return}
  if(a==='o_report'){openReport(o.serviceId,o.serviceTitle,'Problem with an order');return}
}

/* ---------- chats ---------- */
function seenKey(id){return 'seen_'+(S.user?S.user.uid:'x')+'_'+id}
function getSeen(id){try{return Number(localStorage.getItem(seenKey(id)))||0}catch(e){return 0}}
function markSeen(id){try{localStorage.setItem(seenKey(id),String(Date.now()))}catch(e){}}
function isUnread(c){return !!S.user&&!!c.lastFrom&&c.lastFrom!==S.user.uid&&ms(c.updatedAt)>getSeen(c.id)}
function unreadCount(){return S.chats.filter(isUnread).length}
function otherName(c){return S.user&&S.user.uid===c.providerUid?(c.buyerName||'Customer'):(c.providerName||'Seller')}
function dayKey(d){return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()}
function chatDay(t){var d=new Date(ms(t));if(dayKey(d)===dayKey(new Date()))return 'Today';if(dayKey(d)===dayKey(new Date(Date.now()-864e5)))return 'Yesterday';return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}
function chatWhen(t){var d=chatDay(t);return d==='Today'?timeStr(t):(d==='Yesterday'?d:new Date(ms(t)).toLocaleDateString('en-GB',{day:'numeric',month:'short'}))}
var EMOJIS=['😀','😂','😍','🥰','😎','🤝','🙏','👍','👏','🙌','🔥','💯','🎉','❤️','💚','😊','😅','😢','😡','🤔','✅','❌','📦','🛠️','📱','💰','⏰','🚚','✂️','🍲','📚','🏠'];
var QR_BUY=['Hello 👋','Is this still available?','What is your best price?','When can you start?','Can you send photos of your work?'];
var QR_SELL=['Hello 👋 How can I help you?','Yes, it is available ✅','Let me send you an offer 💰','Please send details and photos 📸','Thank you! 🙏'];
var msgsReady=false,prevN=0,prevChat='';
function inboxView(){
  if(!S.chats.length)return '<h2 class="ptitle">Chats</h2>'+emptyBox('💬','No chats yet','Open any service and tap Contact seller to say hello.','Browse services','home');
  var rows=S.chats.map(function(c){
    var un=isUnread(c),nm=otherName(c),mine=!!S.user&&c.lastFrom===S.user.uid;
    return '<button class="crow'+(un?' un':'')+'" type="button" data-open="'+esc(c.id)+'"><span class="avatar" style="'+avStyle(nm)+'">'+esc(initials(nm))+'</span><span class="cm"><span class="cr1"><b>'+esc(nm)+'</b>'+(c.updatedAt?'<time>'+esc(chatWhen(c.updatedAt))+'</time>':'')+'</span><span class="cr2">'+esc(c.serviceTitle||'')+'</span><span class="cr3">'+(c.lastText?(mine?'You: ':'')+esc(c.lastText):'<i>No messages yet</i>')+'</span></span>'+(un?'<span class="udot" role="img" aria-label="New message"></span>':'')+'</button>';
  }).join('');
  return '<h2 class="ptitle">Chats</h2><p class="note">Talk to sellers and customers here.</p><div class="clist">'+rows+'</div>';
}
function chatView(){
  var c=S.chatMeta||S.chats.find(function(x){return x.id===S.chatId})||{},me=S.user.uid,prov=c.providerUid===me,nm=otherName(c);
  var who='<span class="avatar" style="'+avStyle(nm)+'">'+esc(initials(nm))+'</span><span class="cht"><b>'+esc(nm)+'</b><small>'+esc(c.serviceTitle||'')+'</small></span>';
  var head='<div class="chath"><button class="ib" type="button" data-back="1" aria-label="Back to chats">'+svg(IC.back,22)+'</button>'+
   (prov?'<div class="chp">'+who+'</div>':'<button class="chp" type="button" data-seller="'+esc(c.providerUid||'')+'">'+who+'</button>')+
   (prov&&myLive().length?'<button class="btn small pop" type="button" data-a="offer">'+svg(IC.plus,14)+'Offer</button>':'')+'</div>';
  var qr=(prov?QR_SELL:QR_BUY).map(function(t){return '<button type="button" class="qc" data-qr="'+esc(t)+'">'+esc(t)+'</button>'}).join('');
  var emo=EMOJIS.map(function(e){return '<button type="button" data-emo="'+e+'" aria-label="Emoji">'+e+'</button>'}).join('');
  return '<div class="chatv">'+head+'<div id="offers"></div><div class="msgs" id="msgs" aria-live="polite"></div>'+
   '<div class="chatf"><div class="qr" id="qr">'+qr+'</div><div class="emo" id="emo" hidden>'+emo+'</div>'+
   '<div class="sendrow2"><button class="cbtn" type="button" id="emoBtn" aria-label="Emoji">😊</button><label class="cbtn" aria-label="Send a photo">'+svg(IC.img,22)+'<input id="m_file" type="file" accept="image/*" hidden></label>'+
   '<input id="m_in" maxlength="1000" placeholder="Type a message..." autocomplete="off" enterkeyhint="send"><button class="sendb" id="sendBtn" type="button" aria-label="Send">'+svg('<path d="M4 12l16-8-6 16-3-7z"/><path d="M11 13l9-9"/>',20)+'</button></div></div></div>';
}
function renderMsgs(){
  var el=document.getElementById('msgs');if(!el)return;
  var c=S.chatMeta||S.chats.find(function(x){return x.id===S.chatId})||{},nm=otherName(c),me=S.user&&S.user.uid,list=S.msgs;
  var n0=(prevChat===S.chatId&&!S._firstMsgs)?prevN:list.length;S._firstMsgs=false;
  var doc_=document.documentElement,near=(doc_.scrollHeight-window.scrollY-window.innerHeight)<180,lastMine=list.length&&list[list.length-1].from===me;
  var out='<div class="sysnote">🔒 Agree the price here, then use an order or a custom offer so everything is saved.</div>',lastDay='';
  if(!list.length)out+='<div class="chatempty"><div class="eb" aria-hidden="true">👋</div><b>Say hello!</b><p>Tell them what you need and when you need it. Tap a quick reply below to start.</p></div>';
  list.forEach(function(m,i){
    var day=chatDay(m.at);if(day!==lastDay){out+='<div class="dsep"><span>'+esc(day)+'</span></div>';lastDay=day}
    var mine=m.from===me,pv=list[i-1],nx=list[i+1];
    var sameP=!!pv&&pv.from===m.from&&chatDay(pv.at)===day&&ms(m.at)-ms(pv.at)<300000;
    var sameN=!!nx&&nx.from===m.from&&chatDay(nx.at)===day&&ms(nx.at)-ms(m.at)<300000;
    var cls='b '+(mine?'me':'them')+(sameP?' mid':' first')+(sameN?'':' last')+(i>=n0?' pop':'');
    var body=(m.img?'<img class="mi" src="'+esc(m.img)+'" alt="Photo sent in this chat. Tap to enlarge." data-zoom="1" tabindex="0" role="button">':'')+((m.img&&m.text==='📷 Photo')?'':'<span class="mt">'+esc(m.text)+'</span>');
    out+='<div class="mrow '+(mine?'me':'them')+'">'+(mine?'':'<span class="mav'+(sameN?' ghost':'')+'" style="'+avStyle(nm)+'" aria-hidden="true">'+esc(initials(nm))+'</span>')+'<div class="'+cls+'">'+body+'<span class="bt">'+esc(timeStr(m.at))+'</span></div></div>';
  });
  el.innerHTML=out;prevN=list.length;prevChat=S.chatId;
  if(near||lastMine||n0===list.length&&!window._chatScrolled){window._chatScrolled=true;requestAnimationFrame(function(){window.scrollTo(0,document.documentElement.scrollHeight)})}
}
function renderOffers(){
  var el=document.getElementById('offers');if(!el||!S.chatId)return;
  var c=S.chatMeta||S.chats.find(function(x){return x.id===S.chatId})||{};
  var list=allOrders().filter(function(o){return o.providerUid===c.providerUid&&o.buyerUid===c.buyerUid&&isActive(o)});
  el.innerHTML=list.map(function(o){return '<div class="oc click offr" data-oview="'+esc(o.id)+'" role="button" tabindex="0"><div class="och"><b>📦 '+(o.custom?'Custom offer':esc(o.pkgName))+' · '+naira(o.price)+'</b>'+ordPill(o,S.user.uid)+'</div><div class="meta">'+esc(o.serviceTitle)+(o.days?' · '+o.days+(o.days==1?' day':' days'):'')+'</div>'+(needsMe(o)?'<div class="turn">Your turn '+svg(IC.chev,14)+'</div>':'')+'</div>'}).join('');
}
function subMsgs(){
  if(unsubMsgs){unsubMsgs();unsubMsgs=null}
  var id=S.chatId;if(!id||!db)return;
  msgsReady=false;S._firstMsgs=true;window._chatScrolled=false;
  unsubMsgs=onSnapshot(query(collection(db,'chats',id,'messages'),orderBy('at','desc'),limit(150)),function(s){S.msgs=s.docs.map(function(d){return d.data({serverTimestamps:'estimate'})}).reverse();markSeen(id);renderMsgs()},function(){toast('Could not load messages.')});
}
function showChat(id){
  S.chatId=id;S.msgs=[];S.chatMeta=S.chats.find(function(x){return x.id===id})||S.chatMeta;
  prevChat='';prevN=0;markSeen(id);go('chat');
}
async function openChat(pid,title,pname){
  if(!S.user){S.tab='in';go('auth');return}
  if(pid===S.user.uid){toast('This is your own service.');return}
  var id=pid+'_'+S.user.uid;
  var meta={providerUid:pid,buyerUid:S.user.uid,participants:[pid,S.user.uid],providerName:pname||'Seller',buyerName:myName(),serviceTitle:title||''};
  try{await setDoc(doc(db,'chats',id),meta,{merge:true})}catch(e){toast('Could not open the chat. Try again.');return}
  S.chatMeta=Object.assign({id:id},meta);showChat(id);
}
async function sendMsg(img){
  var inp=document.getElementById('m_in');if(!S.user||!S.chatId)return;
  var txt=img?'📷 Photo':(inp?inp.value.trim().slice(0,1000):'');if(!txt)return;
  if(!img&&inp)inp.value='';
  var em=document.getElementById('emo');if(em)em.hidden=true;
  var sb=document.getElementById('sendBtn');if(sb){sb.classList.remove('fly');void sb.offsetWidth;sb.classList.add('fly')}
  try{
    var data={from:S.user.uid,text:txt,at:serverTimestamp()};if(img)data.img=img;
    await addDoc(collection(db,'chats',S.chatId,'messages'),data);
    await updateDoc(doc(db,'chats',S.chatId),{lastText:txt.slice(0,80),lastFrom:S.user.uid,updatedAt:serverTimestamp()});
  }catch(e){if(!img&&inp)inp.value=txt;toast('Message not sent. Check your connection.')}
}
function openZoom(src){sheet('<img class="zoomimg" src="'+esc(src)+'" alt="Enlarged photo from the chat"><button class="btn ghost" type="button" id="zClose">Close</button>',function(e){if(e.target.closest('#zClose'))closeSheet()})}

/* ---------- custom offer (seller to customer, from a chat) ---------- */
function openOffer(){
  var c=S.chatMeta||S.chats.find(function(x){return x.id===S.chatId})||{},gigs=myLive();
  if(!gigs.length||c.providerUid!==S.user.uid){toast('You need a live gig to send an offer.');return}
  var gi=0;
  sheet('<div class="sh-t">Custom offer for '+esc(c.buyerName||'the customer')+'</div><p class="note" style="margin:0 8px 6px">Set your own price and days. The customer can accept or decline. The customer pays only this price. Monetra’s '+commissionPct()+'% fee is owed by you when the job is completed.</p>'+
   (gigs.length>1?'<div class="note" style="margin:0 8px">Which gig is this for?</div><div class="chips" id="of_g" style="flex-wrap:wrap;padding:0 6px 6px">'+gigs.map(function(g,i){return '<button type="button" class="chip" data-og="'+i+'" aria-pressed="'+(i===0)+'">'+esc(g.title.slice(0,28))+'</button>'}).join('')+'</div>':'')+
   '<textarea id="of_desc" rows="3" maxlength="500" placeholder="What exactly will you do for this price?"></textarea><div class="row3" style="padding:0 2px"><label class="sl2">Price (₦)<input id="of_price" inputmode="numeric"></label><label class="sl2">Days<input id="of_days" inputmode="numeric"></label><label class="sl2">Changes<input id="of_rev" inputmode="numeric" value="1"></label></div><div class="err" id="serr" role="alert"></div><button class="btn" type="button" id="ofGo">Send offer</button>',async function(e,ov){
    var og=e.target.closest('[data-og]');
    if(og){gi=Number(og.dataset.og);ov.querySelectorAll('[data-og]').forEach(function(b){b.setAttribute('aria-pressed',String(b===og))});return}
    var b=e.target.closest('#ofGo');if(!b)return;
    var er=document.getElementById('serr'),n=function(i){return parseInt((document.getElementById(i).value||'').replace(/\D/g,''),10)||0};
    var price=n('of_price'),desc=(document.getElementById('of_desc').value||'').trim();
    if(!desc){er.textContent='Write what you will do.';return}
    if(price<100){er.textContent='Type a price of at least ₦100.';return}
    var g=gigs[gi];b.disabled=true;
    try{
      await addDoc(collection(db,'orders'),{serviceId:g.id,providerUid:S.user.uid,buyerUid:c.buyerUid,participants:[S.user.uid,c.buyerUid],providerName:g.name,buyerName:c.buyerName||'Customer',serviceTitle:g.title,pkgName:'Custom offer',price:price,days:Math.min(365,n('of_days')),revLimit:Math.min(5,n('of_rev')),revisions:0,note:desc.slice(0,500),status:'offered',custom:true,commissionPct:commissionPct(),createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
      closeSheet();toast('Offer sent. 💰');
    }catch(x){er.textContent='Could not send the offer. Check your connection and try again.';b.disabled=false}
  });
}

/* ---------- jobs board ---------- */
function reqCard(r){
  var mine=S.user&&S.user.uid===r.buyerUid;
  return '<div class="oc"><div class="och"><b>'+esc(r.title)+'</b>'+(r.budget?'<span class="price">'+naira(r.budget)+'</span>':'')+'</div><div class="meta">'+esc(r.cat||'')+' · '+esc((r.area?r.area+', ':'')+(r.state||'Nigeria'))+' · '+esc(r.buyerName||'Customer')+' · '+ago(r.createdAt)+'</div>'+(r.desc?'<p class="ddesc">'+esc(r.desc)+'</p>':'')+'<div class="acts">'+(mine?'<button class="btn ghost small" type="button" data-rq="close" data-rid="'+esc(r.id)+'">Close request</button>':'<button class="btn small" type="button" data-rq="offer" data-rid="'+esc(r.id)+'">I can do this</button>')+(isAdmin()&&!mine?'<button class="btn danger small" type="button" data-rq="del" data-rid="'+esc(r.id)+'">Remove</button>':'')+'</div></div>';
}
function requestsView(){
  var list=S.reqs.slice().sort(function(a,b){return ms(b.createdAt)-ms(a.createdAt)});
  return '<h2 class="ptitle">Jobs board</h2><p class="note">People across Nigeria post what they need. Sellers reply with an offer.</p><div class="actions"><button class="btn pop" type="button" data-go="newreq">Post a request</button></div>'+(list.map(reqCard).join('')||emptyBox('📣','No requests yet','Post what you need and sellers will reply with offers.',''));
}
function newReqView(){
  var opts=CATS.map(function(x){return '<option>'+esc(x)+'</option>'}).join('');
  return backBtn('Jobs')+'<div class="panel"><h2>Post a request</h2><p class="note">Say what you need. Sellers will chat with you and send offers.</p><div class="form"><label class="full">What do you need?<input id="r_title" maxlength="100" placeholder="Example: Need a tailor for 2 agbada"></label><label>Category<select id="r_cat" aria-label="Category">'+opts+'</select></label><label>Budget (₦)<input id="r_bud" inputmode="numeric"></label><label>State<select id="r_state" aria-label="State">'+stateOpts((S.prof&&S.prof.state)||'','Choose your state')+'</select></label><label>City or area<input id="r_area" maxlength="40" placeholder="Example: Ikeja" value="'+esc((S.prof&&S.prof.city)||'')+'"></label><label class="full">Details<textarea id="r_desc" rows="3" maxlength="300"></textarea></label><div class="full err" id="err" role="alert"></div><div class="full"><button class="btn" id="reqGo" type="button">Post request</button></div></div></div>';
}
async function offerRequest(r){
  if(!S.user){S.tab='in';go('auth');return}
  var gigs=myLive();if(!gigs.length){toast('Create a gig first. It is free.');go('mygigs');return}
  if(r.buyerUid===S.user.uid)return;
  var id=S.user.uid+'_'+r.buyerUid,meta={providerUid:S.user.uid,buyerUid:r.buyerUid,participants:[S.user.uid,r.buyerUid],providerName:gigs[0].name,buyerName:r.buyerName||'Customer',serviceTitle:'Request: '+r.title};
  try{await setDoc(doc(db,'chats',id),meta,{merge:true})}catch(e){toast('Could not open the chat. Try again.');return}
  S.chatMeta=Object.assign({id:id},meta);showChat(id);toast('Chat opened. Tap Send a custom offer to quote your price.');
}

/* ---------- terms ---------- */
/* ---------- admin ---------- */
function adminView(){
  var s=S.settings;
  return '<h2 class="ptitle">Admin</h2>'+
   '<div class="panel"><h2>Orders</h2><div class="note" id="adm_ord"></div></div>'+
   '<div class="panel"><h2>Reports</h2><div class="rows" id="adm_rep"></div></div>'+
   '<div class="panel"><h2>Gigs waiting for approval</h2><div class="rows" id="adm_p"></div></div>'+
   '<div class="panel"><h2>Live gigs</h2><div class="rows" id="adm_l"></div></div>'+
   '<div class="panel"><h2>Ads</h2><div class="note">Up to 3 live ads show on the home page. Show shops these numbers when you sell them a spot. Counts can be inflated by someone tapping repeatedly, so treat them as a guide.</div><div class="note" id="adm_tot"></div><div class="rows" id="adm_ads"></div>'+
   '<div class="form" style="margin-top:12px"><label class="full">Shop or business name<input id="ad_name" maxlength="40"></label><label class="full">Short message<input id="ad_text" maxlength="90"></label><label class="full">Their WhatsApp number<input id="ad_phone" inputmode="tel" placeholder="08012345678"></label><div class="full"><button class="btn" id="addAd" type="button">Add ad</button></div></div></div>'+
   '<div class="panel"><h2>Your settings</h2><div class="form"><label>Commission (%)<input id="s_comm" inputmode="numeric" value="'+esc(s.commission)+'"></label><label>Your WhatsApp<input id="s_wa" inputmode="tel" value="'+esc(s.whatsapp)+'"></label><div class="full"><button class="btn" id="saveSet" type="button">Save settings</button></div></div></div>';
}
function row(title,sub,acts){return '<div class="row"><div class="nm"><b>'+title+'</b><br><small>'+sub+'</small></div><div class="acts">'+acts+'</div></div>'}
function renderAdminLists(){
  var p=S.all.filter(function(x){return x.status==='pending'}),a=S.all.filter(function(x){return x.status==='approved'});
  var open=S.reports.filter(function(r){return r.status==='open'});
  var E=function(t){return '<div class="empty">'+t+'</div>'};
  var el=document.getElementById('adm_rep');if(el)el.innerHTML=open.map(function(r){return row(esc(r.serviceTitle||'Gig'),esc(r.reason)+(r.text?' · '+esc(r.text):''),'<button class="btn ghost small" type="button" data-rp="view" data-id="'+esc(r.serviceId)+'">View</button><button class="btn danger small" type="button" data-rp="remove" data-id="'+esc(r.serviceId)+'" data-rid="'+esc(r.id)+'">Remove gig</button><button class="btn ghost small" type="button" data-rp="close" data-rid="'+esc(r.id)+'">Dismiss</button>')}).join('')||E('No open reports.');
  el=document.getElementById('adm_p');if(el)el.innerHTML=p.map(function(x){return row(esc(x.title),esc(x.name)+' · '+esc(x.area)+', '+esc(svcState(x))+' · from '+naira(x.price||0),'<button class="btn ghost small" type="button" data-rp="view" data-id="'+esc(x.id)+'">View</button><button class="btn small" type="button" data-act="approve" data-id="'+esc(x.id)+'">Approve</button><button class="btn danger small" type="button" data-act="remove" data-id="'+esc(x.id)+'">Reject</button>')}).join('')||E('Nothing waiting.');
  el=document.getElementById('adm_l');if(el)el.innerHTML=a.map(function(x){return row(esc(x.title)+(x.verified?' '+TICK:''),esc(x.name)+' · '+esc(x.area)+', '+esc(svcState(x))+(x.paused?' · paused':''),'<button class="btn ghost small" type="button" data-rp="view" data-id="'+esc(x.id)+'">View</button><button class="btn ghost small" type="button" data-act="feat" data-id="'+esc(x.id)+'">'+(x.featured?'Unfeature':'Feature')+'</button><button class="btn ghost small" type="button" data-act="verify" data-id="'+esc(x.id)+'">'+(x.verified?'Unverify':'Verify')+'</button><button class="btn danger small" type="button" data-act="remove" data-id="'+esc(x.id)+'">Remove</button>')}).join('')||E('No live gigs yet.');
  var oa=S.ordA,od=oa.filter(function(o){return o.status==='completed'}),ov2=od.reduce(function(a,o){return a+(Number(o.price)||0)},0),of=od.filter(function(o){return !o.paid}).reduce(function(a,o){return a+Math.round((Number(o.price)||0)*(Number(o.commissionPct)||0)/100)},0),op=od.filter(function(o){return o.paid}).reduce(function(a,o){return a+Math.round((Number(o.price)||0)*(Number(o.commissionPct)||0)/100)},0);
  el=document.getElementById('adm_ord');if(el)el.innerHTML='Total orders: '+oa.length+' · Open: '+oa.filter(isActive).length+'<br>Completed: '+od.length+' · Value: '+naira(ov2)+'<br>Collected automatically (paid in app): '+naira(op)+'<br><b>Cash jobs, share owed to you: '+naira(of)+'</b>';
  var tv=0,tc=0;S.ads.forEach(function(x){tv+=x.views||0;tc+=x.clicks||0});
  el=document.getElementById('adm_tot');if(el)el.textContent='Total seen: '+tv+' · Total taps: '+tc;
  el=document.getElementById('adm_ads');if(el)el.innerHTML=S.ads.map(function(x){var v=x.views||0,c=x.clicks||0,r=v?Math.round(c*1000/v)/10:0;return row(esc(x.name)+' <span class="pill '+(x.active?'ok':'')+'">'+(x.active?'Live':'Paused')+'</span>',esc(x.text)+'<br>Seen '+v+' times · Tapped '+c+' times · '+r+'%','<button class="btn ghost small" type="button" data-aact="pause" data-aid="'+esc(x.id)+'">'+(x.active?'Pause':'Resume')+'</button><button class="btn danger small" type="button" data-aact="del" data-aid="'+esc(x.id)+'">'+(S.delAd===x.id?'Tap again to delete':'Delete')+'</button>')}).join('')||E('No ads yet. Add your first shop below.');
}
/* ---------- legal pages, business details, cookie notice ---------- */
var LEGAL_VER='2026-12',LEGAL_DATE='9 December 2026';
function biz(){
  var b=(CONFIG&&CONFIG.business)||{};
  return {name:b.name||'Monetra',operator:b.operator||'',address:b.address||'Jalingo, Taraba State, Nigeria',email:b.email||(CONFIG&&CONFIG.adminEmail)||'',cac:b.cac||''};
}
function feeLine(){return 'Free to join. Monetra takes '+commissionPct()+'% of a job only when the job is completed.'}
function bizHtml(){
  var b=biz(),w=wa(S.settings.whatsapp,'Hello, I need help with Monetra.');
  return '<dl class="biz"><div><dt>Business</dt><dd>'+esc(b.name)+'</dd></div>'+
   (b.operator?'<div><dt>Run by</dt><dd>'+esc(b.operator)+'</dd></div>':'')+
   '<div><dt>Address</dt><dd>'+esc(b.address)+'</dd></div>'+
   (b.email?'<div><dt>Email</dt><dd><a href="mailto:'+esc(b.email)+'">'+esc(b.email)+'</a></dd></div>':'')+
   (w?'<div><dt>WhatsApp</dt><dd><a href="'+esc(w)+'" target="_blank" rel="noopener">Chat with us</a></dd></div>':'')+
   (b.cac?'<div><dt>Registration no.</dt><dd>'+esc(b.cac)+'</dd></div>':'')+'</dl>';
}
var LEGAL_TITLES={privacy:'Privacy policy',terms:'Terms of service',refunds:'Refund policy',cookies:'Cookie policy'};
function legalBody(k){
  var b=biz(),c=commissionPct(),on=payOn(),upd='<p class="note">Last updated: '+LEGAL_DATE+'.</p>';
  if(k==='privacy')return upd+
   '<p>This policy explains what information Monetra collects, why, who can see it and what choices you have. We follow the Nigeria Data Protection Act 2023.</p>'+
   '<h3>Who we are</h3><p>Monetra is a free marketplace where people in Nigeria find sellers, chat with them and order services. Contact details are at the bottom of this page.</p>'+
   '<h3>What we collect and why</h3><ul>'+
   '<li><b>Your account:</b> your name, your email and your password. We need these to create and protect your account. Your password is handled by Google Firebase Authentication. We cannot see it.</li>'+
   '<li><b>Your profile (public):</b> your name, and if you choose to add them, a photo, a short bio, your state and your city. This helps customers trust sellers.</li>'+
   '<li><b>Your gigs (public once approved):</b> titles, descriptions, prices, packages, area and the photos you upload.</li>'+
   '<li><b>Chats and orders (private):</b> messages, photos you send, order details, prices and status. Only the people in the chat or order can see them. The Monetra owner can open them only to deal with a report, abuse or a legal request.</li>'+
   '<li><b>Reviews and job requests (public):</b> your rating, your comment and your name, or the job you post.</li>'+
   '<li><b>Saved services (private):</b> the list of services you tapped the heart on.</li>'+
   '<li><b>Reports (private):</b> what you tell us when you report a gig or a person.</li>'+
   '<li><b>Your agreement:</b> a record that you agreed to the Terms and confirmed you are 18 or older, with the date and version.</li>'+
   (on?'<li><b>Payments:</b> if you set up a payout account we keep the account name, the last 4 digits and a payment code. Card and bank details are typed on Paystack. We never see or store full card numbers.</li>':'<li><b>Payments:</b> in-app payment is switched off for now. If we switch it on, we will keep only your payout account name, the last 4 digits and a payment code. Card and bank details will be typed on Paystack’s page.</li>')+
   '</ul><p>We do <b>not</b> ask for your phone number, home address, ID number, GPS location or contacts. The app does not use your camera or microphone. When you add a photo, you choose the file yourself.</p>'+
   '<h3>Who sees your data</h3><p>Public: your profile, your live gigs, your reviews and your job requests. Private: chats, orders, saved services and reports. We do not sell your data and we do not share it with advertisers.</p>'+
   '<h3>Service providers we use</h3><ul>'+
   '<li><b>Google Firebase</b> keeps the login and the database.</li>'+
   '<li><b>GitHub</b> hosts the website and the app download.</li>'+
   (on?'<li><b>Cloudflare</b> runs our payment server and <b>Paystack</b> processes payments.</li>':'<li><b>Cloudflare</b> and <b>Paystack</b> will be used only if we switch on in-app payment.</li>')+
   '<li><b>WhatsApp</b> opens only if you tap a WhatsApp link.</li></ul>'+
   '<p>The app has no analytics, no advertising trackers and no social media pixels. It does not load fonts or scripts from other advertising or tracking sites.</p>'+
   '<h3>Data stored outside Nigeria</h3><p>Our providers use servers in other countries, so your data can be processed outside Nigeria. They are bound by their own security and privacy terms.</p>'+
   '<h3>How long we keep it</h3><p>We keep your account data while your account is open. When you delete your account we remove your login, profile, gigs, saved services, payout details, your reviews and your agreement record. Messages and orders you shared with another person may stay so that person keeps their own records and can settle disputes. Your name in your chats changes to “Deleted user”. You can email us to ask for more to be removed.</p>'+
   '<h3>Your rights</h3><p>You can ask to see your data, correct it, delete it, limit how we use it, object to its use, or take your consent back. You can edit your profile and delete your account yourself in the app (Account). For anything else, email us. We answer within 30 days. You can also complain to the Nigeria Data Protection Commission.</p>'+
   '<h3>Children</h3><p>Monetra is only for people aged 18 and over. If you think a child has an account, email us and we will delete it.</p>'+
   '<h3>Security</h3><p>Access to the database is controlled by security rules, and the app uses encrypted connections. No system is perfectly safe, so keep your password private and never share it.</p>'+
   '<h3>Emails</h3><p>We only send emails about your account, such as a password reset. We do not send marketing emails. If we ever do, we will ask you first and every message will have an unsubscribe link.</p>'+
   '<h3>Changes</h3><p>If we change this policy we will update the date above and tell you in the app when the change is important.</p>';
  if(k==='terms')return upd+
   '<p>By creating an account or using Monetra you agree to these terms. If you do not agree, please do not use Monetra.</p>'+
   '<h3>1. Who can use Monetra</h3><p>You must be 18 or older. Give true information, keep one account for yourself and keep your password private. You are responsible for what happens on your account.</p>'+
   '<h3>2. What Monetra is</h3><p>Monetra is a marketplace that helps buyers and sellers find each other, chat and record orders. Monetra does not do the work, is not the employer or agent of any seller and is not a party to the deal between buyer and seller. We check gigs before they go live, but that is not a promise about the seller or the work. Meet in a public place and check the work before you pay.</p>'+
   '<h3>3. Fees</h3><ul><li>Joining, browsing, chatting, posting gigs and ordering are free.</li><li>Buyers pay only the price shown on the package or offer. There is no extra buyer fee.</li><li>When a job is completed through a Monetra order, the seller owes Monetra '+c+'% of the order price. The order page shows it.</li>'+
   '<li>Optional extras, such as a Featured spot, a Verified tick or advertising, are priced and agreed with you before you pay. We never charge for them without your clear agreement.</li>'+
   (on?'<li>If you pay by card in the app, the payment company (Paystack) may charge its own processing fee. We show who pays it before you pay.</li>':'<li>In-app payment is switched off for now. Buyers and sellers settle payment directly (cash or bank transfer). If we switch it on, the payment company’s own processing fee will be shown before you pay.</li>')+'</ul>'+
   '<h3>4. Sellers</h3><p>Describe your service truthfully. Use only photos you took or have the right to use. Do not copy pictures from the internet. Do the work you promised, on time. A Verified tick means the Monetra team has reviewed the seller. It does not guarantee the quality of the work. Levels and badges come from completed orders and reviews.</p>'+
   '<h3>5. Buyers</h3><p>Describe what you need clearly. Pay only when you are happy with the work. Use “Ask for changes” if the work is not right. Do not press “complete” until you are satisfied.</p>'+
   '<h3>6. Reviews</h3><p>Only a buyer with a completed order can leave a review. Reviews must be honest and about the work. Sellers may not review themselves, pay for reviews or ask friends to write fake ones. We remove fake, abusive or paid reviews when we find them or when someone reports them.</p>'+
   '<h3>7. Not allowed</h3><p>Scams, fake services, illegal goods or services, adult content, harassment, hate, spam, pretending to be someone else, fake reviews, copying other people’s work or photos, or trying to break or misuse the app. We can remove content, pause a gig or close an account that breaks these rules.</p>'+
   '<h3>8. Your content</h3><p>You keep ownership of what you post. You allow Monetra to show it in the app so the service can work. Only post what you own or have permission to use. If someone copied your work, email us with the details and we will look into it.</p>'+
   '<h3>9. Our responsibility</h3><p>Monetra is provided “as is”. We try to keep it working but we cannot promise it will always be available or free of mistakes. We are not responsible for the quality, safety or legality of what sellers offer, or for what happens between users. Nothing here removes rights you have under Nigerian law that cannot be removed.</p>'+
   '<h3>10. Ending your use</h3><p>You can delete your account any time in Account. We can suspend or close accounts that break these terms. You can ask us to review the decision by email.</p>'+
   '<h3>11. Disputes and law</h3><p>Please contact us first and we will try to help. These terms follow the laws of Nigeria. Any dispute goes to the courts of Taraba State, unless the law says otherwise.</p>'+
   '<h3>12. Changes</h3><p>We may update these terms. We will change the date above and tell you in the app when the change is important. If you keep using Monetra after that, you accept the new terms.</p>';
  if(k==='refunds')return upd+
   '<p>This explains what happens if an order goes wrong. Please read it before you pay.</p>'+
   '<h3>Who holds the money</h3><p>'+(on?'When you pay by card in the app, Paystack sends the money straight to the seller’s bank account. Monetra does not hold it, so Monetra cannot reverse it by itself.':'In-app payment is switched off for now. You pay the seller directly (cash or bank transfer). Monetra never holds buyer money, so Monetra cannot give refunds itself.')+'</p>'+
   '<h3>Before the seller accepts</h3><p>You can cancel your order for free. If the seller declines or does not reply, you owe nothing.</p>'+
   '<h3>After the seller accepts</h3><ul><li>Use <b>Ask for changes</b> if the work is not as agreed. Each package says how many changes you get.</li><li>Do not press <b>complete</b> until you are happy. Completing means you accept the work.</li><li>If you and the seller agree on a refund, the seller pays you back directly.</li></ul>'+
   '<h3>If the seller does not deliver or the work is not as described</h3><p>Tap <b>Report</b> on the gig or order, or email us with the order details. We read every report. We can warn the seller, pause the gig or close the account. Because we do not hold the money, we cannot force a refund, but we will try to help both sides reach a fair result.</p>'+
   (on?'<h3>Payment problems</h3><p>If a payment failed but money left your account, or you were charged twice, Paystack normally reverses it automatically. If it does not, email us the Paystack reference and we will help you trace it.</p>':'')+
   '<h3>Monetra’s fee</h3><p>If an order is cancelled, declined or refunded in full, no Monetra fee is owed on it.</p>'+
   '<h3>Paid extras from Monetra</h3><p>If you pay Monetra for a Featured spot, a Verified tick or an advert and we do not give it to you, we will refund you.</p>'+
   '<h3>How to ask</h3><p>Email or WhatsApp us (details below) with your order and what went wrong.</p>';
  if(k==='cookies')return upd+
   '<p>Cookies and similar storage are small pieces of data kept on your phone or browser.</p>'+
   '<h3>What Monetra stores on your device</h3><ul>'+
   '<li><b>Login:</b> Firebase keeps you signed in. Without it you would have to sign in every time.</li>'+
   '<li><b>Your settings:</b> that you have seen the welcome screens, which chats you have read and that you closed the cookie notice.</li>'+
   '<li><b>Saved copy of the website:</b> the website saves its own files so it opens faster and works with poor data.</li></ul>'+
   '<p>All of this is needed for the app to work. It is called essential storage.</p>'+
   '<h3>What we do not use</h3><p>No advertising cookies, no tracking cookies, no analytics and no social media pixels.</p>'+
   '<h3>If this changes</h3><p>If we ever add advertising or analytics, we will ask for your permission first and give you a clear choice to say no.</p>'+
   '<h3>Your choices</h3><p>You can clear stored data in your browser settings, or in your phone’s app settings. You will then be signed out.</p>';
  return '';
}
function legalNav(cur){
  return '<div class="lnav"><b>More</b>'+['privacy','terms','refunds','cookies'].filter(function(x){return x!==cur}).map(function(x){return '<button class="linkbtn" type="button" data-go="'+x+'">'+LEGAL_TITLES[x]+'</button>'}).join('')+'<button class="linkbtn" type="button" data-go="about">About and contact</button></div>';
}
function legalPage(k){return backBtn()+'<div class="panel legal"><h2>'+LEGAL_TITLES[k]+'</h2>'+legalBody(k)+'<h3>Contact</h3>'+bizHtml()+legalNav(k)+'</div>'}
function privacyView(){return legalPage('privacy')}
function termsView(){return legalPage('terms')}
function refundsView(){return legalPage('refunds')}
function cookiesView(){return legalPage('cookies')}
function aboutView(){
  return backBtn()+'<div class="panel legal"><h2>About Monetra</h2><p>Monetra is a free marketplace for services in Nigeria. People find tailors, repairers, tutors, riders and more, chat with them and order. '+esc(feeLine())+'</p><h3>Business details and contact</h3>'+bizHtml()+
   '<h3>Policies</h3><div class="lnav">'+['privacy','terms','refunds','cookies'].map(function(x){return '<button class="linkbtn" type="button" data-go="'+x+'">'+LEGAL_TITLES[x]+'</button>'}).join('')+'</div></div>';
}
function legalLinks(){
  return '<nav class="flinks" aria-label="Policies"><button class="linkbtn" type="button" data-go="privacy">Privacy</button><button class="linkbtn" type="button" data-go="terms">Terms</button><button class="linkbtn" type="button" data-go="refunds">Refunds</button><button class="linkbtn" type="button" data-go="cookies">Cookies</button><button class="linkbtn" type="button" data-go="about">Contact</button></nav>';
}
function openLegal(k){
  if(!LEGAL_TITLES[k])return;
  sheet('<div class="sh-t">'+LEGAL_TITLES[k]+'</div><div class="legal legalsheet">'+legalBody(k)+'</div><button class="btn" type="button" id="lgClose">Close</button>',function(e){if(e.target.closest('#lgClose'))closeSheet()});
}
/* cookie notice (website only; the app stores nothing in cookies) */
function cookieNotice(){
  if(NATIVE)return;
  var ok=false;try{ok=localStorage.getItem('cc')==='1'}catch(e){}
  if(ok||document.getElementById('ccb'))return;
  var el=document.createElement('div');el.id='ccb';el.className='ccb';el.setAttribute('role','region');el.setAttribute('aria-label','Cookie notice');
  el.innerHTML='<p>Monetra uses only essential storage to keep you signed in and remember your settings. No advertising or tracking cookies.</p><div class="ccr"><button class="btn small ghost" type="button" data-legal="cookies">Cookie policy</button><button class="btn small" type="button" id="ccOk">OK</button></div>';
  el.addEventListener('click',function(e){
    var l=e.target.closest('[data-legal]');if(l){openLegal(l.dataset.legal);return}
    if(e.target.closest('#ccOk')){try{localStorage.setItem('cc','1')}catch(x){}el.remove();document.body.classList.remove('hasccb')}
  });
  document.body.appendChild(el);document.body.classList.add('hasccb');
}

/* ---------- custom picker (replaces the plain white native dropdown) ---------- */
function openSheet(sel){
  var lb=sel.closest('label'),title=sel.getAttribute('aria-label')||(lb&&lb.firstChild&&lb.firstChild.textContent.trim())||'Choose';
  var opts=[].slice.call(sel.options);
  sheet('<div class="sh-t">'+esc(title)+'</div><div role="listbox" aria-label="'+esc(title)+'">'+opts.map(function(o,i){return '<button type="button" class="sh-o'+(o.selected?' on':'')+'" role="option" aria-selected="'+o.selected+'" data-i="'+i+'"><span>'+esc(o.text)+'</span>'+(o.selected?svg('<path d="M5 12l5 5 9-10"/>',20):'')+'</button>'}).join('')+'</div>',function(e){
    var b=e.target.closest('.sh-o');if(!b)return;
    sel.selectedIndex=Number(b.dataset.i);sel.dispatchEvent(new Event('change',{bubbles:true}));closeSheet();
  });
}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeSheet()});
app.addEventListener('mousedown',function(e){if(e.target.tagName==='SELECT')e.preventDefault()});
app.addEventListener('click',function(e){if(e.target.tagName==='SELECT'){e.preventDefault();openSheet(e.target)}});
app.addEventListener('pointerdown',function(e){if(e.target.closest&&e.target.closest('#sendBtn,#emoBtn,[data-emo],[data-qr]'))e.preventDefault()});
var TYPE_SEL='input:not([type=file]):not([type=checkbox]):not([type=radio]),textarea';
app.addEventListener('focusin',function(e){if(e.target.matches&&e.target.matches(TYPE_SEL))document.body.classList.add('typing')});
app.addEventListener('focusout',function(){setTimeout(function(){var a=document.activeElement;if(!a||!a.matches||!a.matches(TYPE_SEL))document.body.classList.remove('typing')},80)});

/* ---------- events ---------- */
app.addEventListener('keydown',function(e){
  if(e.target.tagName==='SELECT'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openSheet(e.target);return}
  if(e.target.id==='m_in'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMsg()}
  if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[data-svc],[data-oview],[data-zoom]')&&e.target.tagName!=='BUTTON'){e.preventDefault();e.target.click()}
});
app.addEventListener('input',function(e){if(e.target.id==='q'){S.q=e.target.value;renderGrid()}});
app.addEventListener('change',function(e){
  var id=e.target.id;
  if(id==='p_show'){['p_old','p_new','p_new2'].forEach(function(i){var f=document.getElementById(i);if(f)f.type=e.target.checked?'text':'password'})}
  if(id==='f_state'){S.state=e.target.value;renderGrid()}
  if(id==='f_sort'){S.sort=e.target.value;renderGrid()}
  if(id==='g_file'){addGigPhotos(e.target.files);e.target.value=''}
  if(id==='m_file'){var mf=e.target.files&&e.target.files[0];e.target.value='';if(!mf)return;toast('Sending photo...');resize(mf,640,45000).then(function(d){sendMsg(d)}).catch(function(){toast('Could not read that photo.')});return}
  if(id==='pe_photo'){var f=e.target.files&&e.target.files[0];if(!f)return;resize(f,200,25000).then(function(d){S.ph=d;var p=document.getElementById('pe_prev');if(p)p.innerHTML='<img src="'+d+'" alt="Your photo">';toast('Photo ready')}).catch(function(){toast('Could not read that photo.')})}
});
function startGig(){
  if(!S.user){S.tab='up';go('auth');return}
  if(myGigs().length>=MAX_GIGS){toast('You can have up to '+MAX_GIGS+' gigs.');return}
  editGig('');
}
app.addEventListener('click',async function(e){
  var t=e.target.closest('button,a');
  if(!t){var zi=e.target.closest('[data-zoom]');if(zi){openZoom(zi.currentSrc||zi.src);return}var c=e.target.closest('[data-svc],[data-oview]');if(c){if(c.dataset.oview){S.oid=c.dataset.oview;go('order')}else openService(c.dataset.svc)}return}
  var d=t.dataset,id=t.id;
  if(d.legal){openLegal(d.legal);return}
  if(d.fav){toggleFav(d.fav);return}
  if(d.qr){var qi=document.getElementById('m_in');if(qi){qi.value=d.qr;sendMsg()}return}
  if(d.emo){var ei=document.getElementById('m_in');if(ei&&ei.value.length<990){ei.value+=d.emo;ei.focus()}return}
  if(id==='emoBtn'){var et=document.getElementById('emo');if(et)et.hidden=!et.hidden;return}
  if(d.seller){openSeller(d.seller);return}
  if(d.svc){openService(d.svc);return}
  if(d.a){
    var a=d.a;
    if(a==='reply'){openReply(d.sid,d.rid);return}
    if(a.indexOf('o_')===0){orderAct(a,d.id);return}
    if(a==='offer'){openOffer();return}
    if(a==='gview'){openService(d.id);return}
    if(a==='gpause'){pauseGig(d.id);return}
    if(a==='gdel'){deleteGig(d.id);return}
    return}
  if(d.gedit){editGig(d.gedit);return}
  if(d.gx&&S.G){
    var i=Number(d.i);
    if(d.gx==='del'){S.G.imgs.splice(i,1)}
    if(d.gx==='cover'&&i>0){var m=S.G.imgs.splice(i,1)[0];S.G.imgs.unshift(m)}
    S.G.dirty=true;paintGigPhotos();return}
  if(d.authtab){S.tab=d.authtab;go('auth');return}
  if(d.pk!==undefined){S.pk=Number(d.pk);renderPkg();return}
  if(d.otab){S.otab=d.otab;render();return}
  if(d.ofilt){S.ofilt=d.ofilt;render();return}
  if(d.rq){
    var rr=S.reqs.find(function(q){return q.id===d.rid});
    try{
      if(d.rq==='offer'&&rr){offerRequest(rr);return}
      if(d.rq==='close'||d.rq==='del')await updateDoc(doc(db,'requests',d.rid),{status:'closed'});
    }catch(x){toast('Could not update the request.')}
    return}
  if(id==='payoutGo'){
    var bk=document.getElementById('b_bank').value,ac=(document.getElementById('b_acct').value||'').replace(/\D/g,'');
    if(!bk||ac.length!==10){setErr('Choose your bank and type the 10-digit account number.');return}
    t.disabled=true;
    try{var pr=await api('/payout',{bank_code:bk,account_number:ac});toast('Saved: '+pr.accountName);goBack('account')}
    catch(x){setErr(x.message);t.disabled=false}
    return}
  if(id==='orderBtn'){openOrder();return}
  if(id==='fltBtn'){openFilters();return}
  if(id==='gigGo'){saveGig(t);return}
  if(id==='peGo'){saveProfile(t);return}
  if(id==='reqGo'){
    var rt=(document.getElementById('r_title').value||'').trim();
    if(!rt){setErr('Write what you need.');return}
    if(!document.getElementById('r_state').value){setErr('Choose your state.');return}
    t.disabled=true;
    try{await addDoc(collection(db,'requests'),{title:rt,cat:document.getElementById('r_cat').value,budget:parseInt((document.getElementById('r_bud').value||'').replace(/\D/g,''),10)||0,state:document.getElementById('r_state').value,area:(document.getElementById('r_area').value||'').trim(),desc:(document.getElementById('r_desc').value||'').trim().slice(0,300),buyerUid:S.user.uid,buyerName:myName(),status:'open',createdAt:serverTimestamp()});toast('Request posted.');goBack('requests')}
    catch(x){setErr('Could not post. Check your connection and try again.');t.disabled=false}
    return}
  if(d.ad){countAd(d.ad,'clicks');return}
  if(d.chat){openChat(d.chat,d.title,d.pname);return}
  if(d.open){var cc=S.chats.find(function(x){return x.id===d.open});S.chatMeta=cc||S.chatMeta;showChat(d.open);return}
  if(d.back){goBack();return}
  if(d.go){
    if(d.go==='gig'){startGig();return}
    go(d.go,d.root?{root:true}:undefined);return}
  if(d.cat){S.cat=d.cat;renderChips();renderGrid();return}
  if(d.tab){S.tab=d.tab;S.err='';render();return}
  if(d.rvdel){try{await deleteDoc(doc(db,'services',d.sid||S.svcId,'reviews',d.rvdel));toast('Review deleted.')}catch(x){toast('Could not delete the review.')}return}
  if(d.aact){
    var aid=d.aid,ad=S.ads.find(function(x){return x.id===aid});if(!ad)return;
    try{
      if(d.aact==='pause'){await updateDoc(doc(db,'ads',aid),{active:!ad.active})}
      if(d.aact==='del'){if(S.delAd!==aid){S.delAd=aid;renderAdminLists();return}S.delAd=null;await deleteDoc(doc(db,'ads',aid))}
    }catch(y){toast('Could not update the ad.')}return}
  if(d.act){
    var sid=d.id,x=S.all.find(function(y){return y.id===sid});if(!x)return;var patch={};
    if(d.act==='approve')patch.status='approved';if(d.act==='remove')patch.status='removed';if(d.act==='feat')patch.featured=!x.featured;if(d.act==='verify')patch.verified=!x.verified;
    try{await updateDoc(doc(db,'services',sid),patch)}catch(y){toast('Could not update.')}return}
  if(d.rp){
    try{
      if(d.rp==='view'){openService(d.id);return}
      if(d.rp==='remove'){await updateDoc(doc(db,'services',d.id),{status:'removed'});await updateDoc(doc(db,'reports',d.rid),{status:'closed'})}
      if(d.rp==='close'){await updateDoc(doc(db,'reports',d.rid),{status:'closed'})}
    }catch(y){toast('Could not update the report.')}return}
  if(id==='out'){confirmSheet('Sign out?','You will need your email and password to sign in again.','Sign out',async function(){try{await signOut(auth)}catch(x){}go('home',{root:true});toast('You are signed out.')});return}
  if(id==='share'){shareApp();return}
  if(id==='install'){if(S.installEvt){S.installEvt.prompt();S.installEvt=null;render()}return}
  if(id==='passGo'){changePass(t);return}
  if(id==='delAcct'){openDelete();return}
  if(id==='passForgot'){try{await sendPasswordResetEmail(auth,S.user.email);setErr('');var e2=document.getElementById('err');if(e2){e2.style.color='var(--brand)';e2.textContent='We sent a reset link to '+S.user.email+'. Check your inbox and spam.'}}catch(x){setErr('Could not send. Try again.')}return}
  if(id==='rpToggle'){var sv=findSvc(S.svcId);if(sv)openReport(sv.id,sv.title);return}
  if(id==='sendBtn'){sendMsg();return}
  if(id==='forgot'){
    var em2=(document.getElementById('a_email').value||'').trim();
    if(!em2){setErr('Type your email above first, then tap Forgot password.');return}
    try{await sendPasswordResetEmail(auth,em2);var e1=document.getElementById('err');if(e1){e1.style.color='var(--brand)';e1.textContent='If this email has an account, we sent a reset link to '+em2+'. Check your inbox and your spam folder.'}}
    catch(x){setErr(x&&x.code&&x.code.indexOf('invalid-email')>-1?'That email does not look right.':'Could not send. Check your email and your connection.')}
    return}
  if(id==='authGo'){
    var em=document.getElementById('a_email').value.trim(),pw=document.getElementById('a_pass').value;
    if(!em||!pw){setErr('Enter your email and password.');return}
    if(S.tab==='up'){var ag=document.getElementById('a_agree');if(!ag||!ag.checked){setErr('Please tick the box to confirm that you are 18 or older and agree to the Terms and the Privacy policy.');return}}
    t.disabled=true;
    try{
      if(S.tab==='up'){
        var nm=(document.getElementById('a_name').value||'').trim();if(!nm){setErr('Enter your name.');t.disabled=false;return}
        var cr=await createUserWithEmailAndPassword(auth,em,pw);
        try{await updateProfile(cr.user,{displayName:nm})}catch(z){}
        try{await setDoc(doc(db,'profiles',cr.user.uid),{name:nm.slice(0,40),createdAt:serverTimestamp()},{merge:true})}catch(z){}
        try{await setDoc(doc(db,'consents',cr.user.uid),{terms:LEGAL_VER,privacy:LEGAL_VER,age18:true,at:serverTimestamp()})}catch(z){}
      }else await signInWithEmailAndPassword(auth,em,pw);
      go('home',{root:true});
    }catch(x){setErr(authErr(x));t.disabled=false}
    return}
  if(id==='addAd'){
    var an=document.getElementById('ad_name').value.trim(),at=document.getElementById('ad_text').value.trim(),ap=document.getElementById('ad_phone').value.trim();
    if(!an||!at||!ap){toast('Fill in the name, message and WhatsApp number.');return}
    try{await addDoc(collection(db,'ads'),{name:an,text:at,phone:ap,active:true,views:0,clicks:0,createdAt:serverTimestamp()});['ad_name','ad_text','ad_phone'].forEach(function(k){document.getElementById(k).value=''});toast('Ad added.')}catch(y){toast('Could not add the ad.')}return}
  if(id==='saveSet'){
    var v=function(i){return document.getElementById(i).value.trim()},cm=parseInt(v('s_comm'),10);
    try{await setDoc(doc(db,'settings','main'),{commission:Math.min(30,Math.max(0,isNaN(cm)?7:cm)),whatsapp:v('s_wa')},{merge:true});toast('Saved.')}catch(y){toast('Could not save.')}return}
});

/* ---------- first-time intro ---------- */
(function(){
  var done=false;try{done=localStorage.getItem('onb')==='1'}catch(e){}
  if(done)return;
  var slides=[[IC.find,'Find any service','Tailors, repairers, tutors, riders and more. From Lagos to Maiduguri, all in one place.'],[IC.bag,'Order the simple way','Compare packages and reviews, send your order, ask for changes and pay the seller when the work is done.'],[IC.svc,'Sell your skills',function(){return 'Create gigs with packages and photos. It is free to join. Monetra takes '+commissionPct()+'% only when a job is completed.'}]];
  var i=0,el=document.createElement('div');el.id='onb';
  function paint(){
    var s=slides[i];
    el.innerHTML='<div class="oi">'+svg(s[0],48)+'</div><h2>'+s[1]+'</h2><p>'+(typeof s[2]==='function'?s[2]():s[2])+'</p><div class="dots">'+slides.map(function(_,k){return '<i class="'+(k===i?'on':'')+'"></i>'}).join('')+'</div><div class="actions"><button class="btn" type="button" id="onbNext">'+(i===slides.length-1?'Get started':'Next')+'</button></div>'+(i<slides.length-1?'<button class="linkbtn" type="button" id="onbSkip">Skip</button>':'');
  }
  function close(){try{localStorage.setItem('onb','1')}catch(e){}el.remove();cookieNotice()}
  el.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.id==='onbSkip'){close();return}if(b.id==='onbNext'){if(i>=slides.length-1){close();return}i++;paint()}});
  paint();document.body.appendChild(el);
})();

(function(){
  function sync(){var b=document.getElementById('offline');if(navigator.onLine===false){if(!b){b=document.createElement('div');b.id='offline';b.setAttribute('role','status');b.textContent='No internet. Check your connection.';document.body.appendChild(b)}}else if(b){b.remove()}}
  window.addEventListener('online',sync);window.addEventListener('offline',sync);sync();
})();
(function(){var sk=document.getElementById('skip');if(sk)sk.addEventListener('click',function(e){e.preventDefault();app.focus()})})();
if('serviceWorker' in navigator&&!NATIVE){navigator.serviceWorker.register('sw.js').catch(function(){})}
render();
(function(){var d=false;try{d=localStorage.getItem('onb')==='1'}catch(e){}if(d)cookieNotice()})();
