
(function(){
var root=document.getElementById('vai');if(!root){return}
var DT=window.VOICE_DATA;if(!DT){return}
function q(s){return root.querySelector(s)}
var SEVC={Critical:'#c8372d',High:'#f08a24',Medium:'#f5c15b',Low:'#00a758'};
var SEVT={Critical:'#fff',High:'#fff',Medium:'#5c4300',Low:'#fff'};
var SEVO=['Critical','High','Medium','Low'];
var TODAY=new Date(2026,9,28);
var NM=['Calls','Survey','Email','Chat','App','Social'];
var STL={none:['Not started','#98a2b3'],risk:['At risk','#c8372d'],att:['Needs attention','#f5a623'],ok:['On track','#00a758'],done:['Completed','#0b6a3b']};
var MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function nf(n){var t=String(Math.abs(Math.round(n))),o='',i;for(i=0;i<t.length;i++){if(i>0&&(t.length-i)%3===0){o+=','}o+=t.charAt(i)}return (n<0?'-':'')+o}
function fp(v){return (v>0?'+':(v<0?'-':''))+Math.abs(v).toFixed(1)}
function sgn(v){return (v>0?'+':'')+v}
function cl(v,a,b){return Math.max(a,Math.min(b,v))}
function dstr(iso){var p=iso.split('-');return parseInt(p[2],10)+' '+MONTHS[parseInt(p[1],10)-1]+' '+p[0]}
function dparse(iso){var p=iso.split('-');return new Date(parseInt(p[0],10),parseInt(p[1],10)-1,parseInt(p[2],10))}
var XI='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#c8372d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 12h7M12.5 8.5L16 12l-3.5 3.5"/></svg>';
var SPK='<svg width="18" height="18" viewBox="0 0 24 24" fill="#1d2b45" aria-hidden="true"><path d="M12 2l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/></svg>';
var IC={all:'<path d="M4 6h16M4 12h16M4 18h16"/>',0:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',1:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',2:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',3:'<path d="M4 5h16v11H9l-5 4z"/>',4:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',5:'<circle cx="6" cy="12" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 11l8-4M8 13l8 4"/>'};
function ico(k,sz){return '<svg viewBox="0 0 24 24" width="'+sz+'" height="'+sz+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none">'+IC[k]+'</svg>'}
function info(t){return '<span class="i" tabindex="0" title="'+t+'" aria-label="'+t+'">i</span>'}
function lnk(txt,attrs){return '<button type="button" class="lk" '+attrs+'>'+XI+txt+'</button>'}

/* ---------- reference data (illustrative) ---------- */
var TILES=[['Call Transcripts','14,824 signals',0],['Survey Responses','11,690 responses',1],['Email Transcripts','8,643 emails',2],['Chat Transcripts','6,318 chats',3],['App Reviews','3,215 reviews',4],['Social Platforms','2,104 mentions',5]];
var SEVCAT=[['Critical','High','Medium','Medium'],['Medium','High','Medium'],['High','High','Medium'],['Medium','Medium','High'],['Medium','High','High'],['Medium','Critical','Low'],['Medium','Medium','High'],['Medium','Medium','Medium'],['Low','Medium','Low'],['Low','Low','Low'],['High','Critical','High']];
var SEVBASE={Critical:88,High:70,Medium:50,Low:26};
var SEVOVR={'0-0':92,'5-1':85,'10-1':87};
var OWNERS=['Claims Ops','Claims CX','Digital','Contact Centre','Billing Ops','Policy Servicing','Distribution','Product & Benefits','Unassigned'];
var OWNL1={Claims:'Claims Ops',Access:'Digital',Service:'Contact Centre',Billing:'Billing Ops',Policy:'Policy Servicing',Advisor:'Distribution',Dental:'Product & Benefits',Digital:'Digital',Onboarding:'Policy Servicing',Product:'Product & Benefits'};
var OWNO={'0-1':'Claims CX','1-0':'Claims CX','1-1':'Claims CX'};
var JR=[['Onboarding',[9]],['Claims',[0,1]],['Policy Servicing',[5,3]],['Billing & Payments',[4]],['Surrender / Lapse',[10]],['Digital (App)',[2,8]],['Advice & Cover',[6,7]]];
var JC=[['Call',0],['Email',2],['Survey',1],['Chat',3],['Complaints',-1]];
var SEED={
'0-0':[['Add a document checklist to the claim acknowledgement','Claims Ops','2026-10-10','done'],['Pilot proactive status SMS for pending documents','Claims CX','2026-11-20','prog'],['Review approval hand-offs with Underwriting','Claims Ops','2026-11-06','open'],['Set a 5-day turnaround alert in the claims queue','Claims Ops','2026-12-04','open']],
'0-1':[['Send an automatic update after submission','Claims CX','2026-10-19','open'],['Publish a claim status script for agents','Claims Ops','2026-10-02','done'],['Review repeat-call volume weekly','Claims Ops','2026-11-13','open'],['Update the website promise on turnaround time','Claims CX','2026-09-25','done']],
'0-2':[['Align the promised turnaround with actual performance','Claims Ops','2026-11-27','open'],['Add an expected completion date to the claim confirmation','Claims CX','2026-10-23','done']],
'1-0':[['Show claim status stages in the app','Digital','2026-12-11','open'],['Add a status lookup to CWS','Digital','2026-11-30','open'],['Explain each stage on the status page','Claims CX','2026-11-12','open']],
'1-1':[['Create one status source for all channels','Claims Ops','2026-12-18','open'],['Agent refresher on status wording','Contact Centre','2026-10-30','done'],['Audit channel answers monthly','Claims CX','2026-11-27','open']],
'2-0':[['Fix password reset link expiry','Digital','2026-10-21','prog'],['Add reset help to the login page','Digital','2026-11-18','open'],['Review reset failure logs weekly','Digital','2026-10-09','done']],
'2-1':[['Check SMS provider delivery rates','Digital','2026-11-04','open']],
'3-0':[['Add overflow agents at peak hours','Contact Centre','2026-11-10','open'],['Publish a live wait-time message','Contact Centre','2026-10-16','done'],['Review the staffing forecast','Contact Centre','2026-11-24','open']],
'3-1':[['Reduce transfers with skills-based routing','Contact Centre','2026-12-02','open']],
'3-2':[['Track call-back completion daily','Contact Centre','2026-11-06','open'],['Introduce a call-back guarantee','Contact Centre','2026-10-14','done']],
'4-0':[['Simplify the premium notice wording','Billing Ops','2026-10-14','done'],['Add a summary box to the notice','Billing Ops','2026-10-12','done'],['Test the new notice with 500 customers','Billing Ops','2026-09-30','done']],
'5-0':[['Track document delivery status','Policy Servicing','2026-11-26','open'],['Digitise policy pack delivery','Policy Servicing','2026-10-15','done']],
'5-1':[['Add a name check before printing','Policy Servicing','2026-10-26','open'],['Report misprint cases to Compliance','Policy Servicing','2026-10-07','done']],
'7-2':[['Add the waiting period to the benefit summary','Product & Benefits','2026-11-16','open']],
'8-1':[['Fix the upload crash on Android','Digital','2026-12-09','open'],['Add an upload progress bar','Digital','2026-10-02','done']],
'9-0':[['Send a welcome pack tracking link','Policy Servicing','2026-09-18','done']],
'10-1':[['Review the product disclosure wording','Product & Benefits','2026-11-30','open']]
};
var DEFS=[['iq','Irritant IQ score','A prioritisation measure used to rank customer irritants. Irritant IQ score = Average severity x Volume factor. Critical irritants rank first whatever their volume.'],['vol','Volume','Number of customer records (calls, survey comments, emails, chats, reviews and posts) associated with an irritant in the selected signals.'],['sev','Severity','Classification of an irritant by assessed severity: Critical, High, Medium or Low. The score beside it is the average severity score from 0 to 100.'],['imp','Impact on tNPS','How much people who mention an irritant pull the overall tNPS down compared with the average. Survey only. Same calculation as Medallia Impact to NPS.'],['nss','NSS','Net Sentiment Score: % positive minus % negative comments about the irritant, from -100 to +100.'],['lvl','Topic levels','Level 1 and Level 2 are topics. Level 2 topics are the dots on the Deep Dive quadrant map. Level 3 is the irritant, the lowest unit, where owners and actions sit.']];
var ACT={},OWN={},ASEQ=100;
/* ---------- action model and "Add an action" form ---------- */
var ATYPES=['Process change','Digital or system fix','Communication and training','Policy or product change','Monitoring and reporting','Other'];
var LEADS=[['u2w','Under 2 weeks',14],['2-4w','2 to 4 weeks',28],['1-3m','1 to 3 months',90],['3-6m','3 to 6 months',180],['6m+','Over 6 months',270]];
var EFFS=[['Low','Low: a small change, one team'],['Medium','Medium: needs more than one team'],['High','High: a system, policy or vendor change']];
var IMPS=['Low','Medium','High'];
var EFL={Low:'2-4w',Medium:'1-3m',High:'3-6m'};
var AF_ORDER=['afirr','aftitle','aftype','afeff','aflead','afdue','afown'];
var AF_LABEL={afirr:'Linked irritant',aftitle:'Action title',aftype:'Action type',afeff:'Difficulty',aflead:'Lead time',afdue:'Target date',afown:'Owner'};
function esc(s){return String(s).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;').split('"').join('&quot;')}
function p2(n){return (n<10?'0':'')+n}
function iso(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function guessType(t){var s=t.toLowerCase();if(/review|audit|track|check|report|monitor/.test(s)){return ATYPES[4]}if(/wording|script|refresher|brief|train|message|send|publish|explain|notice|sms/.test(s)){return ATYPES[2]}if(/pricing|product|disclosure|policy|promise|waiting period|guarantee/.test(s)){return ATYPES[3]}if(/fix|add|show|create|simplify|digitis|upload|status|reset|progress|lookup|alert|source|provider|crash/.test(s)){return ATYPES[1]}return ATYPES[0]}
function guessEffort(t){var s=t.toLowerCase();if(/wording|script|publish|message|refresher|review|audit|check|summary|track|report|notice|brief/.test(s)){return 'Low'}if(/digitis|routing|single|create one|align|source|android|crash|guarantee|overflow|staffing/.test(s)){return 'High'}return 'Medium'}
function irrCat(id){var p=id.split('-');return SEVCAT[parseInt(p[0],10)][parseInt(p[1],10)]}
function irrName(id){var p=id.split('-');return DT.SUB[parseInt(p[0],10)][parseInt(p[1],10)][0]}
function ownerOfId(id){var t=parseInt(id.split('-')[0],10),l1=DT.T[t].split(' → ')[0];return OWN[id]||OWNO[id]||OWNL1[l1]||'Unassigned'}
function leadLabel(k){for(var i=0;i<LEADS.length;i++){if(LEADS[i][0]===k){return LEADS[i][1]}}return ''}
function suggestDue(k){for(var i=0;i<LEADS.length;i++){if(LEADS[i][0]===k){return iso(new Date(TODAY.getTime()+LEADS[i][2]*86400000))}}return ''}
Object.keys(SEED).forEach(function(k){ACT[k]=SEED[k].map(function(a,i){var ef=guessEffort(a[0]);return {id:k+'#'+i,title:a[0],owner:a[1],due:a[2],st:a[3],type:guessType(a[0]),sev:irrCat(k),eff:ef,lead:EFL[ef],imp:'',det:'',sup:'',meas:''}})});
function initForm(id){AS.af={irr:id,title:'',det:'',type:'',sev:irrCat(id),imp:'',eff:'',lead:'',due:'',own:ownerOfId(id),sup:'',meas:'',sevManual:false,ownManual:false,dueManual:false};AS.msgLink=null}
function lvlLine(id){var t=parseInt(id.split('-')[0],10),p=DT.T[t].split(' → ');return 'Level 2 topic: '+p[0]+' › '+p[1]+' &middot; Irritant severity: '+irrCat(id)+((GRP&&GRP[t])?' &middot; On the quadrant map: '+GRP[t].label:'')}
function irrOpts(sel){var h='';DT.T.forEach(function(n,t){var p=n.split(' → ');h+='<optgroup label="'+p[0]+' › '+p[1]+' (Level 2 topic)">';DT.SUB[t].forEach(function(s,j){var id=t+'-'+j;h+='<option value="'+id+'"'+(id===sel?' selected':'')+'>'+s[0]+'</option>'});h+='</optgroup>'});return h}
function selOpts(list,cur,ph){var h=ph?'<option value=""'+(cur===''?' selected':'')+'>'+ph+'</option>':'';list.forEach(function(o){var v=(typeof o==='string')?o:o[0],l=(typeof o==='string')?o:o[1];h+='<option value="'+v+'"'+(cur===v?' selected':'')+'>'+l+'</option>'});return h}
function fld(id,label,req,ctrl,hint){return '<div class="af-f"><label for="'+id+'">'+label+(req?' <span class="af-req" aria-hidden="true">*</span>':'')+'</label>'+ctrl+'<small class="af-h" id="'+id+'_h">'+(hint||'')+'</small><small class="af-e" id="'+id+'_e"></small></div>'}
function dueHint(){var f=AS.af,s=suggestDue(f.lead);if(!f.lead){return 'Choose a lead time to get a suggested date.'}return 'Suggested from the lead time: '+dstr(s)+((f.dueManual&&f.due!==s)?' <button type="button" class="lk2" data-a="afsug">Use suggested date</button>':'')}
function rForm(){if(!AS.af){initForm(AS.cur)}var f=AS.af;var owners=OWNERS.filter(function(o){return o!=='Unassigned'});
 var h='<div class="card af"><div class="ch"><div><h3>Add an action'+info('Record what will be done about an irritant, who owns it and how hard it is. Fields marked * are required.')+'</h3><div class="cs">Describe the action, who owns it and how much effort it needs. Fields marked <span class="af-req">*</span> are required.</div></div></div>';
 h+='<form id="aform" novalidate aria-label="Add an action"><div class="af-sum" id="af_sum" role="alert"></div>';
 h+='<div class="af-g1">'+fld('afirr','Linked irritant',true,'<select id="afirr" aria-required="true" aria-describedby="afirr_h afirr_e">'+irrOpts(f.irr)+'</select>',lvlLine(f.irr)+(f.irr===AS.cur?' &middot; This irritant':''))+'</div>';
 h+='<div class="af-g1">'+fld('aftitle','Action title',true,'<input id="aftitle" type="text" maxlength="140" value="'+esc(f.title)+'" placeholder="What needs to happen?" aria-required="true" aria-describedby="aftitle_e">','')+'</div>';
 h+='<div class="af-g1">'+fld('afdet','Details',false,'<textarea id="afdet" rows="3" maxlength="500" placeholder="Anything the owner needs to know: scope, systems or customers affected">'+esc(f.det)+'</textarea>','Optional')+'</div>';
 h+='<div class="af-g3">'+fld('aftype','Action type',true,'<select id="aftype" aria-required="true" aria-describedby="aftype_e">'+selOpts(ATYPES,f.type,'Select a type')+'</select>','')
  +fld('afsev','Severity',false,'<select id="afsev" aria-describedby="afsev_h">'+selOpts(['Critical','High','Medium','Low'],f.sev)+'</select>','Starts as the irritant severity, change it if this action targets a smaller or bigger problem')
  +fld('afimp','Expected impact',false,'<select id="afimp" aria-describedby="afimp_h">'+selOpts(IMPS,f.imp,'Not sure yet')+'</select>','How much it should reduce the irritant')+'</div>';
 h+='<div class="af-g3">'+fld('afeff','Difficulty',true,'<select id="afeff" aria-required="true" aria-describedby="afeff_e">'+selOpts(EFFS,f.eff,'Select difficulty')+'</select>','')
  +fld('aflead','Lead time',true,'<select id="aflead" aria-required="true" aria-describedby="aflead_e">'+selOpts(LEADS.map(function(l){return [l[0],l[1]]}),f.lead,'Select lead time')+'</select>','')
  +fld('afdue','Target date',true,'<input id="afdue" type="date" min="'+iso(TODAY)+'" value="'+esc(f.due)+'" aria-required="true" aria-describedby="afdue_h afdue_e">',dueHint())+'</div>';
 h+='<div class="af-g2">'+fld('afown','Owner',true,'<select id="afown" aria-required="true" aria-describedby="afown_e">'+selOpts(owners,f.own,'Select an owner')+'</select>','')
  +fld('afsup','Other teams involved',false,'<input id="afsup" type="text" maxlength="120" value="'+esc(f.sup)+'" placeholder="For example IT, Compliance" aria-describedby="afsup_h">','Optional, separate teams with commas')+'</div>';
 h+='<div class="af-g1">'+fld('afmeas','Success measure',false,'<input id="afmeas" type="text" maxlength="140" value="'+esc(f.meas)+'" placeholder="For example, irritant volume down 20% in 90 days" aria-describedby="afmeas_h">','Optional, how you will know it worked')+'</div>';
 h+='<div class="af-act"><button type="submit" class="cta">Add action</button><button type="button" class="ghost" data-a="afclear">Clear form</button></div><div class="amsg" id="amsg" role="status" aria-live="polite">'+AS.msg+(AS.msgLink?' <button type="button" class="lk" data-a="open" data-v="'+AS.msgLink+'">Open '+esc(irrName(AS.msgLink))+'</button>':'')+'</div></form></div>';
 return h}
function rActRows(A){return A.map(function(x){var od=x.st!=='done'&&(dparse(x.due)-TODAY)<0;var sub=[x.type||'',x.imp?'Expected impact '+x.imp:''].filter(Boolean).join(' &middot; ');var more=[];if(x.det){more.push(esc(x.det.length>90?x.det.slice(0,90)+'...':x.det))}if(x.meas){more.push('Measure: '+esc(x.meas))}if(x.sup){more.push('With '+esc(x.sup))}
  return '<tr><td><b>'+esc(x.title)+'</b>'+(sub?'<div class="atm">'+sub+'</div>':'')+(more.length?'<div class="atm">'+more.join(' &middot; ')+'</div>':'')+'</td><td>'+esc(x.owner)+'</td><td>'+(x.sev?sevPill(x.sev):'')+'</td><td>'+(x.eff?x.eff+' difficulty':'')+'<div class="atm">'+leadLabel(x.lead)+'</div></td><td'+(od?' class="neg"':'')+'>'+dstr(x.due)+(od?' (overdue)':'')+'</td><td><span class="pl" style="background:'+(x.st==='done'?'#0b6a3b':(x.st==='prog'?'#2b6cb0':'#98a2b3'))+'">'+(x.st==='done'?'Done':(x.st==='prog'?'In progress':'Open'))+'</span></td><td class="ar"><button type="button" class="ghost" data-a="adone" data-v="'+x.id+'">'+(x.st==='done'?'Reopen':'Mark done')+'</button> <button type="button" class="ghost" data-a="adel" data-v="'+x.id+'" aria-label="Remove action">Remove</button></td></tr>'}).join('')}
function setErr(id,msg){var e=q('#'+id+'_e'),c=q('#'+id);if(e){e.textContent=msg||''}if(c){if(msg){c.setAttribute('aria-invalid','true')}else{c.removeAttribute('aria-invalid')}}}
function validateForm(){var f=AS.af,E={};
 if(!f.irr){E.afirr='Choose the irritant this action is linked to.'}
 if(f.title.trim().length<5){E.aftitle='Enter an action title of at least 5 characters.'}
 if(!f.type){E.aftype='Choose the type of action.'}
 if(!f.eff){E.afeff='Choose how difficult this is to deliver.'}
 if(!f.lead){E.aflead='Choose the lead time.'}
 if(!f.own){E.afown='Choose an owner.'}
 if(!f.due){E.afdue='Choose a target date.'}else if(f.due<iso(TODAY)){E.afdue='Choose a target date from today onwards.'}
 return E}
function showErrs(E){var bad=[];AF_ORDER.forEach(function(id){setErr(id,E[id]||'');if(E[id]){bad.push(id)}});var s=q('#af_sum');if(s){s.textContent=bad.length?'Fix '+bad.length+' field'+(bad.length===1?'':'s')+' to add the action: '+bad.map(function(id){return AF_LABEL[id]}).join(', ')+'.':''}
 if(bad.length){var c=q('#'+bad[0]);if(c){try{c.focus()}catch(x){}}}return bad.length===0}
function submitForm(){var E=validateForm();if(!showErrs(E)){return}var f=AS.af,id=f.irr;
 (ACT[id]=ACT[id]||[]).push({id:id+'#n'+(ASEQ++),title:f.title.trim(),owner:f.own,due:f.due,st:'open',type:f.type,sev:f.sev,eff:f.eff,lead:f.lead,imp:f.imp,det:f.det.trim(),sup:f.sup.trim(),meas:f.meas.trim()});
 var link=(id!==AS.cur)?id:null,cur=AS.cur;initForm(cur);AS.msg='Action added to "'+irrName(id)+'".';AS.msgLink=link;render()}
function upLevel(){var e=q('#afirr_h');if(e){e.innerHTML=lvlLine(AS.af.irr)+(AS.af.irr===AS.cur?' &middot; This irritant':'')}}
function upDueHint(){var e=q('#afdue_h');if(e){e.innerHTML=dueHint()}}
function onForm(e){var el=e.target,id=el.id;if(!AS.af||!/^af(irr|title|det|type|sev|imp|eff|lead|due|own|sup|meas)$/.test(id)){return}var f=AS.af,v=el.value;
 if(id==='afirr'){f.irr=v;if(!f.sevManual){f.sev=irrCat(v);var s=q('#afsev');if(s){s.value=f.sev}}if(!f.ownManual){f.own=ownerOfId(v);var o=q('#afown');if(o){o.value=f.own}}upLevel()}
 else if(id==='aftitle'){f.title=v}else if(id==='afdet'){f.det=v}else if(id==='aftype'){f.type=v}
 else if(id==='afsev'){f.sev=v;f.sevManual=true}else if(id==='afimp'){f.imp=v}else if(id==='afeff'){f.eff=v}
 else if(id==='aflead'){f.lead=v;if(!f.dueManual){f.due=v?suggestDue(v):'';var d=q('#afdue');if(d){d.value=f.due}}upDueHint()}
 else if(id==='afdue'){f.due=v;f.dueManual=true;upDueHint()}
 else if(id==='afown'){f.own=v;f.ownManual=true}else if(id==='afsup'){f.sup=v}else if(id==='afmeas'){f.meas=v}
 if(el.getAttribute('aria-invalid')==='true'){setErr(id,'')}}

var AS={sel:[1,1,1,1,1,1],view:'map',l1:'all',t2:-1,sev:'all',own:'all',st:'all',jf:-1,q:'',pick:null,page:'ov',cur:null,from:null,all:false,per:'6m',dec:true,ex:{},defs:{},msg:'',form:false};
var CACHE={},GRP=null;

/* ---------- irritants ---------- */
function compute(){var key=AS.sel.join('');if(CACHE[key]){return CACHE[key]}
 var ids=[];AS.sel.forEach(function(x,k){if(x){ids.push(k)}});if(!ids.length){ids=[0,1,2,3,4,5]}
 var L=[],t;
 for(t=0;t<DT.T.length;t++){(function(t){var p=DT.T[t].split(' → ');var nsum=0,nw=0,tw=0;ids.forEach(function(k){var n=DT.n(t,k);nsum+=n;nw+=DT.nss(t,k)*n;tw+=DT.trend(t,k)*n});var imp=DT.imp(t);
  DT.SUB[t].forEach(function(s,j){var vol=Math.round(nsum*s[1]/100);if(vol<10){return}var cat=SEVCAT[t][j];var jit=((t*7+j*5)%9)-4;var sev=SEVOVR[t+'-'+j]||(SEVBASE[cat]+jit);
   L.push({id:t+'-'+j,t:t,j:j,l1:p[0],l2:p[1],l3:s[0],share:s[1],vol:vol,nss:nsum?cl(Math.round(nw/nsum)+[-8,-2,5,9][j%4],-100,100):0,tr:nsum?Math.round(tw/nsum)+[8,2,-6,-10][j%4]:0,imp:imp===null?null:imp*s[1]/100,cat:cat,sev:sev})})})(t)}
 var vs=L.map(function(r){return r.vol}).sort(function(a,b){return a-b});
 L.forEach(function(r){var below=0;vs.forEach(function(v){if(v<r.vol){below++}});r.pct=L.length>1?below/(L.length-1):1;r.vf=r.cat==='Critical'?1:(r.pct>=.7?1:(r.pct>=.3?.75:.5));r.score=Math.round(r.sev*r.vf*10)/10});
 CACHE[key]=L;return L}
function getOwner(r){return OWN[r.id]||OWNO[r.id]||OWNL1[r.l1]||'Unassigned'}
function actInfo(id){var A=ACT[id]||[];var open=0,done=0,worst='ok';A.forEach(function(a){if(a.st==='done'){done++}else{open++;var d=(dparse(a.due)-TODAY)/86400000;if(d<0){worst='risk'}else if(d<=14&&worst!=='risk'){worst='att'}}});
 return {open:open,done:done,total:A.length,st:!A.length?'none':(!open?'done':worst)}}
function findI(id){var r=null;compute().forEach(function(x){if(x.id===id){r=x}});return r}
function filtered(){return compute().filter(function(r){
 if(AS.l1!=='all'&&r.l1!==AS.l1){return false}
 if(AS.t2>=0&&r.t!==AS.t2){return false}
 if(AS.sev!=='all'&&r.cat!==AS.sev){return false}
 if(AS.own!=='all'&&getOwner(r)!==AS.own){return false}
 if(AS.st!=='all'&&actInfo(r.id).st!==AS.st){return false}
 if(AS.jf>=0&&JR[AS.jf][1].indexOf(r.t)<0){return false}
 return true}).sort(function(a,b){return b.score-a.score})}
function sevPill(c){return '<span class="pl" style="background:'+SEVC[c]+';color:'+SEVT[c]+'">'+c+'</span>'}
function stPill(s){return '<span class="pl" style="background:'+STL[s][1]+'">'+STL[s][0]+'</span>'}
function trTxt(v){return '<span class="'+(v>0?'neg':(v<0?'pos':'mut'))+'">'+(v>0?'&#9650; ':(v<0?'&#9660; ':'&#9644; '))+Math.abs(v)+'%</span>'}
function impTxt(v){return v===null?'<span class="mut">n/a</span>':'<span class="'+(v<0?'neg':'pos')+'">'+fp(v)+'</span>'}
function nssTxt(v){return '<span class="'+(v<0?'neg':'pos')+'">'+sgn(v)+'</span>'}
function actTxt(i){return i.total?(i.open+' open'+(i.done?' &middot; '+i.done+' done':'')):'<span class="mut">No actions</span>'}
function grpChip(t){var g=GRP&&GRP[t];if(!g){return ''}return '<span class="gc" style="border-color:'+g.color+';color:'+g.color+'" title="Where this Level 2 topic sits on the Deep Dive quadrant map">'+g.label+'</span>'}
function l2Link(r){return '<button type="button" class="l2k" data-a="qd" data-v="'+r.t+'" title="Open this Level 2 topic on the Deep Dive quadrant map">Level 2 topic: '+r.l1+' &rsaquo; '+r.l2+'</button>'}

/* ---------- sections ---------- */
function rTiles(){var all=AS.sel.every(function(x){return x});var h='<button type="button" class="sg'+(all?' on':'')+'" role="checkbox" aria-checked="'+all+'" data-a="sig" data-v="all"><span class="sgi">'+ico('all',18)+'</span><span><b>All Signals</b><small>26,867 signals</small></span><i class="ck">'+(all?'&#10003;':'')+'</i></button>';
 TILES.forEach(function(t){var on=AS.sel[t[2]]&&!all?true:false;if(all){on=true}h+='<button type="button" class="sg'+(on?' on':'')+'" role="checkbox" aria-checked="'+on+'" data-a="sig" data-v="'+t[2]+'"><span class="sgi">'+ico(t[2],18)+'</span><span><b>'+t[0]+'</b><small>'+t[1]+'</small></span><i class="ck">'+(on?'&#10003;':'')+'</i></button>'});
 return '<div class="tiles" role="group" aria-label="Signals">'+h+'</div>'}
function rDecision(){var open=AS.dec;
 var h='<section class="dec" aria-labelledby="dect"><div class="dech"><div><span class="decb">Open decision</span><h3 id="dect">How irritants map to Level 2 topics</h3><div class="decs">To be agreed by Kenneth and Benita before build. Everything on this page assumes the proposal below.</div></div><button type="button" class="ghost" data-a="dec" aria-expanded="'+open+'">'+(open?'Hide details':'Show details')+'</button></div>';
 if(open){h+='<div class="hier" role="img" aria-label="Level 1 topic, then Level 2 topic, then Level 3 irritant"><div class="hb l1"><small>Level 1 topic</small><b>Claims</b><span>Theme</span></div><span class="har">&rsaquo;</span><div class="hb l2"><small>Level 2 topic</small><b>Delayed claims</b><span>A dot on the Deep Dive quadrant map</span></div><span class="har">&rsaquo;</span><div class="hb l3"><small>Level 3 irritant</small><b>Waiting on documents or approvals</b><span>Lowest unit. Owners and actions sit here</span></div></div>';
  h+='<div class="decc"><div><h4>Working assumption in this concept</h4><p>Each irritant belongs to exactly one Level 2 topic. Metrics roll up from the irritant to its Level 2 topic, so Action IQ answers "who is acting on this dot of the quadrant map?". Irritant-level volume is the topic&rsquo;s mentions times the irritant&rsquo;s share of them.</p></div><div><h4>Questions to settle</h4><ol><li><b>One-to-one or many-to-many?</b> Can one irritant, for example &ldquo;cannot log in&rdquo;, sit under several Level 2 topics?</li><li><b>Where do irritants come from?</b> A static list set by each market, or AI-generated under each Level 2 topic.</li><li><b>How are irritant measures calculated?</b> As a share of the topic&rsquo;s mentions (used here) or tagged directly.</li><li><b>Do actions change a topic&rsquo;s status?</b> For example, should an owned irritant move its topic on the quadrant map.</li></ol></div></div>'}
 return h+'</section>'}
function rFilters(){var L1=[];DT.T.forEach(function(n){var p=n.split(' → ')[0];if(L1.indexOf(p)<0){L1.push(p)}});
 function opt(v,l,c){return '<option value="'+v+'"'+(String(c)===String(v)?' selected':'')+'>'+l+'</option>'}
 var h='<div class="flt"><label>Level 1 topic<select id="fl1" aria-label="Level 1 topic">'+opt('all','All',AS.l1)+L1.map(function(x){return opt(x,x,AS.l1)}).join('')+'</select></label>';
 h+='<label>Level 2 topic<select id="ft2" aria-label="Level 2 topic">'+opt('-1','All',AS.t2)+DT.T.map(function(n,i){var p=n.split(' → ');return (AS.l1==='all'||p[0]===AS.l1)?opt(i,p[1]+' ('+p[0]+')',AS.t2):''}).join('')+'</select></label>';
 h+='<label>Severity<select id="fsev" aria-label="Severity">'+opt('all','All',AS.sev)+SEVO.map(function(x){return opt(x,x,AS.sev)}).join('')+'</select></label>';
 h+='<label>Owner<select id="fown" aria-label="Owner">'+opt('all','All',AS.own)+OWNERS.map(function(x){return opt(x,x,AS.own)}).join('')+'</select></label>';
 h+='<label>Action status<select id="fst" aria-label="Action status">'+opt('all','All',AS.st)+['risk','att','ok','done','none'].map(function(x){return opt(x,STL[x][0],AS.st)}).join('')+'</select></label>';
 var act=(AS.l1!=='all'||AS.t2>=0||AS.sev!=='all'||AS.own!=='all'||AS.st!=='all'||AS.jf>=0);
 h+='<button type="button" class="ghost" data-a="clr"'+(act?'':' disabled')+'>Clear filters</button></div>';
 var chips='';if(AS.t2>=0){var p=DT.T[AS.t2].split(' → ');chips+='<span class="fchip">Level 2 topic: '+p[0]+' &rsaquo; '+p[1]+' <button type="button" data-a="clrt" aria-label="Clear topic filter">&times;</button></span>'}
 if(AS.jf>=0){chips+='<span class="fchip">Journey: '+JR[AS.jf][0]+' <button type="button" data-a="jfx" aria-label="Clear journey filter">&times;</button></span>'}
 return h+(chips?'<div class="fchips">'+chips+'</div>':'')}
function rSummary(list){var c={all:list.length,act:0,none:0,risk:0};list.forEach(function(r){var i=actInfo(r.id);if(i.open){c.act++}if(i.st==='none'){c.none++}if(i.st==='risk'){c.risk++}});
 function tile(l,v,s,cls){return '<div class="stt '+cls+'"><small>'+l+'</small><b>'+v+'</b><span>'+s+'</span></div>'}
 return '<div class="sts">'+tile('Irritants in view',c.all,'Level 3, under the Level 2 topics shown','')+tile('With an open action',c.act,c.all?Math.round(c.act/c.all*100)+'% of irritants in view':'','')+tile('No action yet',c.none,'Need an owner and an action',c.none?'warn':'')+tile('Actions at risk',c.risk,'Open actions past their due date',c.risk?'bad':'')+'</div>'}
function niceStep(max){var c=[50,100,200,250,500,1000,2000,2500,5000];for(var i=0;i<c.length;i++){if(max/c[i]<=5){return c[i]}}return 5000}
function rMap(list){var top=list.slice(0,12);if(!top.length){return '<div class="note">No irritants match these filters.</div>'}
 var W=640,H=420,L=64,R=622,Tp=22,B=352;var mx=0;top.forEach(function(r){if(r.imp!==null&&Math.abs(r.imp)>mx){mx=Math.abs(r.imp)}});if(mx<.5){mx=.5}
 var step=mx<=1?.5:(mx<=2.5?1:(mx<=6?2:5));var lim=Math.ceil(mx*1.15/step)*step;
 var vmax=0;top.forEach(function(r){if(r.vol>vmax){vmax=r.vol}});var vs=niceStep(vmax*1.12);var ymax=Math.ceil(vmax*1.12/vs)*vs;
 function X(v){return L+((lim-v)/(2*lim))*(R-L)}function Y(v){return B-(v/ymax)*(B-Tp)}
 var sy=0,sx=0,ni=0;top.forEach(function(r){sy+=r.vol;if(r.imp!==null){sx+=r.imp;ni++}});var ay=sy/top.length,ax=ni?sx/ni:0;var xl=X(ax),yl=Y(ay);
 var s='<svg class="map" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Prioritization map of the top '+top.length+' irritants: impact on tNPS across, volume up">';
 s+='<rect x="'+L+'" y="'+Tp+'" width="'+(xl-L)+'" height="'+(yl-Tp)+'" fill="#667085" opacity=".05"/><rect x="'+xl+'" y="'+Tp+'" width="'+(R-xl)+'" height="'+(yl-Tp)+'" fill="#c8372d" opacity=".08"/><rect x="'+L+'" y="'+yl+'" width="'+(xl-L)+'" height="'+(B-yl)+'" fill="#00a758" opacity=".05"/><rect x="'+xl+'" y="'+yl+'" width="'+(R-xl)+'" height="'+(B-yl)+'" fill="#f5a623" opacity=".08"/><rect x="'+L+'" y="'+Tp+'" width="'+(R-L)+'" height="'+(B-Tp)+'" fill="none" stroke="#e4e7ec"/>';
 [lim,lim/2,0,-lim/2,-lim].forEach(function(v){var x=X(v);var lab=(v>0?'+':'')+(lim<5?v.toFixed(1):v.toFixed(0));if(Math.abs(v)<1e-9){lab='0'}s+='<line x1="'+x+'" x2="'+x+'" y1="'+Tp+'" y2="'+B+'" stroke="#e4e7ec" opacity=".6"/><text x="'+x+'" y="'+(B+15)+'" text-anchor="middle" font-size="10" fill="#667085">'+lab+'</text>'});
 for(var v=0;v<=ymax;v+=vs){var y=Y(v);s+='<line x1="'+L+'" x2="'+R+'" y1="'+y+'" y2="'+y+'" stroke="#e4e7ec" opacity=".6"/><text x="'+(L-8)+'" y="'+(y+3)+'" text-anchor="end" font-size="10" fill="#667085">'+nf(v)+'</text>'}
 s+='<text x="'+((L+R)/2)+'" y="'+(H-14)+'" text-anchor="middle" font-size="11" font-weight="600" fill="#344054">Impact on tNPS, survey (pulls tNPS down further right)</text><text transform="rotate(-90 14 '+((Tp+B)/2)+')" x="14" y="'+((Tp+B)/2)+'" text-anchor="middle" font-size="11" font-weight="600" fill="#344054">Volume (count of records)</text>';
 s+='<text x="'+(L+8)+'" y="'+(Tp+14)+'" font-size="10" font-weight="700" fill="#667085">High volume, low impact (Monitor)</text><text x="'+(R-8)+'" y="'+(Tp+14)+'" text-anchor="end" font-size="10" font-weight="700" fill="#c8372d">High volume, high impact (Act first)</text><text x="'+(L+8)+'" y="'+(B-8)+'" font-size="10" font-weight="700" fill="#0b7a43">Low volume, low impact (Low priority)</text><text x="'+(R-8)+'" y="'+(B-8)+'" text-anchor="end" font-size="10" font-weight="700" fill="#b45f06">Low volume, high impact (Investigate)</text>';
 s+='<line x1="'+xl+'" x2="'+xl+'" y1="'+Tp+'" y2="'+B+'" stroke="#475467" stroke-dasharray="4 3"/><line x1="'+L+'" x2="'+R+'" y1="'+yl+'" y2="'+yl+'" stroke="#475467" stroke-dasharray="4 3"/>';
 var pts=top.map(function(r,i){var x=r.imp===null?X(0):X(r.imp);var rad=6+Math.pow(r.score/100,1.3)*13;return {r:r,rank:i+1,x:x,y:Y(r.vol),rad:rad}});
 pts.slice().sort(function(a,b){return b.rad-a.rad}).forEach(function(o){var r=o.r;var on=(AS.pick===r.id);var hol=r.imp===null;var tt=r.l3+' ('+r.l1+' › '+r.l2+'): Irritant IQ score '+r.score.toFixed(1)+', '+nf(r.vol)+' records, Impact on tNPS '+(r.imp===null?'n/a':fp(r.imp)+' pts')+', '+r.cat;
  s+='<g class="bub" data-a="pick" data-v="'+r.id+'" tabindex="0" role="button" aria-label="'+tt+'" aria-pressed="'+on+'"><title>'+tt+'</title><circle cx="'+o.x.toFixed(1)+'" cy="'+o.y.toFixed(1)+'" r="'+o.rad.toFixed(1)+'" fill="'+(hol?'#fff':SEVC[r.cat])+'" fill-opacity=".9" stroke="'+(on?'#1d2b45':(hol?SEVC[r.cat]:'#fff'))+'" stroke-width="'+(on?3:1.5)+'"'+(hol?' stroke-dasharray="3 2"':'')+'/><text x="'+o.x.toFixed(1)+'" y="'+(o.y+3.5).toFixed(1)+'" text-anchor="middle" font-size="10" font-weight="700" fill="'+(r.cat==='Medium'?'#5c4300':'#fff')+'" pointer-events="none">'+o.rank+'</text></g>'});
 var placed=[];var lab=pts.filter(function(o){return o.rank<=3||o.r.id===AS.pick});
 lab.forEach(function(o){var txt=o.r.l3,wd=txt.length*5.3,left=(o.x+o.rad+6+wd>R-2),x=left?o.x-o.rad-5:o.x+o.rad+5,dys=[0,-13,13,-26,26,-39,39],pick=0,k;
  for(k=0;k<dys.length;k++){var y=o.y+dys[k],bx={a:left?x-wd:x,b:left?x:x+wd,c:y-9,d:y+3},hit=false;placed.forEach(function(p){if(bx.a<p.b&&bx.b>p.a&&bx.c<p.d&&bx.d>p.c){hit=true}});if(!hit){pick=dys[k];break}}
  var yy=o.y+pick;placed.push({a:left?x-wd:x,b:left?x:x+wd,c:yy-9,d:yy+3});
  s+='<text x="'+x.toFixed(1)+'" y="'+(yy+3.5).toFixed(1)+'" text-anchor="'+(left?'end':'start')+'" font-size="10" fill="#1d2b45" stroke="#fff" stroke-width="3" paint-order="stroke" pointer-events="none">'+txt+'</text>'});
 s+='</svg>';
 return s+'<div class="lgd">'+SEVO.map(function(c){return '<span><i class="dot" style="background:'+SEVC[c]+'"></i>'+c+'</span>'}).join('')+'<span class="mut">Bubble size = Irritant IQ score. Numbers match the list. Dashed lines = average of the irritants shown. Top '+top.length+' of '+list.length+' shown.</span></div>'}
function rPanel(list){var r=null;if(AS.pick){list.forEach(function(x){if(x.id===AS.pick){r=x}})}
 if(!r){return '<div class="selh">Selected irritant</div><div class="seln">Irritant name</div><div class="sel0"><svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="#d0d5dd" stroke-width="1.6" aria-hidden="true"><path d="M5 20V10M10 20V4M15 20v-8M20 20V8"/></svg><b>Select an irritant to view the details</b><span>Choose an irritant on the left to see its score, owner and actions.</span></div>'}
 var a=actInfo(r.id);function row(l,v){return '<div class="kv"><span>'+l+'</span><b>'+v+'</b></div>'}
 return '<div class="selh">Selected irritant</div><div class="seln">'+r.l3+'</div><div class="selp">'+r.l1+' &rsaquo; '+r.l2+' &rsaquo; '+r.l3+'</div><div class="lvls"><span class="lv l2">Level 2 topic</span> '+r.l2+' '+grpChip(r.t)+'<br><span class="lv l3">Level 3 irritant</span> '+r.l3+'</div>'
  +row('Irritant IQ score',r.score.toFixed(1))+row('Volume',nf(r.vol))+row('Trend (vs. prior 7 days)',trTxt(r.tr))+row('Severity',sevPill(r.cat)+' <span class="mut">'+r.sev+'</span>')+row('Impact on tNPS',impTxt(r.imp))+row('NSS',nssTxt(r.nss))+row('Owner',getOwner(r))+row('Actions',actTxt(a))
  +'<div class="pa">'+lnk('Investigate irritant','data-a="open" data-v="'+r.id+'"')+lnk('View topic on the quadrant map','data-a="qd" data-v="'+r.t+'"')+'</div>'}
function rRows(list){var rows=list;var qq=AS.q.toLowerCase();if(qq){rows=rows.filter(function(r){return (r.l3+' '+r.l2+' '+r.l1).toLowerCase().indexOf(qq)>=0})}
 var shown=(AS.all||qq)?rows:rows.slice(0,10);var h='';
 shown.forEach(function(r,i){var a=actInfo(r.id);h+='<tr class="lr" data-a="open" data-v="'+r.id+'" tabindex="0"><td><div class="irn"><b>'+(i+1)+'. '+r.l3+'</b></div>'+l2Link(r)+'</td><td>'+r.score.toFixed(1)+'</td><td>'+nf(r.vol)+'</td><td>'+trTxt(r.tr)+'</td><td>'+sevPill(r.cat)+' <span class="mut">'+r.sev+'</span></td><td>'+impTxt(r.imp)+'</td><td>'+nssTxt(r.nss)+'</td><td>'+getOwner(r)+'</td><td>'+actTxt(a)+'</td><td class="chv">&rsaquo;</td></tr>'});
 if(!shown.length){h='<tr><td colspan="10" class="mut" style="padding:12px">No irritants match.</td></tr>'}
 return {h:h,n:rows.length,shown:shown.length}}
function rList(list){var o=rRows(list);return '<div class="lsq"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#667085" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="fq" type="search" placeholder="Search irritant" aria-label="Search irritant" value="'+AS.q.split('"').join('&quot;')+'"></div><div class="tw"><table class="lt"><thead><tr><th>Irritant</th><th>Irritant IQ score</th><th>Volume</th><th>Trend <small>(vs. prior 7 days)</small></th><th>Severity</th><th>Impact on tNPS</th><th>NSS</th><th>Owner</th><th>Actions</th><th></th></tr></thead><tbody id="lbody">'+o.h+'</tbody></table></div><div class="lfoot" id="lfoot">'+lfoot(o)+'</div>'}
function lfoot(o){return '<button type="button" class="lk" data-a="seeall">'+XI+(AS.all?'Show top 10':'See all irritants')+' ('+o.n+')</button><span class="mut">Path: Level 1 topic &rsaquo; Level 2 topic (a dot on the Deep Dive quadrant map) &rsaquo; Level 3 irritant. How irritants are identified: AI groups recurring customer feedback within the L1 to L3 hierarchy.</span>'}
function rByTopic(list){var M={};list.forEach(function(r){(M[r.t]=M[r.t]||[]).push(r)});var T=Object.keys(M).map(function(k){return parseInt(k,10)});
 var ord={m:0,g:1,s:2,t:3,x:4};T.sort(function(a,b){var ga=GRP[a]?ord[GRP[a].key]:9,gb=GRP[b]?ord[GRP[b].key]:9;if(ga!==gb){return ga-gb}var na=0,nb=0;M[a].forEach(function(r){na+=r.vol});M[b].forEach(function(r){nb+=r.vol});return nb-na});
 var gaps=[];var h='';
 T.forEach(function(t){var rs=M[t].slice().sort(function(a,b){return b.score-a.score});var open=0,done=0,risk=0,none=0;rs.forEach(function(r){var i=actInfo(r.id);open+=i.open;done+=i.done;if(i.st==='risk'){risk++}if(i.st==='none'){none++}});var g=GRP[t]||{key:'x',label:'n/a',color:'#667085'};var gap=(g.key==='m'||g.key==='g')&&open===0;if(gap){gaps.push(t)}
  var vol=0;rs.forEach(function(r){vol+=r.vol});var ex=!!AS.ex[t];
  h+='<tr class="tr1"><td><button type="button" class="exb" data-a="tex" data-v="'+t+'" aria-expanded="'+ex+'">'+(ex?'&#9662;':'&#9656;')+'</button> <b>'+rs[0].l2+'</b> <span class="mut">('+rs[0].l1+')</span></td><td>'+grpChip(t)+'</td><td>'+nf(vol)+'</td><td>'+rs.length+'</td><td>'+open+'</td><td>'+done+'</td><td>'+(gap?'<span class="pl" style="background:#c8372d">No open action</span>':(risk?'<span class="pl" style="background:#c8372d">'+risk+' at risk</span>':(open?'<span class="pl" style="background:#00a758">Actions in progress</span>':(none===rs.length?'<span class="pl" style="background:#98a2b3">Not started</span>':'<span class="pl" style="background:#0b6a3b">Completed</span>'))))+'</td><td><button type="button" class="l2k" data-a="qd" data-v="'+t+'">View on map</button></td></tr>';
  if(ex){rs.forEach(function(r){var i=actInfo(r.id);h+='<tr class="tr3 lr" data-a="open" data-v="'+r.id+'" tabindex="0"><td colspan="2"><span class="lv l3">Level 3 irritant</span> '+r.l3+'</td><td>'+nf(r.vol)+'</td><td>'+sevPill(r.cat)+'</td><td colspan="2">'+actTxt(i)+'</td><td>'+stPill(i.st)+'</td><td class="chv">&rsaquo;</td></tr>'})}});
 if(!T.length){h='<tr><td colspan="8" class="mut" style="padding:12px">No irritants match these filters.</td></tr>'}
 var ban=gaps.length?'<div class="gap"><b>'+gaps.length+' topic'+(gaps.length===1?'':'s')+' flagged on the Deep Dive quadrant map have no open action:</b> '+gaps.map(function(t){var p=DT.T[t].split(' → ');return p[1]}).join(', ')+'. Irritants under them need an owner.</div>':'<div class="gap ok">Every topic flagged as a priority on the Deep Dive quadrant map has at least one open action.</div>';
 return ban+'<div class="tw"><table class="lt"><thead><tr><th>Level 2 topic</th><th>Deep Dive quadrant</th><th>Volume</th><th>Irritants (L3)</th><th>Open actions</th><th>Done</th><th>Status</th><th></th></tr></thead><tbody>'+h+'</tbody></table></div><div class="note">Level 2 topics are the dots on the Deep Dive quadrant map. Open a row to see the Level 3 irritants under it, where owners and actions sit.</div>'}
function rPrior(list){var v=AS.view;var body;
 if(v==='map'){body='<div class="aiw"><div class="mapc">'+rMap(list)+'</div><div class="selc">'+rPanel(list)+'</div></div>'}else if(v==='list'){body=rList(list)}else{body=rByTopic(list)}
 return '<div class="card"><div class="ch"><div><h3>Irritant prioritization'+info('Top irritants by priority, based on customer impact. The Irritant IQ score combines average severity and volume.')+'</h3><div class="cs">Top irritants by priority based on customer impact</div></div><div class="seg" role="group" aria-label="View">'+[['map','Prioritization map'],['list','Irritant list'],['topic','By topic']].map(function(x){return '<button type="button" data-a="view" data-v="'+x[0]+'" aria-pressed="'+(v===x[0])+'">'+x[1]+'</button>'}).join('')+'</div></div>'+body+'</div>'}
function rTrend(list){var cnt={Critical:0,High:0,Medium:0,Low:0},tw={Critical:0,High:0,Medium:0,Low:0},tot=0,sevw=0;list.forEach(function(r){cnt[r.cat]+=r.vol;tw[r.cat]+=r.tr*r.vol;tot+=r.vol;sevw+=r.sev*r.vol});
 var tiles=SEVO.map(function(c){var t=cnt[c]?Math.round(tw[c]/cnt[c]):0;return '<div class="svt"><span class="svd" style="background:'+SEVC[c]+'"></span><div><b>'+c+'</b><strong>'+nf(cnt[c])+'</strong><small>Records</small><small>'+trTxt(t)+' vs. prior 7 days</small></div></div>'}).join('');
 var n=AS.per==='6m'?6:12;var SH=[.74,.7,.79,.83,.9,.97,.93,.88,.92,.97,1.03,1.08];var SV=[.97,.99,.96,1.0,1.02,1.0,.99,1.01,1.03,1.02,1.0,1.01];var avg=tot?sevw/tot:0;
 var bars=[],line=[],labs=[],i;for(i=12-n;i<12;i++){bars.push(tot*SH[i]/SH[11]);line.push(avg*SV[i]);var mi=(9-(11-i)+12)%12;labs.push(MONTHS[mi])}
 var W=520,H=250,L=44,R=500,Tp=14,B=204;var mx=0;bars.forEach(function(v){if(v>mx){mx=v}});var st=niceStep(mx*1.1);var ymax=Math.max(st,Math.ceil(mx*1.1/st)*st);var bw=(R-L)/n;
 var s='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Irritant volume by month with average severity">';
 for(var v=0;v<=ymax;v+=st){var y=B-v/ymax*(B-Tp);s+='<line x1="'+L+'" x2="'+R+'" y1="'+y+'" y2="'+y+'" stroke="#e4e7ec"/><text x="'+(L-6)+'" y="'+(y+3)+'" text-anchor="end" font-size="10" fill="#667085">'+(v>=1000?(v/1000)+'K':v)+'</text>'}
 var pts=[];bars.forEach(function(b,k){var x=L+k*bw+bw*.18,w=bw*.64,hh=b/ymax*(B-Tp);s+='<rect x="'+x.toFixed(1)+'" y="'+(B-hh).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+hh.toFixed(1)+'" fill="#ec6a58"><title>'+labs[k]+': '+nf(b)+' records</title></rect><text x="'+(x+w/2).toFixed(1)+'" y="'+(B+15)+'" text-anchor="middle" font-size="10" fill="#667085">'+labs[k]+'</text>';pts.push([(x+w/2).toFixed(1),(B-(line[k]/100)*(B-Tp)).toFixed(1)])});
 s+='<polyline fill="none" stroke="#1d2b45" stroke-width="2.2" stroke-dasharray="5 3" points="'+pts.map(function(p){return p.join(',')}).join(' ')+'"/>';pts.forEach(function(p,k){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3" fill="#1d2b45"><title>'+labs[k]+': average severity '+line[k].toFixed(0)+'</title></circle>'});
 s+='<text x="'+(R+4)+'" y="'+(Tp+4)+'" font-size="9" fill="#1d2b45">100</text><text x="'+(R+4)+'" y="'+(B+3)+'" font-size="9" fill="#1d2b45">0</text></svg>';
 return '<div class="card"><div class="ch"><div><h3>Irritant volume and severity trend'+info('Total irritant records and average severity over time, for the irritants in view.')+'</h3><div class="cs">Total irritants record and severity over time</div></div><label class="per">Time period <select id="fper" aria-label="Time period"><option value="6m"'+(AS.per==='6m'?' selected':'')+'>Last 6 months</option><option value="12m"'+(AS.per==='12m'?' selected':'')+'>Last 12 months</option></select></label></div><div class="svr">'+tiles+'</div>'+s+'<div class="lgd"><span><i class="dot" style="background:#ec6a58"></i>Irritant volume</span><span><i class="dot" style="background:#1d2b45"></i>Average severity score (0 to 100, right axis)</span></div></div>'}
function rHeat(){var M=[],mx=0;JR.forEach(function(j){var row=[];JC.forEach(function(c){var v=0;j[1].forEach(function(t){v+=c[1]>=0?DT.neg(t,c[1]):Math.round(DT.neg(t,0)*.15)});row.push(v);if(v>mx){mx=v}});M.push(row)});
 function cat(v){var f=v/mx;return f>=.7?'Critical':(f>=.4?'High':(f>=.15?'Medium':'Low'))}
 var h='<div class="hm"><div class="hr hh"><span>Journey / Channel</span>'+JC.map(function(c){return '<span>'+c[0]+'</span>'}).join('')+'</div>';
 JR.forEach(function(j,i){h+='<div class="hr'+(AS.jf===i?' on':'')+'"><button type="button" class="hl" data-a="hm" data-v="'+i+'" aria-pressed="'+(AS.jf===i)+'">'+j[0]+'</button>'+M[i].map(function(v){var c=cat(v);return '<button type="button" class="hc" data-a="hm" data-v="'+i+'" style="background:'+SEVC[c]+';color:'+SEVT[c]+'" title="'+j[0]+': '+nf(v)+' negative records, '+c+'">'+nf(v)+'</button>'}).join('')+'</div>'});
 return '<div class="card"><div class="ch"><div><h3>Journey and channel impact'+info('Where customer irritants are most concentrated. Counts are negative records. Select a journey to filter the irritants above.')+'</h3><div class="cs">Where customer irritants are most concentrated</div></div></div><div class="tw">'+h+'</div></div><div class="lgd">'+SEVO.map(function(c){return '<span><i class="dot" style="background:'+SEVC[c]+'"></i>'+c+'</span>'}).join('')+'<span class="mut">Journeys group Level 1 topics. Select a journey to filter.</span></div></div>'}
function rInsights(list){var top=list[0];if(!top){return '<div class="ins"><h3>'+SPK+'Insights from VOICE AI</h3><div class="note">No irritants match these filters.</div></div>'}
 var fast=null;list.forEach(function(r){if(!fast||r.tr>fast.tr){fast=r}});var tot=0;list.forEach(function(r){tot+=r.vol});
 var t5=list.slice(0,5),open=t5.filter(function(r){return actInfo(r.id).open>0}),none=t5.filter(function(r){return actInfo(r.id).st==='none'});
 var c3;if(none.length){c3={t:none.length+' of the top 5 irritants have no action yet',d:none.map(function(r){return r.l3}).join(', ')+(none.length===1?' has':' have')+' no owner or action. Assign an owner before the next review.',ev:'Top 5 by Irritant IQ score: '+open.length+' with open actions, '+none.length+' without',btn:lnk('Assign actions','data-a="assign" data-v="'+none[0].id+'"')}}
 else if(open.length){c3={t:'High-priority irritants still have open actions',d:open.slice(0,2).map(function(r){return r.l3}).join(' and ')+(open.length>1?' continue':' continues')+' to have open actions, making '+(open.length>1?'them':'it')+' useful to review alongside the latest irritant evidence.',ev:open[0].l3+': '+actInfo(open[0].id).open+' open &middot; '+actInfo(open[0].id).done+' done',btn:lnk('View actions','data-a="open" data-v="'+open[0].id+'"')}}
 else{c3={t:'Actions on the top irritants are complete',d:'Every action on the top 5 irritants is done. Check the latest evidence to see whether volumes have fallen.',ev:'Top 5 by Irritant IQ score: all actions done',btn:lnk('Investigate irritant','data-a="open" data-v="'+t5[0].id+'"')}}
 function card(k,n,t,d,ev,btn){return '<div class="inc"><div class="kick">'+k+'</div><div class="int"><span class="no">'+n+'</span>'+t+'</div><p>'+d+'</p><div class="ev"><b>Evidence</b>'+ev+'</div>'+btn+'</div>'}
 return '<div class="ins"><h3>'+SPK+'Insights from VOICE AI <small>(Key observations across all topics in the selected period).</small></h3><div class="ing">'
  +card('PRIORITY IRRITANT',1,top.l3+' remains the highest-ranked irritant','Under the Level 2 topic '+top.l2+' ('+top.l1+'), which sits in &ldquo;'+(GRP[top.t]?GRP[top.t].label:'n/a')+'&rdquo; on the Deep Dive quadrant map, '+top.l3+' has the highest Irritant IQ score among the irritants shown.','Irritant IQ score '+top.score.toFixed(1)+' | '+nf(top.vol)+' records | Impact on tNPS '+(top.imp===null?'n/a':fp(top.imp)+' pts'),lnk('Investigate irritant','data-a="open" data-v="'+top.id+'"'))
  +card('EMERGING RISK',2,fast.l3+' is increasing fastest','Records increased '+fast.tr+'% versus the prior period, representing '+Math.round(fast.vol/tot*100)+'% of the irritants in view.','Irritant IQ score '+fast.score.toFixed(1)+' | '+nf(fast.vol)+' records | '+fast.cat,lnk('Investigate irritant','data-a="open" data-v="'+fast.id+'"'))
  +card('ACTION FOLLOW-UP',3,c3.t,c3.d,c3.ev,c3.btn)+'</div><div class="gfoot">How topics are selected: highlights reflect key changes observed over the last 7 days, based on volume, change in volume, sentiment shift and impact on tNPS. Illustrative only.</div></div>'}
function firstS(s){var f=s.split('. ')[0];if(f.charAt(f.length-1)==='.'){f=f.slice(0,-1)}return f+'.'}
function rDefs(){return '<div class="card"><div class="ch"><div><h3>Metrics definition'+info('The key measures used in Action IQ')+'</h3><div class="cs">Understand the key measures used in Action IQ.</div></div><button type="button" class="lk" data-a="toast" data-msg="The full methodology page is not part of this concept yet.">'+XI+'View full methodology</button></div><div class="dfs">'+DEFS.map(function(d){var o=!!AS.defs[d[0]];return '<div class="df"><b>'+d[1]+'</b><p>'+(o?d[2]:firstS(d[2]))+'</p><button type="button" class="lk" data-a="dfn" data-v="'+d[0]+'" aria-expanded="'+o+'">'+XI+(o?'Show less':'Learn more')+'</button></div>'}).join('')+'</div></div>'}
function rOverview(){GRP=DT.groups();var list=filtered();
 return '<div class="top"><h2>Action IQ</h2><p>Identify, investigate and monitor the customer irritants affecting customer experience</p></div>'+rTiles()+rDecision()+'<div class="sh">Top Irritants | Actions &amp; Impact</div>'+rFilters()+rSummary(list)+rPrior(list)+'<div class="two">'+rTrend(list)+rHeat()+'</div>'+rInsights(list)+rDefs()+'<div class="note" style="text-align:center">Illustrative data only. Layout follows the XD Action IQ design, extended to tie irritants back to the Level 2 topics on the Deep Dive quadrant map. The tNPS column is replaced by Impact on tNPS, as agreed for topics.</div>'}

/* ---------- irritant detail (drill-through) ---------- */
function rDetail(){GRP=DT.groups();var r=findI(AS.cur);if(!r){AS.page='ov';return rOverview()}
 var a=actInfo(r.id),A=ACT[r.id]||[];var tid=r.t;var g=GRP[tid]||{label:'n/a',color:'#667085'};var cj=(AS.from==='cj'),pj=(AS.from==='prod');var bkl=cj?'Back to Customer Journeys':(pj?'Back to Policy & Portfolio':'Back to Action IQ');
 var sigs=[];AS.sel.forEach(function(x,k){if(x){sigs.push(k)}});var tot=0,per=[];sigs.forEach(function(k){var v=Math.round(DT.n(tid,k)*r.share/100);per.push([k,v]);tot+=v});var mxs=0;per.forEach(function(p){if(p[1]>mxs){mxs=p[1]}});
 var base=r.vol/7,ser=[],w=[];var wsum=0,i;for(i=0;i<7;i++){var wv=Math.max(.3,1+(r.tr/100)*(i-3)*1.1+.05*Math.sin(i*2.1+r.t+r.j));w.push(wv);wsum+=wv}for(i=0;i<7;i++){ser.push(Math.round(base*w[i]*7/wsum))}
 var days=['21 Oct','22 Oct','23 Oct','24 Oct','25 Oct','26 Oct','27 Oct'];var mxv=Math.max.apply(null,ser)*1.15||1;var W=440,H=170,L=44,R=420,Tp=10,B=140;function X(k){return L+k*(R-L)/6}function Y(v){return B-v/mxv*(B-Tp)}
 var ch='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Records over the last 7 days">';[0,.5,1].forEach(function(f){var y=B-f*(B-Tp);ch+='<line x1="'+L+'" x2="'+R+'" y1="'+y+'" y2="'+y+'" stroke="#e4e7ec"/><text x="'+(L-5)+'" y="'+(y+3)+'" text-anchor="end" font-size="9" fill="#667085">'+nf(Math.round(mxv*f))+'</text>'});
 days.forEach(function(d,k){ch+='<text x="'+X(k)+'" y="'+(B+15)+'" text-anchor="middle" font-size="9" fill="#667085">'+d.split(' ')[0]+'</text>'});ch+='<polyline fill="none" stroke="#ec6a58" stroke-width="2.2" points="'+ser.map(function(v,k){return X(k).toFixed(1)+','+Y(v).toFixed(1)}).join(' ')+'"/>';ser.forEach(function(v,k){ch+='<circle cx="'+X(k).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="2.8" fill="#ec6a58"><title>'+days[k]+': '+nf(v)+'</title></circle>'});ch+='</svg>';
 var fb=DT.fb(tid,r.j).slice(0,3);var fbh=fb.length?fb.map(function(c){return '<div class="fq"><div>&ldquo;'+c.text+'&rdquo;</div><div class="fm"><span class="pl" style="background:'+(c.s==='n'?'#c8372d':(c.s==='p'?'#00a758':'#f5a623'))+'">'+(c.s==='n'?'Negative':(c.s==='p'?'Positive':'Neutral'))+'</span><span class="mut">'+NM[c.k]+' &middot; '+c.when+'</span></div></div>'}).join(''):'<div class="note">No example feedback for this irritant in the concept data.</div>';
 var h='<div class="bk"><button type="button" class="lk" data-a="back">'+XI+bkl+'</button></div>';
 h+='<div class="dhd"><div><div class="crumb">'+(cj?'Customer Journeys &rsaquo; ':(pj?'Product &rsaquo; ':''))+'Action IQ &rsaquo; '+r.l1+' &rsaquo; '+r.l2+' &rsaquo; '+r.l3+'</div><h2>'+r.l3+'</h2><div class="dtags"><span class="lv l3">Level 3 irritant</span>'+sevPill(r.cat)+stPill(a.st)+'</div></div></div>';
 h+='<div class="card pth"><div class="ch"><div><h3>Where this irritant sits'+info('The irritant is the lowest unit. It belongs to a Level 2 topic, which is a dot on the Deep Dive quadrant map.')+'</h3><div class="cs">Irritants roll up to Level 2 topics, so actions here can be traced back to the quadrant map.</div></div></div><div class="hier"><div class="hb l1"><small>Level 1 topic</small><b>'+r.l1+'</b></div><span class="har">&rsaquo;</span><div class="hb l2"><small>Level 2 topic (quadrant map)</small><b>'+r.l2+'</b><span>'+grpChip(tid)+'</span></div><span class="har">&rsaquo;</span><div class="hb l3 cur"><small>Level 3 irritant</small><b>'+r.l3+'</b><span>This irritant</span></div></div><div class="pa">'+lnk('View '+r.l2+' on the quadrant map','data-a="qd" data-v="'+tid+'"')+lnk('Open Topic Discovery','data-a="tdo" data-v="'+tid+'"')+lnk('See feedback for this irritant','data-a="fbo" data-v="'+r.id+'"')+'</div><div class="decn"><b>To confirm:</b> how irritants map to Level 2 topics is a working assumption. Kenneth and Benita to agree, including whether one irritant can sit under more than one topic.</div></div>';
 h+='<div class="kpis"><div class="kp"><small>Irritant IQ score</small><b>'+r.score.toFixed(1)+'</b><span>Avg severity '+r.sev+' x volume factor '+r.vf.toFixed(2)+'</span></div><div class="kp"><small>Volume</small><b>'+nf(r.vol)+'</b><span>'+trTxt(r.tr)+' vs. prior 7 days</span></div><div class="kp"><small>Severity</small><b style="font-size:16px">'+sevPill(r.cat)+'</b><span>Average severity score '+r.sev+'</span></div><div class="kp"><small>Impact on tNPS</small><b>'+(r.imp===null?'n/a':fp(r.imp)+' pts')+'</b><span>Survey only</span></div><div class="kp"><small>NSS</small><b>'+sgn(r.nss)+'</b><span>Comment sentiment</span></div></div>';
 h+='<div class="two"><div class="card"><div class="ch"><div><h3>Records over time</h3><div class="cs">Last 7 days, selected signals</div></div></div>'+ch+'</div><div class="card"><div class="ch"><div><h3>Where it is raised</h3><div class="cs">Records by signal</div></div></div>'+per.map(function(p){return '<div class="sbr"><span class="sbn">'+ico(p[0],14)+NM[p[0]]+'</span><span class="sbb"><i style="width:'+Math.round(p[1]/(mxs||1)*100)+'%"></i></span><b>'+nf(p[1])+'</b></div>'}).join('')+'<div class="note">'+nf(tot)+' records across the selected signals. Counts are not comparable across signals: the survey is a sample, calls are close to complete.</div></div></div>';
 h+='<div class="card"><div class="ch"><div><h3>Example customer feedback'+info('A sample of the feedback behind this irritant.')+'</h3><div class="cs">The words behind the numbers.</div></div>'+lnk('See all feedback','data-a="fbo" data-v="'+r.id+'"')+'</div><div class="fqs">'+fbh+'</div></div>';
 var ownerOpts=OWNERS.map(function(o){return '<option value="'+o+'"'+(getOwner(r)===o?' selected':'')+'>'+o+'</option>'}).join('');
 h+='<div class="card acts"><div class="ch"><div><h3>Actions and owners'+info('The actions people are taking on this irritant. Add an action, assign an owner and mark it done.')+'</h3><div class="cs">'+actTxt(a)+(a.total?'':'. Add the first action to start tracking it.')+'</div></div><label class="per">Irritant owner <select id="downer" aria-label="Irritant owner">'+ownerOpts+'</select></label></div>';
 if(A.length){h+='<div class="tw"><table class="lt at"><thead><tr><th>Action</th><th>Owner</th><th>Severity</th><th>Difficulty and lead time</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>'+rActRows(A)+'</tbody></table></div>'}
 h+='</div>'+rForm();
 return h+'<div class="bk"><button type="button" class="lk" data-a="back">'+XI+'<b>&larr; '+bkl+'</b></button></div>'}
function render(){var el=q('#aipg');if(!el){return}el.innerHTML=AS.page==='d'?rDetail():rOverview();if(AS.focusForm){AS.focusForm=false;var t0=q('#aftitle');if(t0){try{t0.scrollIntoView({block:'center'})}catch(x){}t0.focus()}}}

/* ---------- events ---------- */
function toast(m){if(window.VOICE_SHELL){window.VOICE_SHELL.toast(m)}}
function goDD(){if(window.VOICE_SHELL){window.VOICE_SHELL.go('dd')}}
root.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b){return}var a=b.getAttribute('data-a'),v=b.getAttribute('data-v');
 if(a==='sig'){if(v==='all'){AS.sel=[1,1,1,1,1,1]}else{var k=parseInt(v,10),all=AS.sel.every(function(x){return x});if(all){AS.sel=[0,0,0,0,0,0];AS.sel[k]=1}else{AS.sel[k]=AS.sel[k]?0:1;if(!AS.sel.some(function(x){return x})){AS.sel=[1,1,1,1,1,1]}}}AS.pick=null}
 else if(a==='view'){AS.view=v}else if(a==='pick'){AS.pick=(AS.pick===v)?null:v}
 else if(a==='open'){AS.cur=v;AS.page='d';AS.msg='';AS.from=null;initForm(v)}
 else if(a==='back'){var fr=AS.from;AS.page='ov';AS.msg='';AS.from=null;if(fr==='cj'||fr==='prod'){render();if(window.VOICE_SHELL){window.VOICE_SHELL.go(fr)}return}}
 else if(a==='dec'){AS.dec=!AS.dec}
 else if(a==='clr'){AS.l1='all';AS.t2=-1;AS.sev='all';AS.own='all';AS.st='all';AS.jf=-1;AS.q=''}
 else if(a==='clrt'){AS.t2=-1}else if(a==='jfx'){AS.jf=-1}
 else if(a==='seeall'){AS.all=!AS.all}
 else if(a==='hm'){var jv=parseInt(v,10);AS.jf=(AS.jf===jv)?-1:jv}
 else if(a==='tex'){AS.ex[v]=!AS.ex[v]}
 else if(a==='dfn'){AS.defs[v]=!AS.defs[v]}
 else if(a==='toast'){toast(b.getAttribute('data-msg')||'Not part of this concept yet.');return}
 else if(a==='qd'){e.stopPropagation();if(window.VOICE_DD){window.VOICE_DD.quad(parseInt(v,10))}goDD();return}
 else if(a==='tdo'){if(window.VOICE_DD){window.VOICE_DD.td(parseInt(v,10),(AS.sel[0]||!AS.sel[1])?0:1,'ai')}goDD();return}
 else if(a==='fbo'){var ri=findI(v);if(ri&&window.VOICE_DD){window.VOICE_DD.fb(ri.t,-1,undefined,'ai',ri.j)}goDD();return}
 else if(a==='adone'){var A=ACT[AS.cur]||[];A.forEach(function(x){if(x.id===v){x.st=(x.st==='done')?'open':'done'}});AS.msg=''}
 else if(a==='adel'){ACT[AS.cur]=(ACT[AS.cur]||[]).filter(function(x){return x.id!==v});AS.msg=''}
 else if(a==='afclear'){initForm(AS.cur);AS.msg=''}
 else if(a==='afsug'){AS.af.due=suggestDue(AS.af.lead);AS.af.dueManual=false;var dd2=q('#afdue');if(dd2){dd2.value=AS.af.due}upDueHint();return}
 else if(a==='assign'){AS.cur=v;AS.page='d';AS.msg='';AS.from=null;initForm(v);AS.focusForm=true}
 else{return}
 render();if(a==='open'||a==='back'){try{window.scrollTo(0,0)}catch(x){}}});
root.addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' '){return}var t=e.target;if(t&&t.getAttribute&&t.getAttribute('tabindex')==='0'&&t.getAttribute('data-a')){e.preventDefault();t.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
root.addEventListener('change',function(e){var id=e.target.id,v=e.target.value;
 if(id==='fl1'){AS.l1=v;if(AS.t2>=0&&v!=='all'&&DT.T[AS.t2].split(' → ')[0]!==v){AS.t2=-1}}
 else if(id==='ft2'){AS.t2=parseInt(v,10);if(AS.t2>=0){AS.l1=DT.T[AS.t2].split(' → ')[0]}}
 else if(id==='fsev'){AS.sev=v}else if(id==='fown'){AS.own=v}else if(id==='fst'){AS.st=v}else if(id==='fper'){AS.per=v}
 else if(id==='downer'){OWN[AS.cur]=v;AS.msg='Owner updated.'}
 else{return}
 AS.pick=null;render()});
root.addEventListener('submit',function(e){if(e.target.id==='aform'){e.preventDefault();submitForm()}});
root.addEventListener('input',onForm);root.addEventListener('change',onForm);
root.addEventListener('input',function(e){if(e.target.id==='fq'){AS.q=e.target.value;var o=rRows(filtered());var b=q('#lbody'),f=q('#lfoot');if(b){b.innerHTML=o.h}if(f){f.innerHTML=lfoot(o)}}});

window.VOICE_AI={
 open:function(o){o=o||{};AS.sel=[1,1,1,1,1,1];AS.l1='all';AS.t2=-1;AS.sev='all';AS.own='all';AS.st='all';AS.jf=-1;AS.q='';AS.pick=null;AS.page='ov';AS.msg='';AS.view='map';AS.from=o.from||null;
  if(o.topic!==undefined&&o.topic>=0){AS.t2=o.topic;AS.l1=DT.T[o.topic].split(' → ')[0];AS.view='list'}
  if(o.irritant){AS.cur=o.irritant;AS.page='d';initForm(o.irritant)}render()},
 summary:function(t){var n=DT.SUB[t].length,open=0,done=0;DT.SUB[t].forEach(function(s,j){var i=actInfo(t+'-'+j);open+=i.open;done+=i.done});return {n:n,open:open,done:done,gap:open===0}},
 irritants:function(t){var save=AS.sel;AS.sel=[1,1,1,1,1,1];GRP=DT.groups();var L=compute().filter(function(r){return r.t===t}).sort(function(a,b){return b.score-a.score}).map(function(r){var i=actInfo(r.id);return {id:r.id,t:r.t,j:r.j,name:r.l3,l1:r.l1,l2:r.l2,score:r.score,vol:r.vol,cat:r.cat,owner:getOwner(r),open:i.open,done:i.done,st:i.st,imp:r.imp}});AS.sel=save;return L},
 render:render,
 state:function(){return {page:AS.page,cur:AS.cur,t2:AS.t2,view:AS.view,sel:AS.sel.slice(),from:AS.from}}
};
root.innerHTML='<div id="aipg"></div>';
render();
})();
