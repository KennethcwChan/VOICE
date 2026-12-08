(function(){
var data=window.VOICE_TOPIC_DATA;
var topics=data.topics,irritants=data.irritants;
var search=document.getElementById('te-search');
var tree=document.getElementById('te-tree');
var count=document.getElementById('te-count');
var empty=document.getElementById('te-empty');
function esc(value){return String(value).replace(/[&<>"']/g,function(char){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]})}
function matches(topic,index,query){
 var terms=[topic.level1,topic.level2].concat(irritants[index].map(function(item){return item[0]}));
 return terms.some(function(term){return term.toLowerCase().indexOf(query)!==-1});
}
function render(){
 var query=search.value.trim().toLowerCase(),groups={},shown=0,groupCount=0,html='';
 topics.forEach(function(topic,index){
  var parts=topic.n.split(' → ');
  topic.level1=parts[0];topic.level2=parts[1];
  if(!matches(topic,index,query)){return}
  if(!groups[topic.level1]){groups[topic.level1]=[]}
  groups[topic.level1].push({topic:topic,index:index});
  shown++;
 });
 Object.keys(groups).forEach(function(level1){
  var rows=groups[level1];groupCount++;
  html+='<section class="te-group"><div class="te-level1"><span class="te-kicker">Level 1</span><h3>'+esc(level1)+'</h3><span class="te-muted">'+rows.length+' Level 2 '+(rows.length===1?'topic':'topics')+'</span></div><div class="te-children">';
  rows.forEach(function(row){
   var names=irritants[row.index].map(function(item){return '<li>'+esc(item[0])+'</li>'}).join('');
   html+='<article class="te-row"><div class="te-level2"><span class="te-kicker">Level 2</span><h4>'+esc(row.topic.level2)+'</h4><button type="button" class="te-explore" data-topic="'+row.index+'">Explore in Deep Dive <span aria-hidden="true">&rarr;</span></button></div><div class="te-level3"><span class="te-kicker">Level 3 · illustrative</span><ul>'+names+'</ul></div></article>';
  });
  html+='</div></section>';
 });
 tree.innerHTML=html;
 count.textContent='Showing '+shown+' of '+topics.length+' Level 2 topics across '+groupCount+' Level 1 themes.';
 empty.hidden=shown!==0;
}
function routeBack(){
 var route=null,raw=null;
 try{raw=sessionStorage.getItem('voice.topic-explorer.return');if(raw!==null){sessionStorage.removeItem('voice.topic-explorer.return');route=JSON.parse(raw)}}
 catch(e){window.VOICE_SHELL.toast('The previous Deep Dive view could not be restored. Opening the Deep Dive overview.')}
 window.VOICE_SHELL.go('dd',route||{method:'overview',args:[]});
}
document.getElementById('te-dashboard').addEventListener('click',function(){window.VOICE_SHELL.go('dash')});
document.getElementById('te-back').addEventListener('click',routeBack);
search.addEventListener('input',render);
tree.addEventListener('click',function(event){
 var button=event.target.closest('button[data-topic]');
 if(!button){return}
 var index=parseInt(button.getAttribute('data-topic'),10);
 window.VOICE_SHELL.go('dd',{method:'open',args:[index,-1]});
});
render();
})();
