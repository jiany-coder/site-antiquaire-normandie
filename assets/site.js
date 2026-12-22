(function(){
'use strict';
var PHONE='06 20 51 00 64',TEL='+33620510064',MAIL='contact@antiquaire-normandie.fr';
/* Destination des demandes : FormSubmit (email contact@antiquaire-normandie.fr, pieces jointes comprises). */
var ENDPOINT='https://formsubmit.co/ajax/contact@antiquaire-normandie.fr';
window.dataLayer=window.dataLayer||[];
function track(ev,p){var o={event:ev};for(var k in (p||{}))o[k]=p[k];window.dataLayer.push(o);}
/* header */
var hd=document.querySelector('.hd');
function onS(){if(hd)hd.classList.toggle('sc',window.scrollY>24);}
window.addEventListener('scroll',onS,{passive:true});onS();
(function(){var els=[].slice.call(document.querySelectorAll('[data-r]'));if(!els.length)return;
function all(){els.forEach(function(e){e.classList.add('v');});}
if(!('IntersectionObserver' in window)){all();return;}
var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('v');io.unobserve(x.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.08});
els.forEach(function(e){io.observe(e);});setTimeout(all,6000);})();

var bg=document.getElementById('burger'),nv=document.getElementById('nav');
function closeNav(){nv.classList.remove('open');bg.setAttribute('aria-expanded','false');bg.setAttribute('aria-label','Ouvrir le menu');}
if(bg&&nv){
 bg.addEventListener('click',function(){var o=!nv.classList.contains('open');nv.classList.toggle('open',o);bg.setAttribute('aria-expanded',o?'true':'false');bg.setAttribute('aria-label',o?'Fermer le menu':'Ouvrir le menu');if(o){var a=nv.querySelector('a');if(a)a.focus();}});
 nv.addEventListener('click',function(e){if(e.target.closest('a'))closeNav();});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nv.classList.contains('open')){closeNav();bg.focus();}});
}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(!a)return;var h=a.getAttribute('href')||'';
 if(h.indexOf('tel:')===0)track('click_phone',{where:a.getAttribute('data-w')||'lien'});
 else if(h.indexOf('mailto:')===0)track('click_email');
 else if(a.hasAttribute('data-cta'))track('click_estimation',{where:a.getAttribute('data-cta')});});

/* formulaire */
var TYPES=[
 {id:'estimation',t:'Estimation',h:'Connaître la valeur de meubles ou d’objets'},
 {id:'rachat',t:'Rachat d’objets',h:'Vendre meubles, bijoux, tableaux, collections'},
 {id:'debarras',t:'Débarras de maison',h:'Vide maison, appartement, cave, grenier'},
 {id:'succession',t:'Succession',h:'Tri, estimation et débarras après un décès'},
 {id:'autre',t:'Autre demande',h:'Recherche d’un objet, question, projet'}];
var DISPO=['Matin','Midi','Après-midi','Fin de journée','Samedi','Peu importe'];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function telOk(v){return /^(?:\+33|0033|0)[1-9]\d{8}$/.test((v||'').replace(/[\s.\-()]/g,''));}
function mailOk(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);}
function typeLabel(id){for(var i=0;i<TYPES.length;i++)if(TYPES[i].id===id)return TYPES[i].t;return '';}

