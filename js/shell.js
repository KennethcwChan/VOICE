(function(){
var pages=[['wl','Welcome','welcome.html'],['dash','Dashboard','dashboard.html'],['dd','Deep Dive','deep_dive.html'],['topics','Topic Explorer','topic_explorer.html',false],['ai','Action IQ','action_iq.html'],['cj','Customer Journeys','customer_journeys.html'],['prod','Policy & Portfolio','product.html'],['lb','Leaderboard','leaderboard.html']];
var nav=document.getElementById('nav');
var frame=document.getElementById('content');
var current=null,navToken=0,modalOpen=false;
window.addEventListener('message',function(event){var data=event.data;if(event.source!==frame.contentWindow||!data||data.token!==String(navToken)){return}if(data.type==='voice:modal'&&typeof data.open==='boolean'){modalOpen=data.open;if(modalOpen){frame.style.height=Math.max(320,window.innerHeight-64)+'px';window.scrollTo(0,0)}else{frame.style.height=''}return}if(data.type!=='voice:resize'||modalOpen||typeof data.height!=='number'||!Number.isFinite(data.height)){return}frame.style.height=Math.ceil(data.height)+'px'});
function route(){var slug=(location.hash||'').slice(1);var found=pages.find(function(page){return page[2]===slug+'.html'});return found?found[0]:'wl'}
function show(key,updateHash){var page=pages.find(function(item){return item[0]===key})||pages[0],navPage=page[0]==='topics'?'dd':page[0];nav.querySelectorAll('button[data-page]').forEach(function(button){if(button.getAttribute('data-page')===navPage){button.setAttribute('aria-current','page')}else{button.removeAttribute('aria-current')}});if(current!==page[0]){current=page[0];navToken++;frame.style.height='';frame.setAttribute('src',page[2]+'?voice-nav='+navToken)}if(updateHash){history.replaceState(null,'','#'+page[2].replace('.html',''))}}
nav.innerHTML=pages.filter(function(page){return page[3]!==false}).map(function(page){return '<button type="button" data-page="'+page[0]+'">'+page[1]+'</button>'}).join('');
nav.addEventListener('click',function(event){var button=event.target.closest('button[data-page]');if(button){show(button.getAttribute('data-page'),true)}});
window.addEventListener('hashchange',function(){show(route(),false)});
show(route(),false);
})();
