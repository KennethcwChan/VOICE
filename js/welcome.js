(function(){
var KEY='voice.dashboard.customization.v1';
var ROLES=['lead','cx','ops','gen'];
var INTERESTS=['summary','customer','operations','actions'];
var dialog=document.getElementById('wl-setup');
var form=document.getElementById('wl-setup-form');
var error=document.getElementById('wl-setup-error');
var lastFocus=null;

function showError(message){error.textContent=message;error.hidden=false}
function clearError(){error.textContent='';error.hidden=true}
function readPrefs(){
 try{
  var value=localStorage.getItem(KEY);
  if(!value){return null}
  var prefs=JSON.parse(value);
  if(!prefs||!ROLES.includes(prefs.role)||!Array.isArray(prefs.interests)){return null}
  var interests=prefs.interests.filter(function(item,index,list){return INTERESTS.includes(item)&&list.indexOf(item)===index});
  return {role:prefs.role,interests:interests.length?interests:INTERESTS.slice()};
 }catch(e){
  showError('Your saved dashboard settings could not be read. You can still choose settings for this visit.');
  return null;
 }
}
function formPrefs(){
 var role=form.querySelector('input[name="role"]:checked');
 var interests=Array.prototype.map.call(form.querySelectorAll('input[name="interest"]:checked'),function(input){return input.value});
 return {role:role?role.value:'lead',interests:interests};
}
function fillForm(prefs){
 form.querySelectorAll('input[name="role"]').forEach(function(input){input.checked=input.value===prefs.role});
 form.querySelectorAll('input[name="interest"]').forEach(function(input){input.checked=prefs.interests.indexOf(input.value)!==-1});
}
function openSetup(){
 lastFocus=document.activeElement;
 clearError();
 var prefs=readPrefs();
 fillForm(prefs||{role:'lead',interests:INTERESTS.slice()});
 if(!dialog.open){dialog.showModal();window.VOICE_SHELL.modal(true)}
}
function continueToDashboard(prefs){
 try{
  localStorage.setItem(KEY,JSON.stringify({role:prefs.role,interests:prefs.interests}));
 }catch(e){
  showError('Your choices could not be saved in this browser. Check storage permissions and try again.');
  return;
 }
 window.VOICE_SHELL.go('dash');
}
document.addEventListener('click',function(event){
 var button=event.target.closest('[data-wl]');
 if(!button){return}
 var action=button.getAttribute('data-wl');
 if(action==='setup'){openSetup()}
 else if(action==='dash'){window.VOICE_SHELL.go('dash')}
 else if(action==='close'){dialog.close()}
 else if(action==='skip'){continueToDashboard({role:'lead',interests:INTERESTS.slice()})}
 else if(action==='reset'){fillForm({role:'lead',interests:INTERESTS.slice()});clearError()}
 else if(action==='toast'){window.VOICE_SHELL.toast(button.getAttribute('data-msg')||'Not part of this concept yet.')}
});
form.addEventListener('submit',function(event){
 event.preventDefault();
 var prefs=formPrefs();
 if(!prefs.interests.length){showError('Choose at least one dashboard section.');return}
 continueToDashboard(prefs);
});
dialog.addEventListener('close',function(){
 window.VOICE_SHELL.modal(false);
 if(lastFocus&&lastFocus.isConnected){lastFocus.focus()}
});
dialog.addEventListener('click',function(event){
 if(event.target===dialog){dialog.close()}
});
if(!readPrefs()){openSetup()}
})();