function Form(root){
 var qs=new URLSearchParams(location.search);
 var S={step:0,type:'',desc:'',ville:qs.get('ville')?qs.get('ville').slice(0,60):'',dispo:[],nom:'',tel:'',email:'',photos:[],consent:false,t0:Date.now()};
 var t0=qs.get('type');if(t0&&typeLabel(t0))S.type=t0;
 var mode='main',busy=false,started=false,N=4;
 var LABELS=['Votre demande','Description et photos','Lieu et disponibilités','Coordonnées'];
 function prog(i){var h='<div class="prog" aria-hidden="true">';for(var k=0;k<N;k++)h+='<i'+(k<=i?' class="on"':'')+'></i>';return h+'</div><div class="prog-t"><span>'+(i<N?'Étape '+(i+1)+' sur '+N:'Vérification')+'</span><span>'+(i<N?LABELS[i]:'Avant envoi')+'</span></div>';}
 function cb(){return '<button type="button" class="cbk" data-a="cb">Vous préférez être rappelé ?</button>';}
 function nav(back,label){return '<div class="alert" id="er" role="alert" hidden></div><div class="navf">'+(back?'<button type="button" class="back" data-a="back">Précédent</button>':'<span></span>')+'<button type="button" class="btn" data-a="next">'+(label||'Continuer')+'</button></div>';}
 function f(id,label,type,val,extra,err){return '<div class="f" data-f="'+id+'"><label for="'+id+'">'+label+'</label><input id="'+id+'" type="'+type+'" value="'+esc(val)+'" '+(extra||'')+'><div class="em">'+err+'</div></div>';}
 function view(){
  if(mode==='cb')return viewCb();
  var h='<div class="stp">';
  if(S.step<N)h+=prog(S.step);
  if(S.step===0){
   h+='<h3 class="q" tabindex="-1">Quel est l’objet de votre demande ?</h3><p class="qs">Choisissez la réponse qui vous correspond le mieux.</p><div class="opts" role="radiogroup" aria-label="Type de demande">';
   TYPES.forEach(function(t,i){h+='<label class="opt'+(i===4?' full':'')+'"><input type="radio" name="type" value="'+t.id+'"'+(S.type===t.id?' checked':'')+'><span>'+esc(t.t)+'<small>'+esc(t.h)+'</small></span></label>';});
   h+='</div>'+nav(false)+cb();
  }else if(S.step===1){
   h+='<h3 class="q" tabindex="-1">Décrivez vos objets ou votre projet</h3><p class="qs">Quelques lignes suffisent. Les photos permettent à Alfred de vous répondre plus précisément.</p>';
   h+='<div class="f" data-f="desc"><label for="f-desc">Description</label><textarea id="f-desc" maxlength="2000" placeholder="Par exemple : une commode ancienne et une pendule, ou une maison de 5 pièces à vider à Rouen">'+esc(S.desc)+'</textarea><div class="em">Décrivez votre demande en quelques mots.</div></div>';
   h+='<span class="lb" style="display:block;font-weight:600;font-size:.9rem;margin-bottom:7px">Photos <i style="font-style:normal;font-weight:400;color:#5C5A54">(facultatif, 6 maximum)</i></span><label class="drop" id="drop"><input type="file" id="f-ph" accept="image/*" multiple aria-label="Ajouter des photos"><b>Ajouter des photos</b><span>Depuis votre téléphone ou votre ordinateur</span></label><div class="thumbs" id="th"></div><div class="em" id="phe"></div>';
   h+=nav(true)+cb();
  }else if(S.step===2){
   h+='<h3 class="q" tabindex="-1">Où et quand vous joindre ?</h3><p class="qs">Alfred Mayer intervient en Seine-Maritime, dans le Calvados et en Normandie.</p>';
   h+=f('f-ville','Ville','text',S.ville,'autocomplete="address-level2"','Indiquez la ville où se trouvent les objets.');
   h+='<div class="f"><span class="lb">Disponibilités pour être rappelé <i>(facultatif)</i></span><div class="chips" role="group" aria-label="Disponibilités">';
   DISPO.forEach(function(d){h+='<label class="chip"><input type="checkbox" name="dispo" value="'+d+'"'+(S.dispo.indexOf(d)>-1?' checked':'')+'><span>'+d+'</span></label>';});
   h+='</div></div>'+nav(true)+cb();
  }else if(S.step===3){
   h+='<h3 class="q" tabindex="-1">Vos coordonnées</h3><p class="qs">Elles servent uniquement à vous répondre.</p>';
   h+=f('f-nom','Nom et prénom','text',S.nom,'autocomplete="name"','Indiquez votre nom et prénom.');
   h+='<div class="g2">'+f('f-tel','Téléphone','tel',S.tel,'autocomplete="tel" inputmode="tel"','Indiquez un numéro de téléphone valide.')+f('f-mail','E-mail <i>(facultatif)</i>','email',S.email,'autocomplete="email"','Cette adresse e-mail semble incorrecte.')+'</div>';
   h+=nav(true,'Vérifier ma demande');
  }else{
   h+=prog(N)+'<h3 class="q" tabindex="-1">Vérifiez votre demande</h3><p class="qs">Un dernier regard avant l’envoi.</p><dl class="rc">';
   function r(k,v){return '<div><dt>'+k+'</dt><dd>'+esc(v||'Non précisé')+'</dd></div>';}
   h+=r('Demande',typeLabel(S.type))+r('Description',S.desc)+r('Photos',S.photos.length?S.photos.length+' photo'+(S.photos.length>1?'s':''):'Aucune')+r('Ville',S.ville)+r('Disponibilités',S.dispo.join(', '))+r('Nom',S.nom)+r('Téléphone',S.tel)+r('E-mail',S.email)+'</dl>';
   h+='<label class="cons"><input type="checkbox" id="f-ok"'+(S.consent?' checked':'')+'><span>J’accepte que ces informations et mes photos soient transmises à Antiquaire Normandie pour traiter ma demande. Elles ne sont ni revendues ni utilisées à d’autres fins. <a href="/confidentialite/" target="_blank" rel="noopener">Confidentialité</a></span></label>';
   h+='<div class="alert" id="er" role="alert" hidden></div><div class="navf"><button type="button" class="back" data-a="back">Modifier</button><button type="button" class="btn" data-a="send">Envoyer ma demande</button></div>';
  }
  return h+'<div class="hp" aria-hidden="true"><label>Ne pas remplir <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div></div>';
 }
 function viewCb(){
  return '<div class="stp"><h3 class="q" tabindex="-1">Être rappelé par Alfred Mayer</h3><p class="qs">Trois informations suffisent.</p>'+f('c-nom','Nom et prénom','text',S.nom,'autocomplete="name"','Indiquez votre nom et prénom.')+'<div class="g2">'+f('c-tel','Téléphone','tel',S.tel,'autocomplete="tel" inputmode="tel"','Indiquez un numéro de téléphone valide.')+f('c-ville','Ville','text',S.ville,'autocomplete="address-level2"','Indiquez votre ville.')+'</div><label class="cons"><input type="checkbox" id="c-ok"><span>J’accepte d’être rappelé et que ces informations soient transmises à Antiquaire Normandie à cette seule fin. <a href="/confidentialite/" target="_blank" rel="noopener">Confidentialité</a></span></label><div class="alert" id="er" role="alert" hidden></div><div class="navf"><button type="button" class="back" data-a="cbback">Revenir au formulaire</button><button type="button" class="btn" data-a="cbsend">Être rappelé</button></div><div class="hp" aria-hidden="true"><label>Ne pas remplir <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div></div>';
 }
 function render(focus){root.innerHTML=view();bind();if(S.step===1&&mode==='main')thumbs();if(focus!==false){var q=root.querySelector('.q');if(q)try{q.focus({preventScroll:true});}catch(e){}}}
 function err(m){var e=root.querySelector('#er');if(e){e.hidden=false;e.innerHTML=m;}}
 function fe(id,on){var x=root.querySelector('[data-f="'+id+'"]');if(x)x.classList.toggle('er',on);}
 function val(sel){var x=root.querySelector(sel);return x?x.value.trim():'';}
 function collect(){
  if(mode!=='main')return;
  if(S.step===0){var r=root.querySelector('input[name=type]:checked');if(r)S.type=r.value;}
  if(S.step===1)S.desc=val('#f-desc');
  if(S.step===2){S.ville=val('#f-ville');S.dispo=[].map.call(root.querySelectorAll('input[name=dispo]:checked'),function(x){return x.value;});}
  if(S.step===3){S.nom=val('#f-nom');S.tel=val('#f-tel');S.email=val('#f-mail');}
 }
 function valid(){
  if(S.step===0&&!S.type){err('Choisissez l’objet de votre demande pour continuer.');return false;}
  if(S.step===1){var ok=S.desc.length>=5;fe('desc',!ok);return ok;}
  if(S.step===2){var v=S.ville.length>=2;fe('f-ville',!v);return v;}
  if(S.step===3){var a=S.nom.length>=2,b=telOk(S.tel),c=!S.email||mailOk(S.email);fe('f-nom',!a);fe('f-tel',!b);fe('f-mail',!c);return a&&b&&c;}
  return true;
 }
 function bind(){
  root.querySelectorAll('input[name=type]').forEach(function(i){i.addEventListener('change',function(){S.type=i.value;var e=root.querySelector('#er');if(e)e.hidden=true;});});
  var ph=root.querySelector('#f-ph'),dz=root.querySelector('#drop');
  if(ph){ph.addEventListener('change',function(){add(ph.files);ph.value='';});
   ['dragenter','dragover'].forEach(function(t){dz.addEventListener(t,function(e){e.preventDefault();dz.classList.add('ov');});});
   ['dragleave','drop'].forEach(function(t){dz.addEventListener(t,function(e){e.preventDefault();dz.classList.remove('ov');if(t==='drop'&&e.dataTransfer)add(e.dataTransfer.files);});});}
 }
 function thumbs(){var t=root.querySelector('#th');if(!t)return;t.innerHTML='';S.photos.forEach(function(p,i){var d=document.createElement('div');d.innerHTML='<img alt="Photo '+(i+1)+'" src="'+p.url+'"><button type="button" data-rm="'+i+'" aria-label="Retirer la photo '+(i+1)+'">×</button>';t.appendChild(d);});}
 function add(files){
  var e=root.querySelector('#phe');e.className='em';e.textContent='';
  var list=[].slice.call(files||[]).filter(function(x){return /^image\//.test(x.type)||/\.(heic|heif)$/i.test(x.name);});
  var room=6-S.photos.length;if(list.length>room){e.className='em on';e.textContent='Six photos maximum : les suivantes n’ont pas été ajoutées.';list=list.slice(0,Math.max(room,0));}
  list.reduce(function(p,x){return p.then(function(){return shrink(x);});},Promise.resolve()).then(thumbs);
 }
 function shrink(file){
  return new Promise(function(res){
   var img=new Image(),u=URL.createObjectURL(file);
   img.onload=function(){var M=1600,w=img.naturalWidth,h=img.naturalHeight,k=Math.min(1,M/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
    c.toBlob(function(b){if(!b){res();return;}var n=(file.name||'photo').replace(/\.[^.]+$/,'').replace(/[^\w\-]+/g,'_').slice(0,40)+'.jpg';S.photos.push({blob:b,name:n,url:URL.createObjectURL(b)});res();},'image/jpeg',0.8);};
   img.onerror=function(){URL.revokeObjectURL(u);var e=root.querySelector('#phe');if(e){e.className='em on';e.textContent='Une photo n’a pas pu être lue. Essayez au format JPG ou PNG.';}res();};
   img.src=u;
  });
 }
 function mailtoLink(kind){
  var L=[];
  L.push('Type de demande : '+(kind==='rappel'?'Rappel telephonique':typeLabel(S.type)));
  L.push('Nom et prenom : '+S.nom);
  L.push('Telephone : '+S.tel);
  L.push('E-mail : '+(S.email||'Non renseigne'));
  L.push('Ville : '+S.ville);
  if(kind!=='rappel'){
   L.push('');L.push('Description :');L.push(S.desc||'');
   L.push('');L.push('Disponibilites : '+(S.dispo.join(', ')||'Non precise'));
   if(S.photos.length)L.push('Photos : '+S.photos.length+' photo(s) a joindre a cet e-mail.');
  }
  L.push('');L.push('Page : '+location.href);
  var suj=(kind==='rappel'?'Rappel demande : ':'Demande '+typeLabel(S.type).toLowerCase()+' : ')+S.nom+' ('+S.ville+')';
  return 'mailto:'+MAIL+'?subject='+encodeURIComponent(suj)+'&body='+encodeURIComponent(L.join('\n'));
 }
 function fail(btn,lab,msg){busy=false;btn.disabled=false;btn.innerHTML=lab;err((msg||'Votre demande n’a pas pu être envoyée.')+' Rien n’a été transmis. Deux solutions immédiates : <a href="'+mailtoLink(window.__fk||'estimation')+'" data-w="erreur-formulaire-mail">envoyer par e-mail</a> (votre messagerie s’ouvre avec la demande déjà remplie) ou appeler Alfred Mayer au <a href="tel:'+TEL+'" data-w="erreur-formulaire">'+PHONE+'</a>.');track('form_error');}
 function done(kind){
  track('generate_lead',{form_type:kind,demande:S.type||'rappel'});
  root.innerHTML='<div class="done stp"><div class="tick" aria-hidden="true"></div><h3 class="q" tabindex="-1">'+(kind==='rappel'?'Demande de rappel envoyée':'Votre demande est envoyée')+'</h3><p class="qs">Merci '+esc(S.nom.split(' ')[0])+'. Alfred Mayer vous recontacte au '+esc(S.tel)+'.</p><p class="qs">Pour une demande urgente : <a href="tel:'+TEL+'" data-w="confirmation">'+PHONE+'</a></p></div>';
  var q=root.querySelector('.q');if(q)q.focus();
 }
 function send(kind){
  if(busy)return;
  var btn=root.querySelector(kind==='rappel'?'[data-a=cbsend]':'[data-a=send]'),lab=btn.innerHTML,e=root.querySelector('#er');if(e)e.hidden=true;
  if(kind==='rappel'){S.nom=val('#c-nom');S.tel=val('#c-tel');S.ville=val('#c-ville');var a=S.nom.length>=2,b=telOk(S.tel),c=S.ville.length>=2;fe('c-nom',!a);fe('c-tel',!b);fe('c-ville',!c);if(!a||!b||!c)return;if(!root.querySelector('#c-ok').checked){err('Cochez la case d’accord pour être rappelé.');return;}}
  else{S.consent=root.querySelector('#f-ok').checked;if(!S.consent){err('Cochez la case d’accord pour envoyer votre demande.');return;}}
  window.__fk=kind;
  var hp=root.querySelector('input[name=_honey]');if(hp&&hp.value){done(kind);return;}
  var fd=new FormData();
  fd.append('_subject',(kind==='rappel'?'Rappel demandé : ':'Demande '+typeLabel(S.type).toLowerCase()+' : ')+S.nom+' ('+S.ville+')');
  fd.append('_template','table');fd.append('_captcha','false');
  if(S.email)fd.append('_replyto',S.email);
  fd.append('Type de demande',kind==='rappel'?'Rappel téléphonique':typeLabel(S.type));
  fd.append('Nom et prénom',S.nom);fd.append('Téléphone',S.tel);fd.append('E-mail',S.email||'Non renseigné');fd.append('Ville',S.ville);
  if(kind!=='rappel'){fd.append('Description',S.desc);fd.append('Disponibilités',S.dispo.join(', ')||'Non précisé');fd.append('Photos jointes',String(S.photos.length));S.photos.forEach(function(p){fd.append('attachment',p.blob,p.name);});}
  fd.append('Page',location.pathname);fd.append('Consentement','Oui');
  busy=true;btn.disabled=true;btn.innerHTML='<span class="spin" aria-hidden="true"></span> Envoi en cours';
  var ctl=('AbortController' in window)?new AbortController():null,to=setTimeout(function(){if(ctl)ctl.abort();},45000);
  fetch(ENDPOINT,{method:'POST',body:fd,headers:{'Accept':'application/json'},signal:ctl?ctl.signal:undefined})
   .then(function(r){clearTimeout(to);return r.json().catch(function(){return{};}).then(function(j){return{ok:r.ok,j:j};});})
   .then(function(x){var s=x.j&&String(x.j.success);if(x.ok&&s==='true')done(kind);else fail(btn,lab,x.j&&x.j.message&&/activ/i.test(x.j.message)?'Le formulaire est en cours d’activation.':null);})
   .catch(function(){clearTimeout(to);fail(btn,lab);});
 }
 root.addEventListener('click',function(ev){
  var rm=ev.target.getAttribute&&ev.target.getAttribute('data-rm');if(rm!==null&&rm!==undefined){S.photos.splice(+rm,1);thumbs();return;}
  var b=ev.target.closest('[data-a]');if(!b)return;var a=b.getAttribute('data-a');
  if(a==='cb'){collect();mode='cb';track('form_callback_open');render();return;}
  if(a==='cbback'){mode='main';render();return;}
  if(a==='cbsend'){send('rappel');return;}
  if(a==='send'){send('demande');return;}
  if(a==='back'){if(S.step>0){collect();S.step--;render();}return;}
  if(a==='next'){collect();if(!valid())return;if(!started){started=true;track('form_start');}track('form_step',{step:S.step+1});S.step++;render();var t=root.getBoundingClientRect().top;if(t<0||t>window.innerHeight*.5)root.scrollIntoView({behavior:'smooth',block:'start'});}
 });
 root.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&ev.target.tagName==='INPUT'&&/text|tel|email/.test(ev.target.type)){ev.preventDefault();var n=root.querySelector('[data-a=next],[data-a=cbsend]');if(n)n.click();}});
 render(false);
}
document.querySelectorAll('[data-form]').forEach(Form);
})();
