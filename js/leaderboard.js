
(function(){
var root=document.getElementById('vlb');if(!root){return}
function q(s){return root.querySelector(s)}
function qa(s){return root.querySelectorAll(s)}
var MK=[{k:'JP',n:'Japan',c:'#00a758',N:140,S:1},{k:'SG',n:'Singapore',c:'#1d2b45',N:86,S:.85},{k:'HK',n:'Hong Kong',c:'#ee6c5c',N:62,S:.7},{k:'PH',n:'Philippines',c:'#f5a623',N:44,S:.55}];
var MONTHS=['Jan-26','Feb-26','Mar-26','Apr-26','May-26','Jun-26','Jul-26','Aug-26','Sep-26','Oct-26'];
var PERIODS=[['ytd','Current year',0],['6m','Last 6 months',4],['3m','Last 3 months',7],['1m','Last month',9]];
var LINEC='#2b6cb0';
function nf(n){var t=String(Math.round(Math.abs(n))),o='',i;for(i=0;i<t.length;i++){if(i>0&&(t.length-i)%3===0){o+=','}o+=t.charAt(i)}return (n<0?'-':'')+o}
function pc(n,d){return (Math.round(n*Math.pow(10,d))/Math.pow(10,d)).toFixed(d)}
function hash(a,b,c){var x=Math.imul(a+1,374761393)^Math.imul(b+7,668265263)^Math.imul(c+13,2147483647);x=Math.imul(x^(x>>>13),1274126177);x^=x>>>16;return (x>>>0)/4294967296}
var NAMES={
 JP:[['Akiko','Keigo','Hiroshi','Yuki','Haruka','Takumi','Sakura','Ren','Mio','Daichi','Aya','Kenji','Emi','Shota','Nana','Ryo','Misaki','Taro','Hana','Kaito','Rina','Sota','Yui','Itsuki','Mei','Daiki','Chihiro','Naoki','Ayaka','Tomoya'],['Nakamura','Sato','Tanaka','Suzuki','Takahashi','Ito','Watanabe','Yamamoto','Kobayashi','Kato','Yoshida','Yamada','Sasaki','Matsumoto','Inoue','Kimura','Hayashi','Shimizu','Saito','Mori','Ikeda','Hashimoto','Ogawa','Fujita','Okada','Goto','Hasegawa','Murakami','Kondo','Ishikawa']],
 SG:[['Wei Ling','Jun Hao','Siti','Priya','Kumar','Mei Xin','Aaron','Nurul','Rajesh','Li Ting','Marcus','Farah','Daniel','Shu Min','Arjun','Hui Ling','Ivan','Aisha','Zhi Wei','Deepa','Hafiz','Jia Yi','Ravi','Sarah'],['Tan','Lim','Lee','Ng','Ong','Wong','Koh','Chua','Teo','Goh','Singh','Kumar','Rahman','Ismail','Nair','Pillai','Chew','Yeo','Sim','Ho']],
 HK:[['Ka Ming','Wing Yee','Chun Kit','Hoi Ting','Siu Fung','Tsz Hin','Yan Yan','Man Ho','Pui Shan','Kwok Wai','Sze Wai','Ho Yin','Mei Kei','Chi Keung','Lok Yi','Wai Lun','Hiu Tung','Ying Ying'],['Chan','Cheung','Leung','Wong','Lau','Ng','Yip','Fung','Ma','Chow','Tse','Poon','Lam','Ho','Kwok','Cheng','Yeung','Mak']],
 PH:[['Maria','Jose','Angelica','Miguel','Camille','Paolo','Bea','Rafael','Kristine','Carlo','Patricia','Gabriel','Janelle','Mark','Trisha','Nico','Andrea','John Paul','Katrina','Joaquin','Divine','Rhea'],['Santos','Reyes','Cruz','Bautista','Garcia','Mendoza','Torres','Flores','Dela Cruz','Ramos','Aquino','Castillo','Villanueva','Navarro','Salazar','Domingo','Fernandez','Padilla','Lopez','Soriano']]
};
var BLOCK=['Kristine Teo','Akiko Nakamura','Christine Poh','Ryan Zhang','Keigo Sato','Felicia Lee Fengting','Thea Li','Allison Gai','Aimee Jian','George Deng','Jani Massoud','Kenneth Chan','Tommy Lo','Ankit Garg','Ting Chiu'];
function genName(mk,i,used){var F=NAMES[mk][0],L=NAMES[mk][1],a=i%F.length,b=(i*7+Math.floor(i/F.length)*3)%L.length,tries=0,nm=F[a]+' '+L[b];
 while(used[nm]&&tries<600){tries++;b=(b+1)%L.length;if(tries%L.length===0){a=(a+1)%F.length}nm=F[a]+' '+L[b]}
 used[nm]=1;return nm}
/* ---------- illustrative data: visits per user per month ---------- */
var USERS=[];
function build(){MK.forEach(function(m,mi){var n=m.N,used={},list=[],i,mo;BLOCK.forEach(function(b){used[b]=1});
 for(i=0;i<n;i++){var T=Math.max(1,Math.round(300*m.S*Math.pow((n-i)/n,2.7)));
  var am=Math.max(1,Math.min(10,Math.min(T,Math.round(1+9*Math.pow(T/(300*m.S),.4)))));
  var pri=[];for(mo=0;mo<10;mo++){pri.push([hash(mi,i,mo)+(9-mo)*.07,mo])}pri.sort(function(a,b){return a[0]-b[0]});
  var act=pri.slice(0,am).map(function(x){return x[1]}),w=[],ws=0,j;
  for(j=0;j<act.length;j++){var wv=(.4+hash(mi,i,act[j]+50)*1.2)*(.5+act[j]*.1);w.push(wv);ws+=wv}
  var vis=[0,0,0,0,0,0,0,0,0,0],raw=[],tot=0;
  for(j=0;j<act.length;j++){var r=T*w[j]/ws;var fl=Math.max(1,Math.floor(r));raw.push([r-Math.floor(r),j]);vis[act[j]]=fl;tot+=fl}
  raw.sort(function(a,b){return b[0]-a[0]});var k=0;
  while(tot<T){vis[act[raw[k%raw.length][1]]]++;tot++;k++}
  k=0;while(tot>T){var jj=act[raw[raw.length-1-(k%raw.length)][1]];if(vis[jj]>1){vis[jj]--;tot--}k++;if(k>5000){break}}
  list.push({mk:m.k,n:genName(m.k,i,used),v:vis})}
 list.forEach(function(u){USERS.push(u)})})}
build();
var MKI={};MK.forEach(function(m,i){MKI[m.k]=i});
/* ---------- state ---------- */
var S={per:'ytd',mk:'all'};
function m0(){for(var i=0;i<PERIODS.length;i++){if(PERIODS[i][0]===S.per){return PERIODS[i][2]}}return 0}
function sel(){return MK.filter(function(m){return S.mk==='all'||S.mk===m.k})}
function inMk(u){return S.mk==='all'||u.mk===S.mk}
function pv(u){var s=0,i;for(i=m0();i<10;i++){s+=u.v[i]}return s}
function model(){var a=m0(),us=USERS.filter(inMk).map(function(u){return {n:u.n,mk:u.mk,t:pv(u),v:u.v}}).filter(function(u){return u.t>0});
 us.sort(function(x,y){return y.t-x.t||(x.n<y.n?-1:1)});
 var months=[],i;for(i=a;i<10;i++){var row={m:MONTHS[i],by:{},tot:0};MK.forEach(function(mm){var c=0;USERS.forEach(function(u){if(u.mk===mm.k&&u.v[i]>0){c++}});row.by[mm.k]=c;if(S.mk==='all'||S.mk===mm.k){row.tot+=c}});months.push(row)}
 var tv=0;us.forEach(function(u){tv+=u.t});
 var byMk={};MK.forEach(function(m){byMk[m.k]=USERS.filter(function(u){return u.mk===m.k}).map(function(u){return {n:u.n,mk:u.mk,t:pv(u)}}).filter(function(u){return u.t>0}).sort(function(x,y){return y.t-x.t||(x.n<y.n?-1:1)})});
 var allv=0,mkv={};MK.forEach(function(m){var s=0;byMk[m.k].forEach(function(u){s+=u.t});mkv[m.k]=s;allv+=s});
 return {users:us,visits:tv,months:months,byMk:byMk,mkv:mkv,allv:allv}}
/* ---------- render ---------- */
function ico(p){return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none">'+p+'</svg>'}
function nice(max){var c=[10,20,25,50,100,200,250,500,1000],i;for(i=0;i<c.length;i++){if(max/c[i]<=4){return c[i]}}return 1000}
function chart(M){var ms=sel(),W=700,H=292,L=44,R=690,Tp=22,B=236,n=M.months.length,mx=0;M.months.forEach(function(r){if(r.tot>mx){mx=r.tot}});if(mx<1){mx=1}
 var st=nice(mx*1.12),ymax=Math.ceil(mx*1.12/st)*st;function Y(v){return B-v/ymax*(B-Tp)}
 var bw=(R-L)/n,bwd=Math.min(58,bw*.58);
 var s='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Monthly active users, stacked by market, with the total as a line">';
 for(var v=0;v<=ymax;v+=st){var y=Y(v);s+='<line x1="'+L+'" x2="'+R+'" y1="'+y+'" y2="'+y+'" stroke="#e4e7ec"/><text x="'+(L-6)+'" y="'+(y+3)+'" text-anchor="end" font-size="10" fill="#667085">'+v+'</text>'}
 var pts=[];
 M.months.forEach(function(r,i){var cx=L+i*bw+bw/2,x=cx-bwd/2,acc=0;
  ms.forEach(function(m){var c=r.by[m.k];if(c>0){var y0=Y(acc),y1=Y(acc+c);s+='<rect x="'+x.toFixed(1)+'" y="'+y1.toFixed(1)+'" width="'+bwd.toFixed(1)+'" height="'+(y0-y1).toFixed(1)+'" fill="'+m.c+'" data-mk="'+m.k+'" data-v="'+c+'"><title>'+r.m+', '+m.n+': '+c+' active users</title></rect>'}acc+=c});
  s+='<text x="'+cx.toFixed(1)+'" y="'+(B+16)+'" text-anchor="middle" font-size="10" fill="#667085">'+r.m+'</text>';pts.push([cx,Y(r.tot),r.tot,r.m])});
 s+='<polyline fill="none" stroke="'+LINEC+'" stroke-width="2.2" points="'+pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')+'"/>';
 pts.forEach(function(p){s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="4" fill="'+LINEC+'" stroke="#fff" stroke-width="1.5" data-tot="'+p[2]+'"><title>'+p[3]+': '+p[2]+' active users in total</title></circle><text x="'+p[0].toFixed(1)+'" y="'+(p[1]-9).toFixed(1)+'" text-anchor="middle" font-size="10" font-weight="700" fill="#1d2b45">'+p[2]+'</text>'});
 s+='</svg>';
 var tb='<table class="sr"><caption>Monthly active users by market</caption><thead><tr><th>Month</th>'+ms.map(function(m){return '<th>'+m.n+'</th>'}).join('')+'<th>Total</th></tr></thead><tbody>'+M.months.map(function(r){return '<tr><td>'+r.m+'</td>'+ms.map(function(m){return '<td>'+r.by[m.k]+'</td>'}).join('')+'<td>'+r.tot+'</td></tr>'}).join('')+'</tbody></table>';
 var lg='<div class="lgd">'+ms.map(function(m){return '<span><i class="dot" style="background:'+m.c+'"></i>'+m.n+'</span>'}).join('')+'<span><i class="dot ln" style="background:'+LINEC+'"></i>Active users</span></div>';
 return s+tb+lg}
function kpis(M){var u=M.users.length,tv=M.visits,top=null,ms=sel(),sh='';
 if(S.mk==='all'){var best=null;MK.forEach(function(m){if(!best||M.mkv[m.k]>M.mkv[best.k]){best=m}});top=['Top market by visits',best.n,M.allv?pc(M.mkv[best.k]/M.allv*100,0)+'% of Asia visits':'']}
 else{var mm=ms[0];top=['Share of Asia visits',M.allv?pc(M.mkv[mm.k]/M.allv*100,0)+'%':'0%',mm.n+' in the selected period']}
 function t(l,v,s,tip){return '<div class="stt"><small>'+l+(tip?' <span class="i" tabindex="0" title="'+tip+'" aria-label="'+tip+'">i</span>':'')+'</small><b>'+v+'</b><span>'+s+'</span></div>'}
 var pl='';PERIODS.forEach(function(p){if(p[0]===S.per){pl=p[1].toLowerCase()}});
 return t('Active users',nf(u),'Unique users with at least one visit, '+pl,'Proposed definition: a user with at least one visit to VOICE in the period. To be confirmed with the Global team.')+t('Total visits',nf(tv),'Across the markets shown','Proposed definition: the number of times a user opened VOICE in the period. To be confirmed with the Global team.')+t('Visits per active user',u?pc(tv/u,1):'0.0','Average over the period')+t(top[0],top[1],top[2])}
function listHtml(id,title,sub,users,col,tag){var mx=users.length?users[0].t:1,rows=users.map(function(u,i){var m=MK[MKI[u.mk]],w=Math.max(3,Math.round(u.t/mx*100));return '<li><span class="nm"><b>'+(i+1)+'</b><span>'+u.n+(tag?' <em class="tg" style="border-color:'+m.c+'">'+m.k+'</em>':'')+'</span></span><span class="bw"><i style="width:'+w+'%;background:'+m.c+'"></i></span><span class="vc">'+nf(u.t)+'</span></li>'}).join('');
 return '<section class="lcol" aria-labelledby="lh-'+id+'"><h4 id="lh-'+id+'"><i style="background:'+col+'"></i>'+title+'</h4><div class="lsub">'+sub+'</div><div class="lhd"><span>User Name</span><span>Visit Count</span></div><ol class="lst" tabindex="0" role="region" aria-label="'+title+': most active users, scrollable">'+(rows||'<li class="none">No visits in this period.</li>')+'</ol></section>'}
function lists(M){var ms=sel(),h='';
 if(S.mk==='all'){h+=listHtml('asia','Asia total',nf(M.users.length)+' active users across the four markets',M.users,'#1d2b45',true);
  ms.forEach(function(m){h+=listHtml(m.k,m.n,nf(M.byMk[m.k].length)+' active users',M.byMk[m.k],m.c,false)})}
 else{var m1=ms[0];h+=listHtml(m1.k,m1.n,nf(M.byMk[m1.k].length)+' active users',M.byMk[m1.k],m1.c,false)}
 return h}
function paint(){var M=model();q('#lbKpi').innerHTML=kpis(M);q('#lbChart').innerHTML=chart(M);q('#lbLists').innerHTML=lists(M);q('#lbLists').setAttribute('data-n',S.mk==='all'?'5':'1');
 var def=(S.per==='ytd'&&S.mk==='all');q('#lbReset').disabled=def;q('#lbSel').value=S.mk;q('#lbPer').value=S.per;
 var pn='';PERIODS.forEach(function(p){if(p[0]===S.per){pn=p[1]}});q('#lbNote').textContent='Showing '+(S.mk==='all'?'all four markets':sel()[0].n)+', '+pn.toLowerCase()+'. Data through Oct 2026.'}
root.addEventListener('change',function(e){if(e.target.id==='lbPer'){S.per=e.target.value;paint()}else if(e.target.id==='lbSel'){S.mk=e.target.value;paint()}});
root.addEventListener('click',function(e){var r=e.target.closest('#lbReset');if(r&&!r.disabled){S.per='ytd';S.mk='all';paint();try{q('#lbPer').focus()}catch(x){}return}
 var t=e.target.closest('[data-lock]');if(t&&window.VOICE_SHELL){window.VOICE_SHELL.toast(t.getAttribute('title')||'Signals cannot be selected here.')}});
var opts=PERIODS.map(function(p){return '<option value="'+p[0]+'">'+p[1]+'</option>'}).join('');
var mopts='<option value="all">All four markets</option>'+MK.map(function(m){return '<option value="'+m.k+'">'+m.n+'</option>'}).join('');
var TILES=[['All Signals','26,867 signals','<path d="M4 6h16M4 12h16M4 18h16"/>'],['Call Transcripts','14,824 calls','<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'],['Survey Responses','11,690 responses','<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'],['Email Transcripts','8,643 emails','<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'],['Chat Transcripts','6,318 chats','<path d="M4 5h16v11H9l-5 4z"/>'],['App Reviews','3,215 reviews','<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>'],['Social Platforms','2,104 mentions','<circle cx="6" cy="12" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 11l8-4M8 13l8 4"/>']];
var LOCKMSG='These are the signals loaded in VOICE for the Asia markets. They cannot be selected here: the Leaderboard shows who uses VOICE, not feedback data.';
var tiles=TILES.map(function(t){return '<button type="button" class="sg lock" role="checkbox" aria-checked="true" aria-disabled="true" data-lock="1" title="'+LOCKMSG+'"><span class="sgi">'+ico(t[2])+'</span><span><b>'+t[0]+'</b><small>'+t[1]+'</small></span><i aria-hidden="true">&#10003;</i></button>'}).join('');
root.innerHTML='<div class="top"><h2>Leaderboard</h2><p>See who is using VOICE most across the Asia markets in scope.</p></div>'
 +'<div class="sig" id="lbSig" role="group" aria-label="Signals loaded in VOICE for the Asia markets. Fixed, cannot be selected">'+tiles+'</div>'
 +'<div class="signote"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#667085" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Signals loaded in VOICE for the markets in scope. They cannot be selected here.</div>'
 +'<div class="sts" id="lbKpi" aria-live="polite"></div>'
 +'<div class="card"><div class="ch"><div><h3>Active users over time<span class="i" tabindex="0" title="Bars show monthly active users for each market, stacked. The line is the total. A user is active in a month if they visited VOICE at least once." aria-label="Bars show monthly active users for each market, stacked. The line is the total. A user is active in a month if they visited VOICE at least once.">i</span></h3><div class="cs" id="lbNote"></div></div>'
 +'<div class="lbf"><label class="per">Time period <select id="lbPer" aria-label="Time period">'+opts+'</select></label><label class="per">Market <select id="lbSel" aria-label="Market">'+mopts+'</select></label><button type="button" class="ghost" id="lbReset">Reset view</button></div></div><div id="lbChart"></div></div>'
 +'<div class="card"><div class="ch"><div><h3>Most active users<span class="i" tabindex="0" title="Ranked by visit count in the selected period. The Asia total ranks users across all four markets." aria-label="Ranked by visit count in the selected period. The Asia total ranks users across all four markets.">i</span></h3><div class="cs">Who uses VOICE most: the Asia total first, then each market in scope. Scroll a list to see more users.</div></div></div><div class="lgrid" id="lbLists"></div><div class="note">Illustrative data only. User names and visit counts are fictional placeholders. Markets in scope: Japan, Singapore, Hong Kong and the Philippines.</div></div>';
paint();
window.VOICE_LB={model:function(){return model()},state:function(){return {per:S.per,mk:S.mk}},users:function(){return USERS.length}};
})();

