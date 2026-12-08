(function(){
var main='voice_main.html';
var pages={wl:'welcome',dash:'dashboard',dd:'deep_dive',topics:'topic_explorer',ai:'action_iq',cj:'customer_journeys',prod:'product',lb:'leaderboard'};
var token=(location.search.match(/[?&]voice-nav=([^&]*)/)||[])[1]||'';
var timer;
function toast(message){var node=document.getElementById('toast');if(!node){return}node.textContent=message;node.hidden=false;clearTimeout(timer);timer=setTimeout(function(){node.hidden=true},2600)}
window.VOICE_SHELL={go:function(page,deepDiveRoute){
 if(!pages[page]){return}
 if(page==='dd'&&deepDiveRoute){
  try{sessionStorage.setItem('voice.deep-dive.route',JSON.stringify(deepDiveRoute))}
  catch(e){toast('The selected issue could not be opened in Deep Dive.');return}
 }
 if(page==='topics'&&deepDiveRoute){
  try{sessionStorage.setItem('voice.topic-explorer.return',JSON.stringify(deepDiveRoute))}
  catch(e){toast('The selected issue could not be opened in Deep Dive.');return}
 }
 window.top.location.href=main+'#'+pages[page];
},toast:toast};
document.addEventListener('click',function(event){if(event.target.closest('[data-medallia]')){toast('The Medallia link will be added here. It will open for users who already have Medallia access.')}});
function reportHeight(){var body=document.body,doc=document.documentElement;if(!body||!doc){return}var height=Math.max(body.scrollHeight,body.offsetHeight,doc.scrollHeight,doc.offsetHeight);window.parent.postMessage({type:'voice:resize',token:token,height:height},'*')}
window.VOICE_SHELL.modal=function(open){window.parent.postMessage({type:'voice:modal',token:token,open:!!open},'*')};
function observeHeight(){reportHeight();if(window.ResizeObserver){var observer=new ResizeObserver(reportHeight);observer.observe(document.documentElement);observer.observe(document.body)}window.addEventListener('load',reportHeight);window.addEventListener('resize',reportHeight)}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',observeHeight)}else{observeHeight()}
})();
