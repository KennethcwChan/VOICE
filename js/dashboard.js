

(function(){
var root=document.getElementById('vd');if(!root){return}
function q(s){return root.querySelector(s)}
var GRN='#00a758',AMB='#f5a623',RED='#c8372d',BLU='#2b6cb0';

/* ---------- Better 100 data: edit here ---------- */
var D={
  identified:444,
  completed:139,
  inProgress:96,
  health:{ok:71,att:18,risk:7},
  examples:{
    risk:[['Claim status updates unclear after submission','Claims','Claims operations',64],['Hotline wait times exceed target','Servicing','Contact centre',58],['Login fails at first attempt','Digital','Digital product',49]],
    att:[['Premium notice wording is confusing','Billing','Billing operations',31],['Policy documents arrive late','Onboarding','Policy services',27],['Repeat contact on the same claim','Claims','Claims operations',24]],
    ok:[['Welcome pack arrives late','Onboarding','Policy services',12],['App upload is slow','Digital','Digital product',9],['Renewal reminder timing','Renewal','Billing operations',6]]
  }
};
var STAT={ok:{n:'On track',c:GRN},att:{n:'Needs attention',c:AMB},risk:{n:'At risk',c:RED}};
var ORDER=['ok','att','risk'];
var ST={f:'risk'};

function pct(a,b){return b>0?Math.round(a/b*100):0}
function nf(n){var t=String(Math.abs(n)),o='',i;for(i=0;i<t.length;i++){if(i>0&&(t.length-i)%3===0){o+=','}o+=t.charAt(i)}return (n<0?'-':'')+o}
function notStarted(){return Math.max(0,D.identified-D.completed-D.inProgress)}
function healthTotal(){return D.health.ok+D.health.att+D.health.risk}

function rKp(){
  q('#kp').innerHTML=
   '<div class="kpi"><small>Irritants identified</small><b>'+nf(D.identified)+'</b><span>logged from VOICE signals</span></div>'+
   '<div class="kpi cmp"><small>Completed</small><b>'+nf(D.completed)+'</b><span>'+pct(D.completed,D.identified)+'% of identified</span></div>'+
   '<div class="kpi wip"><small>In progress</small><b>'+nf(D.inProgress)+'</b><span>'+pct(D.inProgress,D.identified)+'% of identified</span></div>';
}
function seg(cls,val,label){var w=pct(val,D.identified);var w2=D.identified>0?(val/D.identified*100):0;return '<span class="'+cls+'" style="width:'+w2.toFixed(2)+'%" title="'+label+': '+nf(val)+' ('+w+'%)">'+(w2>=9?nf(val):'')+'</span>'}
function rStk(){
  var ns=notStarted();
  q('#stk').setAttribute('aria-label','Of '+D.identified+' irritants: '+D.completed+' completed, '+D.inProgress+' in progress, '+ns+' not started');
  q('#stk').innerHTML=seg('c',D.completed,'Completed')+seg('p',D.inProgress,'In progress')+seg('n',ns,'Not started');
  q('#stkcap').innerHTML='<span style="color:'+GRN+'">&#9679;</span> Completed &nbsp; <span style="color:'+BLU+'">&#9679;</span> In progress &nbsp; <span style="color:#c9d0d8">&#9679;</span> Not started ('+nf(ns)+')';
}
function rHb(){
  var tot=healthTotal();
  q('#hbt').textContent='Health of the '+nf(D.inProgress)+' in progress';
  var h='',l='';
  ORDER.forEach(function(k){var v=D.health[k];var w=tot>0?v/tot*100:0;h+='<button type="button" data-s="'+k+'" class="'+(ST.f===k?'':'dim')+'" style="width:'+w.toFixed(2)+'%" title="'+STAT[k].n+': '+v+' ('+pct(v,tot)+'% of in progress)" aria-label="'+STAT[k].n+': '+v+'">'+v+'</button>';
    l+='<button type="button" data-f="'+k+'" aria-pressed="'+(ST.f===k)+'"><i class="dt" style="background:'+STAT[k].c+'"></i>'+STAT[k].n+' <b>'+v+'</b></button>'});
  q('#hb').innerHTML=h;q('#hl').innerHTML=l;
}
function rLst(){
  var k=ST.f,ex=(D.examples[k]||[]).slice(0,2),tot=D.health[k];
  var h='<div class="lh"><b>'+STAT[k].n+' <span class="mut" style="font-weight:400">- showing '+ex.length+' of '+tot+'</span></b><a class="lnk" href="#" data-go="ai">View all in Action IQ</a></div>';
  ex.forEach(function(e){h+='<div class="li"><div>'+e[0]+'<small>'+e[1]+' &middot; '+e[2]+' &middot; '+e[3]+' days in progress</small></div><span class="pl" style="background:'+STAT[k].c+'">'+STAT[k].n+'</span></div>'});
  if(!ex.length){h+='<div class="mut" style="padding:8px 0">No irritants at this status.</div>'}
  q('#lst').innerHTML=h;
}
function rAi(){
  var r=D.health.risk,a=D.health.att;
  var t='<b>AI commentary</b><br>'+pct(D.completed,D.identified)+'% of '+nf(D.identified)+' logged irritants are resolved, broadly on guideline.';
  if(r+a>0){t+=' '+r+' at risk and '+a+' needing attention may need leadership support.'}
  else{t+=' All irritants in progress are on track.'}
  q('#aic').innerHTML=t;
}
function render(){rKp();rStk();rHb();rLst();rAi();syncX()}
q('#b100').addEventListener('click',function(e){var b=e.target.closest('button');if(!b){return}var f=b.getAttribute('data-f')||b.getAttribute('data-s');if(f&&STAT[f]){ST.f=f;render()}});

/* ---------- small sparklines for section 2 ---------- */
function spark(id,a,col){var mn=Math.min.apply(null,a),mx=Math.max.apply(null,a);if(mx===mn){mx=mn+1}var p=a.map(function(v,i){return [4+i*(212/(a.length-1)),34-(v-mn)/(mx-mn)*26]});var l=p.map(function(z){return z[0].toFixed(1)+','+z[1].toFixed(1)}).join(' ');var s='<svg viewBox="0 0 220 44" width="100%" height="44" preserveAspectRatio="none" aria-hidden="true"><polygon points="4,40 '+l+' 216,40" fill="'+col+'" opacity=".12"/><polyline fill="none" stroke="'+col+'" stroke-width="1.6" points="'+l+'"/>';p.forEach(function(z){s+='<circle cx="'+z[0].toFixed(1)+'" cy="'+z[1].toFixed(1)+'" r="2.2" fill="'+col+'"/>'});q(id).innerHTML=s+'</svg>'}
/* ---------- proposals for the customer-based KPI (illustrative, not confirmed) ---------- */
var PROPS={
 rec:{opt:'A. Active customers (recommended)',n:'Active Customers',sub:'Customer base',tip:'Proposal A. Counts people rather than contracts. Illustrative: anchored to the published policies-in-force figure (1,588 thousand at 31 March 2026) and an assumed 1.3 policies per customer.',why:'Counts people, not contracts, so it reads against customer measures such as tNPS, complaints and calls per customer.',v:'~1.23M',d:['&#9650;','1.3%',true],sp:[1214,1216,1217,1219,1220,1222,1223,1224,1226,1227,1228,1229],col:GRN,lt:'Supporting breakdown',li:[['Multi-policy customers','~0.31M <span class="mut">(25%)</span>'],['Single-policy customers','~0.92M <span class="mut">(75%)</span>'],['Policies in force','1.60M']],def:'Unique customers, matched by Party ID, with at least one in-force individual insurance or annuity policy at period end. Group policies are excluded.',need:'One customer ID (Party ID) across the policy systems.'},
 multi:{opt:'B. Multi-policy customers',n:'Multi-policy Customers',sub:'Relationship depth',tip:'Proposal B. Share of active customers holding two or more policies. Illustrative figures.',why:'Shows how deep customer relationships are. A rising share is the clearest sign of successful cross-sell.',v:'25%',d:['&#9650;','0.8 pts',true],sp:[24.2,24.2,24.3,24.4,24.5,24.5,24.6,24.7,24.8,24.9,24.9,25.0],col:GRN,lt:'Supporting breakdown',li:[['Customers with 2+ policies','~0.31M'],['Average policies per customer','1.30'],['Single-policy customers (cross-sell pool)','~0.92M']],def:'Active customers with two or more in-force policies, divided by all active customers.',need:'One customer ID (Party ID) across the policy systems.'},
 cross:{opt:'C. Cross-sell ready customers',n:'Cross-sell Ready Customers',sub:'Cross-sell potential',tip:'Proposal C. Links VOICE signals to growth. Illustrative figures.',why:'Ties VOICE to growth: happy customers with one product are the best people to offer the next one.',v:'~0.29M',d:['&#9650;','6.2%',true],sp:[272,274,275,277,278,280,281,283,284,286,287,289],col:GRN,lt:'Supporting breakdown',li:[['Single-policy customers','~0.92M'],['With a positive recent experience','~0.29M <span class="mut">(31%)</span>'],['Held back by an open complaint','~0.02M']],def:'Active customers holding one policy who scored 9 to 10, or commented positively, in the last 90 days and have no open complaint.',need:'Party ID linking VOICE signals to policy data, and agreement with Distribution on the rule.'},
 ret:{opt:'D. Customer retention rate',n:'Customer Retention (12 months)',sub:'Customer loyalty',tip:'Proposal D. Links to persistency and surrender prevention. Illustrative figures.',why:'Shows whether a better experience is keeping customers. Links to persistency and surrender prevention.',v:'93.6%',d:['&#9660;','0.3 pts',false],sp:[94.1,94.0,94.0,93.9,93.9,93.8,93.8,93.7,93.7,93.7,93.6,93.6],col:RED,lt:'Supporting breakdown',li:[['Customers a year ago','~1.21M'],['Still active today','~1.13M'],['Left in the last 12 months','~0.08M']],def:'Customers who held an in-force policy a year ago and still hold at least one today.',need:'Policy status history by Party ID (persistency and surrender data).'},
 cur:{opt:'Current: Active policies',n:'Active Policies',sub:'Contract base',tip:'Current tile. Individual insurance and annuity policies in force. Anchored to the published FY2025 figure (1,588 thousand at 31 March 2026) and rolled forward at the FY2025 full-year pace.',why:'Shows the size of the contract base. One customer can hold several policies, so it is hard to compare with customer measures.',v:'1.60M',d:['&#9650;','1.6%',true],sp:[1576,1579,1581,1583,1585,1588,1590,1592,1594,1596,1598,1600],col:GRN,lt:'Supporting breakdown',li:[['Individual insurance','1.05M <span class="upg">&#9650; 2.6%</span>'],['Individual annuity','0.55M <span class="up">&#9660; 0.4%</span>'],['Unique customers (est.)','~1.23M <span class="upg">&#9650; 1.3%</span>']],def:'Individual insurance and annuity policies in force at period end. Counts contracts, not customers.',need:'Already available (published FY2025 basis).'}
};
var PORDER=['rec','multi','cross','ret','cur'];
function renderProp(k){var P=PROPS[k];if(!P){return}var el=q('#kprop');if(!el){return}
 var opts=PORDER.map(function(x){return '<option value="'+x+'"'+(x===k?' selected':'')+'>'+PROPS[x].opt+'</option>'}).join('');
 el.innerHTML='<h4>'+P.n+' <span class="sbadge">Proposed</span> <span class="i" title="'+P.tip+'">i</span></h4><div class="mut">'+P.sub+'</div><p class="w"><b>Why it matters</b> - '+P.why+'</p><div class="kv">'+P.v+'</div>'+dl(P.d[0],P.d[1],P.d[2],'vs. prior year')+'<div id="k0"></div><b style="font-size:11px">'+P.lt+'</b><ul>'+P.li.map(function(r){return '<li><span>'+r[0]+'</span><span>'+r[1]+'</span></li>'}).join('')+'</ul><div class="pdef"><b>Definition</b> '+P.def+'<br><b>Needs</b> '+P.need+'</div><label class="pps">Compare proposals<select id="kpsel" aria-label="Compare proposals for the customer-based measure">'+opts+'</select></label>';
 spark('#k0',P.sp,P.col)}
renderProp('rec');
spark('#k1',[38,39,37,40,41,40,42],GRN);
spark('#k2',[19,18.4,18.9,17.8,18.2,17.5,17],RED);
spark('#k3',[84,82,83,79,80,77,74],RED);
/* ---------- role views: Generic, Customer Experience, Operations ---------- */
var RS={role:'lead',built:{},cxr:'d'};
var ROLES={
 gen:{n:'Generic User',cls:'gen',sub:'An overview of key customer signals, trends, and areas to explore.',cur:'Showing the Generic User view'},
 lead:{n:'Leadership',cls:'lead',sub:'See what&rsquo;s changing, why it matters and where leadership attention may be needed.',cur:'Showing the Leadership view'},
 cx:{n:'Customer Experience',cls:'cx',sub:'See how customers experience each touchpoint, what is driving their feedback and which irritants to act on.',cur:'Showing the Customer Experience view'},
 ops:{n:'Cross-Functional / Operations',cls:'ops',sub:'See where customer demand is landing on operations, what is driving contacts and where effort can be reduced.',cur:'Showing the Cross-Functional / Operations view'}
};
var CUSTOM_KEY='voice.dashboard.customization.v1',ALL_INTERESTS=['summary','customer','operations','actions'];
function readCustomization(){
 try{
  var raw=localStorage.getItem(CUSTOM_KEY);if(!raw){return null}
  var prefs=JSON.parse(raw);if(!prefs||!ROLES[prefs.role]||!Array.isArray(prefs.interests)){return null}
  var interests=prefs.interests.filter(function(item,index,list){return ALL_INTERESTS.indexOf(item)!==-1&&list.indexOf(item)===index});
  return {role:prefs.role,interests:interests.length?interests:ALL_INTERESTS.slice()};
 }catch(e){if(window.VOICE_SHELL){window.VOICE_SHELL.toast('Saved dashboard settings could not be read. Showing the default Leadership view.')}return null}
}
var customization=readCustomization();
function saveCustomization(){
 if(!customization){customization={role:RS.role,interests:ALL_INTERESTS.slice()}}
 customization.role=RS.role;
 try{localStorage.setItem(CUSTOM_KEY,JSON.stringify(customization))}
 catch(e){if(window.VOICE_SHELL){window.VOICE_SHELL.toast('Your role could not be saved in this browser.')}}
}
function applyDashboardInterests(){
 var interests=customization?customization.interests:ALL_INTERESTS;
 root.querySelectorAll('[data-dashboard-interest]').forEach(function(section){
  var tags=section.getAttribute('data-dashboard-interest').split(/\s+/);
  var roleView=section.closest('#v-gen, #v-ops');
  var pinned=section.getAttribute('data-dashboard-pinned')===RS.role||(RS.role==='lead'&&section.id==='b100')||!!roleView;
  section.hidden=!pinned&&!tags.some(function(tag){return interests.indexOf(tag)!==-1});
 });
 root.querySelectorAll('.sec:not([data-dashboard-interest])').forEach(function(section){
  var items=section.querySelectorAll('[data-dashboard-interest]');
  if(items.length){section.hidden=!(RS.role==='lead'&&section.getAttribute('data-dashboard-pinned')===RS.role)&&Array.prototype.every.call(items,function(item){return item.hidden})}
 });
 root.querySelectorAll('.f4').forEach(function(layout){
  var areas=layout.querySelector('.rt');
  layout.classList.toggle('single',!areas||areas.hidden);
 });
}
var XI='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#c8372d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 12h7M12.5 8.5L16 12l-3.5 3.5"/></svg>';
var SPK='<svg width="18" height="18" viewBox="0 0 24 24" fill="#1d2b45" aria-hidden="true"><path d="M12 2l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/></svg>';
function lnk(txt,attrs,st){return '<a class="lnk" href="#" '+(st?'style="'+st+'" ':'')+attrs+'>'+XI+txt+'</a>'}
function inf(t){return '<span class="i" title="'+t+'">i</span>'}
function gDD(t){return 'data-go="dd" data-t="'+t+'"'}
function gTD(t,k){return 'data-go="dd" data-m="td" data-t="'+t+'" data-k="'+k+'"'}
function gSV(tp){return 'data-go="dd" data-m="svy" data-tp="'+tp+'"'}
var gTOAST=function(m){return 'data-go="toast" data-msg="'+m+'"'};
function sec(n,title,body,interest){return '<section class="sec" data-dashboard-interest="'+interest+'"><div class="sh"><span class="sn">'+n+'</span>'+title+'</div>'+body+'</section>'}
function noteCards(ttl,cards,foot){var h='<div class="gp"><h3>'+SPK+ttl+' <small>(AI-generated observations based on customer signals, journey performance, and business metrics. Use as a starting point for investigation, not as a final conclusion).</small></h3><div class="bg">';
 cards.forEach(function(c,i){h+='<div class="bc"><div class="bt"><span class="no">'+(i+1)+'</span>'+c.t+'</div><p>'+c.s+'</p><h5>Evidence</h5><ul class="evl">'+c.ev.map(function(e){return '<li>'+e+'</li>'}).join('')+'</ul>'+lnk(c.l,c.go)+'</div>'});
 return h+'</div><div class="gfoot"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#475467" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg><div><b>How topics are selected:</b> '+foot+'<br><b>Last 7 days</b> | Updated 11:43 AM, 27 Oct 2026 (HKT)</div></div></div>'}
function kcol(o){return '<div class="kc"><h4>'+o.n+inf(o.tip)+'</h4><div class="mut">'+o.sub+'</div><p class="w"><b>Why it matters</b> - '+o.why+'</p><div class="kv">'+o.v+'</div>'+o.dl+'<div id="'+o.id+'"></div><b style="font-size:11px">'+o.lt+'</b><ul>'+o.li.map(function(r){return '<li><span>'+r[0]+'</span>'+(r[1]?'<span>'+r[1]+'</span>':'')+'</li>'}).join('')+'</ul></div>'}
function dl(arrow,txt,good,unit){return '<div class="'+(good?'upg':'up')+'">'+arrow+' '+txt+' <span class="mut">'+unit+'</span></div>'}
var P7='vs. prior 7 days';
function kmCard(cols,extra,upd){return '<div class="card"><div class="ch"><div><h3>Key Metrics'+inf('Headline measures for the selected period')+'</h3><div class="cs">Data window: Last 7 days | Updated: 11:43 AM 27 Oct, 2026 (HKT)</div></div>'+lnk('View all KPIs',gTOAST('The full KPI page is not part of this concept yet.'))+'</div><div class="km">'+cols.join('')+(extra||'')+'</div>'+'<div class="lgd"><span><i class="dot" style="background:#00a758"></i>Improving</span><span><i class="dot" style="background:#f5a623"></i>Stable</span><span><i class="dot" style="background:#e8553d"></i>Declining</span><span><i class="dot" style="background:#8a1c14"></i>Critical Decline</span></div></div>'}
var IC_DD='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#1d2b45" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="15" r="3.5"/><circle cx="17" cy="15" r="3.5"/><path d="M7 11.5V6h3v5M17 11.5V6h-3v5M10 8h4"/></svg>';
var IC_AI='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#1d2b45" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.4" fill="#1d2b45"/></svg>';
var IC_CJ='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#1d2b45" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="2.6"/><circle cx="16" cy="8" r="2.6"/><path d="M3.5 19c0-3 2-5 4.5-5s4.5 2 4.5 5M11.5 19c0-3 2-5 4.5-5s4.5 2 4.5 5"/></svg>';
var IC_CH='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#1d2b45" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>';
function rtiles(list,one,compact){var h='<div class="card"><div class="ch"><div><h3>Recommended for you'+inf('Suggested starting points based on today&rsquo;s insights')+'</h3><div class="cs">Start here based on today&rsquo;s insights</div></div></div><div class="rt4'+(one?' one':'')+(compact?' compact':'')+'">';
 list.forEach(function(r){h+='<div class="rtile"><div><b>'+r.t+'</b><p>'+r.d+'</p></div><span class="rti" style="background:'+r.bg+'">'+r.ic+'</span><div class="rtl">'+lnk(r.l,r.go)+'</div></div>'});return h+'</div></div>'}
function noteGen(){return '<div class="note" style="text-align:center">Illustrative data only. Layout follows the VOICE 2.0 Dashboard (Generic view). Values are the design team placeholders and will not tie to the Deep Dive placeholders.</div>'}

function buildGen(){
 var s1=noteCards('Top 3 notable changes',[
  {t:'Claims turnaround concerns increased',s:'Customer mentions increased, with more negative feedback about delays.',ev:['2.1K mentions &middot; <span class="up">&#9650; 42%</span> &middot; Mostly negative'],l:'View evidence in Deep Dive',go:gDD(0)},
  {t:'Authentication issues were frequently mentioned',s:'Customers continued to report difficulties accessing digital services.',ev:['1.1K mentions &middot; <span class="up">&#9650; 20%</span> &middot; Mostly negative'],l:'View evidence in Deep Dive',go:gDD(2)},
  {t:'Positive feedback about navigation increased',s:'More customers commented positively on finding and completing tasks.',ev:['1.8K mentions &middot; <span class="upg">&#9650; 23%</span> &middot; Mostly positive'],l:'View evidence in Deep Dive',go:gDD(8)}],
  'Highlights reflect key changes observed over the last 7 days, based on volume, change in volume, sentiment shift and impact to NSS.');
 var lm='<div class="lm"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1d2b45" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/></svg><h4>Learn more about VOICE KPIs</h4><b style="font-size:11px">New to these metrics?</b><p style="margin-top:4px">Understand what each KPI measures, how it is calculated, and what changes in performance can tell you. Explore the key terms and context behind the metrics to interpret them with greater confidence.</p>'+lnk('View KPI definitions',gTOAST('The KPI definitions page is not part of this concept yet.'))+'</div>';
 var s2=kmCard([
  kcol({n:'NSS',tip:'Net Sentiment Score: % positive minus % negative comments.',sub:'Customer satisfaction',why:'Shows the overall balance of positive and negative customer feedback.',v:'68',dl:dl('&#9660;','2 pts',false,P7),id:'g1',lt:'Top irritants',li:[['&bull; Claims turnaround',''],['&bull; Policy servicing requests',''],['&bull; Agent communication','']]}),
  kcol({n:'tNPS',tip:'Transactional NPS from touchpoint surveys.',sub:'Customer Recommendation',why:'Shows how willing customers are to recommend Manulife following an experience.',v:'34',dl:dl('&#9650;','3 pts',true,P7),id:'g2',lt:'Touchpoints',li:[['&bull; Call center','28 <span class="upg">&#9650; 4 pts</span>'],['&bull; Claims','26 <span class="up">&#9660; 1 pt</span>'],['&bull; CWS','32 <span class="upg">&#9650; 2 pts</span>']]}),
  kcol({n:'Complaints Volume',tip:'Number of complaints formally raised.',sub:'Customer Complaints',why:'Shows the volume of customer issues formally raised and can help indicate areas of friction.',v:'1,245',dl:dl('&#9650;','12%',false,P7),id:'g3',lt:'Top Complaints',li:[['&bull; Claims delays','472'],['&bull; Authentication issues','349'],['&bull; Billing &amp; payment','198']]})],lm);
 var s3=rtiles([
  {t:'Deep Dive',d:'Explore customer topics, trends, sentiment and supporting feedback.',bg:'#bfe3cf',ic:IC_DD,l:'Explore Deep dive',go:'data-go="dd"'},
  {t:'Action IQ',d:'Review customer irritants and the improvement status.',bg:'#cfc9f0',ic:IC_AI,l:'Explore Action IQ',go:'data-go="ai"'},
  {t:'Customer Journeys',d:'See the end-to-end customer experience and where friction occurs.',bg:'#f6cfcf',ic:IC_CJ,l:'Explore Customer journeys',go:'data-go="cj"'},
  {t:'Ask VOICE AI',d:'Get answers to your questions about the data on our AI assistant',bg:'#fbe3b4',ic:IC_CH,l:'Explore AI Assistant',go:gTOAST('The AI assistant is not part of this concept yet.')}]);
 q('#v-gen').innerHTML=sec(1,'What is happening with customers?',s1,'summary customer')+sec(2,'How are we performing',s2,'summary operations')+sec(3,'What should I focus on?',s3,'actions')+noteGen();
 spark('#g1',[72,70,66,64,66,70,68],RED);spark('#g2',[30,31,32,33,33,34,34],GRN);spark('#g3',[1120,1140,1160,1190,1180,1220,1245],RED)}

var CXT=[['Claims',26,33,-1,2100,22,'Delayed claims',30],['Call Center',28,32,4,1640,18,'Hotline wait',36],['CWS',32,36,2,1870,14,'Login problems',40],['New Purchase',42,40,2,1400,10,'Welcome pack arrives late',38],['NP Distribution',38,36,-1,935,12,'Policy documents',38],['Policy Change',36,38,1,1170,14,'Status updates',36],['Counter',40,38,3,1400,10,'Premium notices',40],['Annual Survey',36,34,-2,1175,12,'Premium notices',40]];
var SCD=[120,60,90,140,210,380,754,1900,2308,2300,3428];
var MOS=['Nov','Dec','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct'];
var ZZ=[0,.1,0,.3,.7,1,.6,.3,.2,.4,.6,.5];
var RZD=[[0,'Delayed claims','Claims',24],[1,'Status updates','Claims',16],[2,'Login problems','Access',12],[3,'Hotline wait','Service',11],[4,'Premium notices','Billing',8],[5,'Documents','Policy',6]];
var RZP=[[6,'Helpfulness','Advisor',22],[7,'Coverage','Dental',18],[8,'App ease of use','Digital',15],[9,'Welcome','Onboarding',11],[10,'Value for money','Product',7]];
var CMT=[{t:0,j:3,sc:3,tp:'Claims',l2:'Delayed claims',txt:'The claim took far longer than the time promised on the website.'},{t:2,j:4,sc:2,tp:'CWS (Web/App)',l2:'Login problems',txt:'Logging in is the hardest part of using the service. The reset link often fails.'},{t:6,j:0,sc:10,tp:'Call Center',l2:'Helpfulness',txt:'My advisor was patient and explained every option clearly.'}];
var IRS=[[0,'Delayed claims','Claims',-4.1,'att'],[2,'Login problems','Access',-1.2,'risk'],[1,'Status updates','Claims',-1.1,'risk'],[3,'Hotline wait','Service',-0.6,'risk'],[10,'Value for money','Product',-0.4,'none']];
function tpSeries(cur,delta,amp){var a=ZZ.map(function(z){return Math.round(cur-amp*(z-ZZ[11]))});a[10]=cur-delta;a[11]=cur;return a}
function grpOf(sc){return sc>=9?['Promoter','#0b7a43']:(sc>=7?['Passive','#b45f06']:['Detractor','#c8372d'])}
function seg3(r){function s(c,w,l){return '<span class="'+c+'" style="width:'+w+'%" title="'+l+': '+w+'%">'+(w>=9?w+'%':'')+'</span>'}return '<div class="mxb" role="img" aria-label="'+r.n+': '+r.p+'% promoters, '+r.a+'% passives, '+r.d+'% detractors">'+s('p',r.p,'Promoters')+s('a',r.a,'Passives')+s('d',r.d,'Detractors')+'</div>'}
function cxMixCard(){var rows=CXT.map(function(r,i){return {i:i,n:r[0],t:r[1],tg:r[2],d:r[5],a:r[7],p:100-r[5]-r[7]}}).sort(function(x,y){return x.t-y.t});
 var h='<div class="card"><div class="ch"><div><h3>Promoters, passives and detractors by touchpoint'+inf('Share of survey respondents who scored 9-10 (promoters), 7-8 (passives) and 0-6 (detractors). tNPS = promoters minus detractors.')+'</h3><div class="cs">Lowest tNPS first. Select a touchpoint to open it in Deep Dive.</div></div></div><div class="mxh"><span>Touchpoint</span><span>Survey scores</span><span>tNPS vs target</span></div>';
 rows.forEach(function(r){var g=r.t-r.tg;h+='<a class="mxr" href="#" data-go="dd" data-m="svy" data-tp="'+r.i+'"><span class="mxn">'+r.n+'</span>'+seg3(r)+'<span class="mxt"><b>'+r.t+'</b> <span class="'+(g>=0?'upg':'up')+'">('+(g>=0?'+':'')+g+')</span></span></a>'});
 return h+'<div class="lgd"><span><i class="dot" style="background:#00a758"></i>Promoters (9-10)</span><span><i class="dot" style="background:#f5a623"></i>Passives (7-8)</span><span><i class="dot" style="background:#c8372d"></i>Detractors (0-6)</span></div></div>'}
function scoreCard(){var tot=0,det=0,pas=0,pro=0,mx=0;SCD.forEach(function(v,i){tot+=v;if(v>mx){mx=v}if(i<=6){det+=v}else if(i<=8){pas+=v}else{pro+=v}});
 var W=440,H=236,L=10,R=430,Tp=24,B=168,bw=(R-L)/11;var o='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Number of survey responses at each score from 0 to 10">';
 SCD.forEach(function(v,i){var hh=v/mx*(B-Tp),x=L+i*bw+4,w=bw-8,col=i<=6?RED:(i<=8?AMB:GRN);o+='<rect x="'+x.toFixed(1)+'" y="'+(B-hh).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="2" fill="'+col+'"><title>Score '+i+': '+nf(v)+' responses</title></rect><text x="'+(x+w/2).toFixed(1)+'" y="'+(B-hh-5).toFixed(1)+'" text-anchor="middle" font-size="9" fill="#344054">'+(v>=1000?(v/1000).toFixed(1)+'K':v)+'</text><text x="'+(x+w/2).toFixed(1)+'" y="'+(B+14)+'" text-anchor="middle" font-size="10" fill="#667085">'+i+'</text>'});
 [[0,6,'Detractors',det,'#c8372d'],[7,8,'Passives',pas,'#b45f06'],[9,10,'Promoters',pro,'#0b7a43']].forEach(function(g){var x1=L+g[0]*bw+4,x2=L+(g[1]+1)*bw-4;o+='<line x1="'+x1.toFixed(1)+'" x2="'+x2.toFixed(1)+'" y1="'+(B+24)+'" y2="'+(B+24)+'" stroke="'+g[4]+'" stroke-width="2.5"/><text x="'+((x1+x2)/2).toFixed(1)+'" y="'+(B+40)+'" text-anchor="middle" font-size="10.5" font-weight="700" fill="'+g[4]+'">'+g[2]+' '+Math.round(g[3]/tot*100)+'%</text>'});
 o+='</svg>';
 return '<div class="card"><div class="ch"><div><h3>How customers scored us'+inf('Number of survey responses at each 0 to 10 likelihood-to-recommend score, last 7 days.')+'</h3><div class="cs">Survey responses by score, '+nf(tot)+' in total.</div></div></div>'+o+'<div class="note" style="margin-top:2px">tNPS = '+Math.round(pro/tot*100)+'% promoters minus '+Math.round(det/tot*100)+'% detractors = <b>'+(Math.round(pro/tot*100)-Math.round(det/tot*100))+'</b>.</div></div>'}
function trendCard(){var opts='<option value="-1">Overall</option>'+CXT.map(function(r,i){return '<option value="'+i+'">'+r[0]+'</option>'}).join('');
 return '<div class="card"><div class="ch"><div><h3>tNPS over time against target'+inf('Monthly tNPS for the selected touchpoint against its target, last 12 months.')+'</h3><div class="cs">Last 12 months, survey only.</div></div><label class="per">Touchpoint <select id="cxsel" aria-label="Touchpoint">'+opts+'</select></label></div><div class="cxtn" id="cxtn"></div><div id="cxtr"></div></div>'}
function fillTrend(){var sel=q('#cxsel');var v=sel?parseInt(sel.value,10):-1;var cur,tg,dlt,nm,amp;
 if(v<0){cur=34;tg=36;dlt=3;nm='Overall';amp=8}else{var r=CXT[v];cur=r[1];tg=r[2];dlt=r[3];nm=r[0];amp=10}
 var a=tpSeries(cur,dlt,amp);var all=a.concat([tg]);var mn=Math.floor((Math.min.apply(null,all)-4)/5)*5,mx=Math.ceil((Math.max.apply(null,all)+4)/5)*5;
 var W=520,H=214,L=40,R=462,Tp=14,B=176;function X(i){return L+i*(R-L)/11}function Y(val){return B-(val-mn)/(mx-mn)*(B-Tp)}
 var o='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+nm+' tNPS by month against a target of '+tg+'">';
 for(var y=mn;y<=mx;y+=5){o+='<line x1="'+L+'" x2="'+R+'" y1="'+Y(y).toFixed(1)+'" y2="'+Y(y).toFixed(1)+'" stroke="#e4e7ec"/><text x="'+(L-6)+'" y="'+(Y(y)+3).toFixed(1)+'" text-anchor="end" font-size="10" fill="#667085">'+(y>0?'+':'')+y+'</text>'}
 MOS.forEach(function(m,i){o+='<text x="'+X(i).toFixed(1)+'" y="'+(B+16)+'" text-anchor="middle" font-size="10" fill="#667085">'+m+'</text>'});
 o+='<line x1="'+L+'" x2="'+R+'" y1="'+Y(tg).toFixed(1)+'" y2="'+Y(tg).toFixed(1)+'" stroke="#667085" stroke-width="1.6" stroke-dasharray="5 3"/><text x="'+(R+6)+'" y="'+(Y(tg)+3).toFixed(1)+'" font-size="10" fill="#667085">Target '+tg+'</text>';
 o+='<polyline fill="none" stroke="#2b6cb0" stroke-width="2.4" points="'+a.map(function(val,i){return X(i).toFixed(1)+','+Y(val).toFixed(1)}).join(' ')+'"/>';
 a.forEach(function(val,i){o+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(val).toFixed(1)+'" r="3" fill="#2b6cb0"><title>'+MOS[i]+': '+val+'</title></circle>'});
 var ly=Y(cur)+(Math.abs(Y(cur)-Y(tg))<12?(cur>=tg?-8:15):3);o+='<text x="'+(R+6)+'" y="'+ly.toFixed(1)+'" font-size="11" font-weight="700" fill="#2b6cb0">'+cur+'</text></svg>';
 var gap=cur-tg;q('#cxtn').innerHTML='<b>'+nm+'</b> &middot; tNPS <b>'+cur+'</b> &middot; <span class="'+(dlt>=0?'upg':'up')+'">'+(dlt>0?'&#9650; ':(dlt<0?'&#9660; ':'&#9644; '))+Math.abs(dlt)+(Math.abs(dlt)===1?' pt':' pts')+' vs prior 7 days</span> &middot; <span class="'+(gap>=0?'upg':'up')+'">'+(gap>=0?'+':'')+gap+' vs target of '+tg+'</span>';q('#cxtr').innerHTML=o}
function reasonsCard(){return '<div class="card"><div class="ch"><div><h3>What is behind the scores'+inf('Topics most often mentioned in the comments of detractors (0-6) or promoters (9-10).')+'</h3><div class="cs">Topics mentioned in survey comments.</div></div><div class="seg" role="group" aria-label="Respondent group"><button type="button" data-cxr="d" aria-pressed="true">Detractors</button><button type="button" data-cxr="p" aria-pressed="false">Promoters</button></div></div><div id="cxrz"></div><div class="note" id="cxrzn"></div></div>'}
function fillReasons(){var d=RS.cxr==='d';var list=d?RZD:RZP;var mx=0;list.forEach(function(r){if(r[3]>mx){mx=r[3]}});var h='';
 list.forEach(function(r){h+='<div class="rzr"><span class="rzn"><b>'+r[1]+'</b> <span class="mut">('+r[2]+')</span></span><span class="rzb"><i style="width:'+Math.round(r[3]/mx*100)+'%;background:'+(d?RED:GRN)+'"></i></span><span class="rzv">'+r[3]+'%</span>'+lnk(d?'Investigate':'Explore topic',gTD(r[0],1))+'</div>'});
 q('#cxrz').innerHTML=h;q('#cxrzn').textContent='Share of '+(d?'detractor':'promoter')+' comments that mention the topic. A comment can mention more than one topic.';
 root.querySelectorAll('[data-cxr]').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-cxr')===RS.cxr?'true':'false')})}
function commentsBand(){var h='<div class="cmband"><h3>Customer comments from the survey'+inf('A sample of survey comments behind the scores. Each opens the Customer Feedback page.')+'</h3><div class="cs" style="margin:2px 0 10px">The words behind the scores. Select a comment to read it with its full details.</div><div class="cmg">';
 CMT.forEach(function(c){var g=grpOf(c.sc);h+='<div class="cmc"><div class="cmq">&ldquo;'+c.txt+'&rdquo;</div><div class="cmm"><span class="pl" style="background:'+g[1]+'">'+g[0]+'</span><span>Score '+c.sc+' &middot; '+c.tp+' &middot; '+c.l2+'</span></div>'+lnk('See feedback','data-go="dd" data-m="fb" data-t="'+c.t+'" data-k="1" data-j="'+c.j+'"')+'</div>'});
 return h+'</div><div style="margin-top:10px">'+lnk('See all survey feedback','data-go="dd" data-m="fb" data-t="0" data-k="1"')+'</div></div>'}
function irritantsCard(){var h='<div class="card"><div class="ch"><div><h3>Top irritants by impact on tNPS'+inf('Topics whose survey respondents pull overall tNPS down the most, and whether Better 100 is already working on them. Same calculation as Medallia Impact to NPS.')+'</h3><div class="cs">Are we acting on what hurts tNPS most?</div></div></div><div class="irh"><span>Topic</span><span>Impact on tNPS</span><span>Better 100</span><span></span></div>';
 var mx=0;IRS.forEach(function(r){if(Math.abs(r[3])>mx){mx=Math.abs(r[3])}});
 IRS.forEach(function(r){var st=r[4]==='none'?['Not started','#98a2b3']:[STAT[r[4]].n,STAT[r[4]].c];h+='<div class="irr"><span class="irn"><b>'+r[1]+'</b> <span class="mut">('+r[2]+')</span></span><span class="irv"><span class="ibr"><i style="width:'+Math.round(Math.abs(r[3])/mx*100)+'%"></i></span><b class="up">'+r[3].toFixed(1)+' pts</b></span><span><span class="pl" style="background:'+st[1]+'">'+st[0]+'</span></span>'+lnk('Investigate',gTD(r[0],1))+'</div>'});
 return h+'<div class="note">Impact on tNPS shows how much people who mention a topic pull overall tNPS down compared with the average topic. Better 100 status is for the irritant being worked on.</div></div>'}
function coverageCard(){var c={risk:0,att:0,none:0,ok:0};IRS.forEach(function(r){c[r[4]]++});var n=IRS.length,inprog=c.risk+c.att+c.ok;
 var bar='<div class="stk" role="img" aria-label="Of the top '+n+' irritants: '+c.risk+' at risk, '+c.att+' need attention, '+c.none+' not started"><span style="width:'+(c.risk/n*100)+'%;background:'+RED+'">'+(c.risk?c.risk:'')+'</span><span style="width:'+(c.att/n*100)+'%;background:'+AMB+';color:#1d2b45">'+(c.att?c.att:'')+'</span><span style="width:'+(c.ok/n*100)+'%;background:'+GRN+'">'+(c.ok?c.ok:'')+'</span><span style="width:'+(c.none/n*100)+'%;background:#c9d0d8;color:#475467">'+(c.none?c.none:'')+'</span></div>';
 return '<div class="card cvc"><div class="ch"><div><h3>Better 100 coverage of the biggest tNPS drags'+inf('How many of the top five irritants by impact on tNPS are in Better 100, and their health.')+'</h3><div class="cs">Top '+n+' irritants by impact on tNPS</div></div></div>'+bar+'<div class="vbn"><span style="color:'+RED+'">&#9679;</span> At risk &nbsp; <span style="color:'+AMB+'">&#9679;</span> Needs attention &nbsp; <span style="color:#c9d0d8">&#9679;</span> Not started</div><div class="ai" style="margin-top:10px">'+SPK+'<div><b>AI commentary</b><br>'+inprog+' of the top '+n+' irritants are in progress, but '+c.risk+' are at risk. '+(c.none?'One has not been started and may need an owner.':'All have an owner.')+'</div></div></div>'}
function buildCx(){RS.cxr='d';
 var s1=noteCards('Top 3 customer experience changes',[
  {t:'Claims journey tNPS is below target',s:'Respondents rate the claims journey lower than the previous period, and detractors mostly cite claim turnaround.',ev:['tNPS 26 &middot; <span class="up">&#9660; 7 pts vs target</span>','Detractors 22% &middot; mostly claim turnaround'],l:'View evidence in Deep Dive',go:gSV(0)},
  {t:'Login problems are driving detractor comments',s:'Customers who mention login problems rate the experience well below average, and the topic is rising across signals.',ev:['1.1K mentions &middot; <span class="up">&#9650; 20%</span> &middot; Mostly negative','Impact on tNPS <span class="up">-1.2 pts</span>'],l:'View evidence in Deep Dive',go:gDD(2)},
  {t:'Positive feedback about navigation increased',s:'More customers commented positively on finding and completing tasks in the app and website.',ev:['1.8K mentions &middot; <span class="upg">&#9650; 23%</span> &middot; Mostly positive','Digital tNPS 42 &middot; <span class="upg">&#9650; 3 pts</span>'],l:'View evidence in Deep Dive',go:gDD(8)}],
  'Highlights reflect key changes in what customers say and score, over the last 7 days, based on volume, change in volume, sentiment shift and impact on tNPS.');
 var kc=[
  kcol({n:'tNPS',tip:'Transactional NPS from touchpoint surveys.',sub:'Customer Recommendation',why:'Shows how willing customers are to recommend Manulife after a touchpoint.',v:'34',dl:dl('&#9650;','3 pts',true,P7),id:'c1',lt:'Touchpoints',li:[['&bull; Call center','28 <span class="upg">&#9650; 4 pts</span>'],['&bull; Claims','26 <span class="up">&#9660; 1 pt</span>'],['&bull; CWS','32 <span class="upg">&#9650; 2 pts</span>']]}),
  kcol({n:'Survey Responses',tip:'Survey responses received in the period.',sub:'Voice of the customer',why:'Shows how much customer scoring is behind the numbers, so you know how far to trust them.',v:'11,690',dl:dl('&#9650;','18%',true,P7),id:'c4',lt:'Responses by touchpoint',li:[['&bull; Claims','2,100'],['&bull; CWS','1,870'],['&bull; Call Center','1,640']]}),
  kcol({n:'Detractor Share',tip:'Share of survey respondents who scored 0 to 6.',sub:'Customers least likely to recommend',why:'Shows how many customers are unhappy enough to be at risk of leaving or complaining.',v:'15%',dl:dl('&#9650;','2 pts',false,P7),id:'c3',lt:'Top detractor topics',li:[['&bull; Delayed claims','24%'],['&bull; Status updates','16%'],['&bull; Login problems','12%']]}),
  kcol({n:'NSS',tip:'Net Sentiment Score: % positive minus % negative comments.',sub:'Customer satisfaction',why:'Shows the balance of positive and negative things customers say.',v:'68',dl:dl('&#9660;','2 pts',false,P7),id:'c2',lt:'Top irritants',li:[['&bull; Claims turnaround',''],['&bull; Policy servicing requests',''],['&bull; Agent communication','']]})];
 var rows=CXT.map(function(r,i){return {i:i,r:r,gap:r[1]-r[2]}}).sort(function(a,b){return a.gap-b.gap});
 var tb='<div class="card" style="margin-top:14px"><div class="ch"><div><h3>Touchpoint performance'+inf('tNPS by touchpoint against target, furthest below target first')+'</h3><div class="cs">tNPS against target by touchpoint, furthest below target first.</div></div>'+lnk('Explore survey in Deep Dive','data-go="dd" data-m="svy" data-tp="0"')+'</div><div class="tw"><table><thead><tr><th>Touchpoint</th><th>tNPS</th><th>vs. target</th><th>Responses</th><th>Detractors</th><th>Top irritant</th><th></th></tr></thead><tbody>';
 rows.forEach(function(o){var r=o.r,g=o.gap;tb+='<tr><td><b>'+r[0]+'</b></td><td>'+r[1]+' <span class="'+(r[3]>=0?'upg':'up')+'">('+(r[3]>=0?'&#9650; ':'&#9660; ')+Math.abs(r[3])+' pt'+(Math.abs(r[3])===1?'':'s')+')</span></td><td><span class="gap '+(g>=0?'upg':'up')+'">'+(g>=0?'+':'')+g+'</span> <span class="mut">(target '+r[2]+')</span></td><td>'+nf(r[4])+'</td><td>'+r[5]+'%</td><td>'+r[6]+'</td><td>'+lnk('Explore touchpoint',gSV(o.i))+'</td></tr>'});
 tb+='</tbody></table></div><div class="lgd"><span><i class="dot" style="background:#00a758"></i>At or above target</span><span><i class="dot" style="background:#c8372d"></i>Below target</span></div></div>';
 var s2=kmCard(kc,'<div class="kc pend" aria-label="rNPS, coming soon"><h4>rNPS <span class="sbadge">Coming soon</span></h4><div class="mut">Relationship recommendation</div><p class="w"><b>Why it matters</b> - Will show how willing customers are to recommend Manulife overall, not just after one touchpoint.</p><div class="kv">&ndash;</div><div class="dl">Not available yet</div><div style="height:44px"></div><b style="font-size:11px">Planned</b><ul><li><span>Shown here once relationship survey data is available</span></li></ul></div>')+tb;
 var s3='<div class="cxg"><div class="card b100" id="xb100"></div><div class="cxr">'+irritantsCard()+coverageCard()+'</div></div>';
 var s4='<div class="s2c">'+cxMixCard()+scoreCard()+'</div><div class="s2c">'+trendCard()+reasonsCard()+'</div>'+commentsBand();
 q('#v-cx').innerHTML=sec(1,'What is changing in the customer experience?',s1,'summary customer')+sec(2,'How are touchpoints performing?',s2,'customer operations')+sec(3,'Which irritants should we act on?',s3,'actions')+sec(4,'What are customers telling us?',s4,'customer')+'<div class="note" style="text-align:center">Illustrative data only. Customer Experience view proposed from the Generic layout. Touchpoint values are placeholders and will not tie to the Deep Dive placeholders.</div>';
 root.querySelectorAll('#v-cx > .sec').forEach(function(section){section.setAttribute('data-dashboard-pinned','cx')});
 spark('#c1',[30,31,32,33,33,34,34],GRN);spark('#c2',[72,70,66,64,66,70,68],RED);spark('#c3',[11,12,12,13,14,14,15],RED);spark('#c4',[9900,10050,10210,10090,10380,10620,10540,10700,11010,11140,11380,11690],GRN);
 fillTrend();fillReasons();syncX()}
function syncX(){var x=q('#xb100'),s=q('#b100');if(x&&s){x.innerHTML=s.innerHTML.split(' id="').join(' data-x="')}}

function buildOps(){
 var s1=noteCards('Top 3 operational changes',[
  {t:'Repeat contacts about claim status are rising',s:'Customers are calling back for updates on existing claims, which adds avoidable repeat contacts.',ev:['1.2K calls &middot; <span class="up">&#9650; 24%</span> vs prior 7 days','Repeat contact rate 18% &middot; <span class="up">&#9650; 2 pts</span>'],l:'View evidence in Deep Dive',go:gTD(1,0)},
  {t:'Hotline wait times increased',s:'Long queue times and dropped calls are lengthening calls and generating call-backs.',ev:['2.4K calls &middot; <span class="up">&#9650; 16%</span> vs prior 7 days','AHT 7m 21s on this topic &middot; <span class="up">&#9650; 6%</span>'],l:'View evidence in Deep Dive',go:gTD(3,0)},
  {t:'More customers are switching from digital to the call centre',s:'A growing share of customers who start online are calling after a failed attempt, led by login problems.',ev:['24,150 customers switching &middot; <span class="up">&#9650; 11%</span>','Call Center switch rate 32% &middot; <span class="up">&#9650; 31%</span>'],l:'View evidence in Customer Journeys',go:'data-go="cj"'}],
  'Highlights reflect key operational changes over the last 7 days, based on call volume, change in volume, handling time and repeat contacts.');
 var kc=[
  kcol({n:'Call Volume',tip:'Number of calls received in the period.',sub:'Assisted service demand',why:'Shows how many customers are contacting the call centre and whether demand is growing.',v:'14,824',dl:dl('&#9650;','12%',false,P7),id:'o1',lt:'Top call drivers',li:[['&bull; Delayed claims','2,860'],['&bull; Hotline wait','2,365'],['&bull; Login problems','2,090']]}),
  kcol({n:'AHT',tip:'Average handling time: the average time an agent spends on a customer interaction.',sub:'Handling efficiency',why:'Shows how long agents spend on each interaction, which drives capacity and cost to serve.',v:'6m 42s',dl:dl('&#9660;','5%',true,P7),id:'o2',lt:'Longest by topic',li:[['&bull; Documents','8m 35s'],['&bull; Premium notices','7m 58s'],['&bull; Hotline wait','7m 21s']]}),
  kcol({n:'Complaints Volume',tip:'Number of complaints formally raised.',sub:'Customer Complaints',why:'Shows the volume of customer issues formally raised and can help indicate areas of friction.',v:'1,245',dl:dl('&#9650;','12%',false,P7),id:'o3',lt:'Top Complaints',li:[['&bull; Claims delays','472'],['&bull; Authentication issues','349'],['&bull; Billing &amp; payment','198']]}),
  kcol({n:'Repeat Contact Rate',tip:'Share of customers who contact again about the same issue.',sub:'Avoidable demand',why:'Shows how often customers have to contact again about the same issue, a sign the first contact did not resolve it.',v:'18%',dl:dl('&#9650;','2 pts',false,P7),id:'o4',lt:'Top repeat contact topics',li:[['&bull; Status updates','31%'],['&bull; Delayed claims','27%'],['&bull; Documents','19%']]})];
 var s2=kmCard(kc,'');
 var CD=[[0,'Delayed claims','Claims',2860,31,-72,'5m 30s',309],[3,'Hotline wait','Service',2365,16,-60,'7m 21s',220],[1,'Status updates','Claims',1155,24,-54,'6m 07s',101],[2,'Login problems','Access',2090,19,-49,'6m 44s',173],[5,'Documents','Policy',935,11,-28,'8m 35s',56]];
 var tb='<div class="card"><div class="ch"><div><h3>Top call drivers'+inf('The topics generating the most negative calls, from call transcripts')+'</h3><div class="cs">Call topics with the most negative sentiment, with handling time and complaints.</div></div>'+lnk('Explore calls in Deep Dive','data-go="dd" data-m="td" data-t="0" data-k="0"')+'</div><div class="tw"><table><thead><tr><th>Topic</th><th>Calls</th><th>Trend</th><th>NSS</th><th>AHT</th><th>Complaints</th><th></th></tr></thead><tbody>';
 CD.forEach(function(r){tb+='<tr><td><b>'+r[1]+'</b> <span class="mut">('+r[2]+')</span></td><td>'+nf(r[3])+'</td><td class="up">&#9650; '+r[4]+'%</td><td class="up">'+r[5]+'</td><td>'+r[6]+'</td><td>'+r[7]+'</td><td>'+lnk('Explore topic',gTD(r[0],0))+'</td></tr>'});
 tb+='</tbody></table></div></div>';
 var cso='<div class="cso"><h3 style="font-size:13px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1d2b45" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5l2-2v6h-6l2.2-2.2A6 6 0 0 0 6 12M20 12a8 8 0 0 1-14 5l-2 2v-6h6l-2.2 2.2A6 6 0 0 0 18 12"/></svg>Channel Switch Overview</h3><div class="mut" style="margin-top:2px">How customers move from non-assisted to assisted channels.</div><div class="it"><span class="ic" style="background:#1a6fd1"></span><div><span class="mut">Total customers switching</span><b class="n">24,150</b><span class="up">&#9650; 11%</span> <span class="mut">vs. prior 7 days</span></div></div><div class="it"><span class="ic" style="background:#e8553d"></span><div><span class="mut">CWS (Switch Rate)</span><b class="n">24%</b><span class="up">&#9660; 14%</span> <span class="mut">vs. prior 7 days</span></div></div><div class="it"><span class="ic" style="background:#1a1ab5"></span><div><span class="mut">Call Center (Switch Rate)</span><b class="n">32%</b><span class="up">&#9650; 31%</span> <span class="mut">vs. prior 7 days</span></div></div>'+lnk('Explore Channel switching','data-go="cj"')+'</div>';
 var s3='<div class="t2">'+tb+cso+'</div>';
 var ex=D.examples.risk.slice(0,3).map(function(e){return {e:e,s:'risk'}}).concat(D.examples.att.slice(0,2).map(function(e){return {e:e,s:'att'}}));
 var own='<div class="card"><div class="ch"><div><h3>Operational irritants in progress'+inf('Irritants being worked on, with the owning team and their health')+'</h3><div class="cs">Irritants that need operational support, at risk first.</div></div>'+lnk('View all in Action IQ','data-go="ai"')+'</div>';
 ex.forEach(function(o){own+='<div class="ownr"><div><b>'+o.e[0]+'</b><small>'+o.e[1]+' &middot; '+o.e[2]+' &middot; '+o.e[3]+' days in progress</small></div><span class="pl" style="background:'+STAT[o.s].c+'">'+STAT[o.s].n+'</span></div>'});
 own+='<div class="vbn" style="margin-top:8px">'+D.health.risk+' at risk and '+D.health.att+' need attention across the '+D.inProgress+' irritants in progress.</div></div>';
 var s4='<div class="t2 ops-focus">'+own+rtiles([
  {t:'Deep Dive',d:'Explore call topics, handling time and supporting feedback.',bg:'#bfe3cf',ic:IC_DD,l:'Explore Deep dive',go:gTD(0,0)},
  {t:'Action IQ',d:'Review irritants and the improvement status for your team.',bg:'#cfc9f0',ic:IC_AI,l:'Explore Action IQ',go:'data-go="ai"'},
  {t:'Customer Journeys',d:'See where friction creates repeat contacts and channel switching.',bg:'#f6cfcf',ic:IC_CJ,l:'Explore Customer journeys',go:'data-go="cj"'},
  {t:'Ask VOICE AI',d:'Get answers to your questions about the data on our AI assistant',bg:'#fbe3b4',ic:IC_CH,l:'Explore AI Assistant',go:gTOAST('The AI assistant is not part of this concept yet.')}],true,true)+'</div>';
 q('#v-ops').innerHTML=sec(1,'What is changing in operations?',s1,'summary operations')+sec(2,'How are operations performing?',s2,'operations')+sec(3,'Where is demand coming from?',s3,'operations customer')+sec(4,'What should I focus on?',s4,'actions')+'<div class="note" style="text-align:center">Illustrative data only. Operations view proposed from the Generic layout. Call topic figures follow the Deep Dive placeholders for calls.</div>';
 spark('#o1',[13200,13350,13500,13700,14100,14500,14824],RED);spark('#o2',[430,425,420,415,410,405,402],GRN);spark('#o3',[1120,1140,1160,1190,1180,1220,1245],RED);spark('#o4',[15,15,16,16,17,17,18],RED)}

function setRole(r,persist){if(!ROLES[r]){return}RS.role=r;var R=ROLES[r];
 ['gen','lead','cx','ops'].forEach(function(k){var e=q('#v-'+k);if(e){e.hidden=(k!==r)}});
 if(!RS.built[r]){if(r==='gen'){buildGen()}else if(r==='cx'){buildCx()}else if(r==='ops'){buildOps()}RS.built[r]=1}
 var b=q('#hrole');b.textContent=R.n;b.className='role '+R.cls;b.hidden=false;q('#hsub').innerHTML=R.sub;q('#rcur').textContent=R.cur;
 root.querySelectorAll('[data-role]').forEach(function(c){c.setAttribute('aria-pressed',c.getAttribute('data-role')===r?'true':'false')});
 applyDashboardInterests();if(persist){saveCustomization()}}
root.addEventListener('click',function(e){var c=e.target.closest('[data-role]');if(c){setRole(c.getAttribute('data-role'),true);return}
 var z=e.target.closest('[data-cxr]');if(z){RS.cxr=z.getAttribute('data-cxr');fillReasons();return}
 var xb=e.target.closest('#xb100');if(xb){var bt=e.target.closest('button');if(bt){var ff=bt.getAttribute('data-f')||bt.getAttribute('data-s');if(ff&&STAT[ff]){ST.f=ff;render()}}return}
 var f=e.target.closest('[data-rf]');if(f){var t=q('#rtags');t.hidden=!t.hidden;f.setAttribute('aria-expanded',t.hidden?'false':'true')}});
root.addEventListener('change',function(e){if(e.target.id==='cxsel'){fillTrend()}else if(e.target.id==='kpsel'){renderProp(e.target.value);var s2=q('#kpsel');if(s2){s2.focus()}}});
setRole(customization?customization.role:'lead',false);

/* ---------- locked signal tiles on role views ---------- */
root.addEventListener('click',function(e){var t=e.target.closest('[data-lock]');if(t&&window.VOICE_SHELL){window.VOICE_SHELL.toast(t.getAttribute('title')||'Signals cannot be selected on role views.')}});
/* ---------- links to the other pages ---------- */
root.addEventListener('click',function(e){
  var g=e.target.closest('[data-go]');if(!g){return}
  e.preventDefault();
  var go=g.getAttribute('data-go'),S=window.VOICE_SHELL;if(!S){return}
  if(go==='toast'){S.toast(g.getAttribute('data-msg')||'Not part of this concept yet.');return}
  if(go==='dd'){
    var t=g.getAttribute('data-t'),m=g.getAttribute('data-m');
    var method,args,dd=window.VOICE_DD;
    if(m==='fb'){var jj=g.getAttribute('data-j');method='fb';args=[parseInt(t,10),parseInt(g.getAttribute('data-k'),10),(jj===null||jj==='')?undefined:parseInt(jj,10),'dash']}
    else if(m==='td'){method='td';args=[parseInt(t,10),parseInt(g.getAttribute('data-k'),10),'dash']}
    else if(m==='svy'){method='survey';args=[parseInt(g.getAttribute('data-tp'),10)]}
    else if(t!==null&&t!==''){method='open';args=[parseInt(t,10),-1]}
    if(method){
      if(dd&&typeof dd[method]==='function'){dd[method].apply(dd,args)}
      else if(S.go){S.go('dd',{method:method,args:args});return}
    }
    S.go('dd');return;
  }
  if(go==='ai'&&window.VOICE_AI){window.VOICE_AI.open({})}
  if(go==='cj'&&window.VOICE_CJ){window.VOICE_CJ.reset()}
  S.go(go);
});
render();
})();
