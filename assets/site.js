(function(){
'use strict';
var PHONE='06 20 51 00 64',TEL='+33620510064';
window.dataLayer=window.dataLayer||[];
function track(ev,p){var o={event:ev};for(var k in (p||{}))o[k]=p[k];window.dataLayer.push(o);}
/* burger */
var bg=document.getElementById('bg'),nv=document.getElementById('nv');
if(bg&&nv){bg.addEventListener('click',function(){var o=nv.classList.toggle('open');bg.setAttribute('aria-expanded',o?'true':'false');});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nv.classList.contains('open')){nv.classList.remove('open');bg.setAttribute('aria-expanded','false');bg.focus();}});}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(!a)return;var h=a.getAttribute('href')||'';
if(h.indexOf('tel:')===0)track('click_phone',{where:a.getAttribute('data-w')||'lien'});
else if(h.indexOf('mailto:')===0)track('click_email');
else if(a.hasAttribute('data-cta'))track('click_estimation',{where:a.getAttribute('data-cta')});});

/* formulaire */
var MOTIFS=[
{id:'vendre',t:'Vendre des meubles',h:'Rachat de meubles anciens'},
{id:'estimer',t:'Faire estimer des objets',h:'Bijoux, tableaux, argenterie, collections'},
{id:'debarras',t:'Débarras de maison',h:'Maison, appartement, cave, grenier'},
{id:'succession',t:'Succession',h:'Vider et trier après un décès'},
{id:'acheter',t:'Acheter un objet ancien',h:'Trouver ou rechercher une pièce'},
{id:'autre',t:'Autre demande',h:'Une question ou un projet particulier'}];
var OBJ=['Meubles anciens','Bijoux, montres, or','Argenterie et vaisselle','Tableaux et gravures','Objets de collection','Plusieurs types d’objets'];
var NAT={vendre:['Commode, buffet, armoire','Table, chaises, fauteuils','Bureau, bibliothèque','Mobilier des années 1950 à 1970','Mobilier de style ou d’époque','Autre meuble'],
estimer:OBJ.concat(['Je ne sais pas ce que c’est']),
debarras:['Une maison entière','Un appartement','Cave ou grenier','Garage ou dépendances','Plusieurs de ces lieux'],
succession:['Une maison complète','Un appartement','Quelques pièces seulement','Des objets à faire estimer','Je ne sais pas encore'],
acheter:['Un meuble','Un objet de décoration','Un bijou ou une horloge','Un tableau','Une pièce précise à rechercher'],
autre:['Une question sur mon projet','Un objet précis','Un rendez-vous','Autre sujet']};
var VOL={vendre:['1 pièce','2 à 5 pièces','6 à 20 pièces','Plus de 20 pièces'],
estimer:['1 objet','2 à 5 objets','6 à 20 objets','Une collection entière'],
debarras:['Une pièce ou un petit volume','Un appartement','Une maison','Maison avec cave, grenier ou dépendances'],
succession:['Une pièce ou un petit volume','Un appartement','Une maison','Maison avec cave, grenier ou dépendances'],
acheter:['Une seule pièce','Plusieurs pièces','Je ne sais pas encore'],
autre:['Dès que possible','Dans le mois','Je n’ai pas de date précise']};
var VT={vendre:'Combien de meubles ?',estimer:'Combien d’objets ?',debarras:'Quel est le volume ?',succession:'Quel est le volume ?',acheter:'Combien de pièces ?',autre:'Pour quand ?'};
var NT={vendre:'Quels meubles souhaitez-vous vendre ?',estimer:'Quels objets souhaitez-vous faire estimer ?',debarras:'Quel lieu faut-il vider ?',succession:'Que contient le logement ?',acheter:'Que recherchez-vous ?',autre:'De quoi s’agit-il ?'};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function ph(v){return (v||'').replace(/[\s.\-]/g,'');}
function telOk(v){return /^(?:\+33|0033|0)[1-9]\d{8}$/.test(ph(v));}
function mailOk(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);}
function cpOk(v){return /^\d{5}$/.test(v);}

function Form(root){
 var S={step:0,motif:'',nature:[],volume:'',cp:'',ville:'',nom:'',tel:'',email:'',msg:'',photos:[],consent:false,t0:Date.now()};
 var started=false,busy=false,mode='main';
 var qs=new URLSearchParams(location.search);
 if(qs.get('ville'))S.ville=qs.get('ville').slice(0,60);
 if(qs.get('cp')&&cpOk(qs.get('cp')))S.cp=qs.get('cp');
 var m0=qs.get('motif');if(m0){for(var i=0;i<MOTIFS.length;i++)if(MOTIFS[i].id===m0){S.motif=m0;}}
 var TOTAL=5;
 function title(){return 'Étape '+(S.step+1)+' sur '+TOTAL;}
 function prog(n){var p=Math.round(n/TOTAL*100);return '<div class="pg"><div class="tx"><span>'+(n<=TOTAL?'Étape '+n+' sur '+TOTAL:'Récapitulatif')+'</span><span>'+Math.min(p,100)+' %</span></div><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.min(p,100)+'" aria-label="Progression de la demande"><i style="width:'+Math.min(p,100)+'%"></i></div></div>';}
 function cbLink(){return '<button type="button" class="cb" data-act="callback">Vous préférez être rappelé ?</button>';}
 function nav(next,label,back){return '<div class="nav2">'+(back?'<button type="button" class="bk" data-act="back">Précédent</button>':'<span></span>')+(next?'<button type="button" class="btn" data-act="next">'+(label||'Suivant')+'</button>':'')+'</div>';}
 function setHTML(h,focusSel){root.innerHTML=h;var el=focusSel===false?null:root.querySelector(focusSel||'.q');if(el){el.setAttribute('tabindex','-1');try{el.focus({preventScroll:true});}catch(e){}}}
 function view(){
  if(mode==='cb')return viewCb();
  var h='<div class="step">'+prog(S.step+1)+'<div class="hp" aria-hidden="true"><label>Ne pas remplir<input type="text" name="site_web" tabindex="-1" autocomplete="off"></label></div>';
  if(S.step===0){
   h+='<h3 class="q">Quel est le motif de votre demande ?</h3><p class="sub">Une seule réponse. La suite s’adapte à votre choix.</p><div class="opts" role="radiogroup" aria-label="Motif de la demande">';
   MOTIFS.forEach(function(m){h+='<label class="opt"><input type="radio" name="motif" value="'+m.id+'"'+(S.motif===m.id?' checked':'')+'><span class="c">'+esc(m.t)+'<small>'+esc(m.h)+'</small></span></label>';});
   h+='</div><div class="err" id="er" role="alert" hidden></div>'+nav(true,'Suivant',false)+cbLink();
  }else if(S.step===1){
   h+='<h3 class="q">'+esc(NT[S.motif])+'</h3><p class="sub">Plusieurs réponses possibles.</p><div class="opts" role="group" aria-label="Nature des biens">';
   NAT[S.motif].forEach(function(n){h+='<label class="opt m"><input type="checkbox" name="nature" value="'+esc(n)+'"'+(S.nature.indexOf(n)>-1?' checked':'')+'><span class="c">'+esc(n)+'</span></label>';});
   h+='</div><div class="err" id="er" role="alert" hidden></div>'+nav(true,'Suivant',true)+cbLink();
  }else if(S.step===2){
   h+='<h3 class="q">'+esc(VT[S.motif])+'</h3><p class="sub">Une estimation approximative suffit.</p><div class="opts" role="radiogroup" aria-label="Quantité ou volume">';
   VOL[S.motif].forEach(function(n){h+='<label class="opt"><input type="radio" name="volume" value="'+esc(n)+'"'+(S.volume===n?' checked':'')+'><span class="c">'+esc(n)+'</span></label>';});
   h+='</div><div class="err" id="er" role="alert" hidden></div>'+nav(true,'Suivant',true)+cbLink();
  }else if(S.step===3){
   h+='<h3 class="q">Où se trouvent les biens ?</h3><p class="sub">Alfred Mayer intervient en Seine-Maritime et dans le Calvados.</p><div class="two2"><div class="fld" data-f="cp"><label for="f-cp">Code postal</label><input id="f-cp" type="text" inputmode="numeric" autocomplete="postal-code" maxlength="5" value="'+esc(S.cp)+'"><div class="em">Indiquez un code postal à 5 chiffres.</div></div><div class="fld" data-f="ville"><label for="f-ville">Ville</label><input id="f-ville" type="text" autocomplete="address-level2" value="'+esc(S.ville)+'"><div class="em">Indiquez la ville.</div></div></div><div class="em" id="zn"></div>'+nav(true,'Suivant',true)+cbLink();
  }else if(S.step===4){
   h+='<h3 class="q">Comment vous joindre ?</h3><p class="sub">Alfred vous répond directement. Des photos aident à estimer plus vite.</p><div class="fld" data-f="nom"><label for="f-nom">Nom</label><input id="f-nom" type="text" autocomplete="name" value="'+esc(S.nom)+'"><div class="em">Indiquez votre nom.</div></div><div class="two2"><div class="fld" data-f="tel"><label for="f-tel">Téléphone</label><input id="f-tel" type="tel" autocomplete="tel" inputmode="tel" value="'+esc(S.tel)+'"><div class="em">Indiquez un numéro de téléphone français valide.</div></div><div class="fld" data-f="email"><label for="f-email">Email <i>(facultatif)</i></label><input id="f-email" type="email" autocomplete="email" value="'+esc(S.email)+'"><div class="em">Cette adresse email semble incorrecte.</div></div></div><div class="fld"><label for="f-msg">Message <i>(facultatif)</i></label><textarea id="f-msg" maxlength="1500">'+esc(S.msg)+'</textarea></div><label class="up" for="f-ph"><b>Ajouter des photos</b><span>Jusqu’à 6 photos, JPG ou PNG</span><input id="f-ph" type="file" accept="image/*" multiple></label><div class="th" id="th"></div><div class="em" id="phe"></div>'+nav(true,'Vérifier ma demande',true)+cbLink();
  }else{
   h=viewRecap();
  }
  return h+(S.step<5?'</div>':'');
 }
 function viewRecap(){
  var r='<div class="step">'+prog(TOTAL+1)+'<h3 class="q">Vérifiez votre demande</h3><p class="sub">Un dernier coup d’œil avant l’envoi.</p><dl class="rc">';
  var mt=''; MOTIFS.forEach(function(m){if(m.id===S.motif)mt=m.t;});
  function row(k,v){return '<div><dt>'+k+'</dt><dd>'+esc(v||'Non précisé')+'</dd></div>';}
  r+=row('Motif',mt)+row('Biens',S.nature.join(', '))+row('Quantité',S.volume)+row('Lieu',(S.cp+' '+S.ville).trim())+row('Nom',S.nom)+row('Téléphone',S.tel)+row('Email',S.email)+row('Message',S.msg)+row('Photos',S.photos.length?S.photos.length+' jointe'+(S.photos.length>1?'s':''):'Aucune');
  r+='</dl><label class="ck2"><input type="checkbox" id="f-ok"'+(S.consent?' checked':'')+'><span>J’accepte que mes informations (et mes photos) soient utilisées par Antiquaire Normandie pour répondre à ma demande. Elles ne sont pas revendues. <a href="/confidentialite/" target="_blank" rel="noopener">Politique de confidentialité</a></span></label><div class="err" id="er" role="alert" hidden></div><div class="nav2"><button type="button" class="bk" data-act="back">Précédent</button><button type="button" class="btn" data-act="send">ENVOYER MA DEMANDE D’ESTIMATION</button></div></div>';
  return r;
 }
 function viewCb(){
  return '<div class="step"><h3 class="q">Être rappelé</h3><p class="sub">Laissez ces trois informations, Alfred Mayer vous rappelle.</p><div class="hp" aria-hidden="true"><label>Ne pas remplir<input type="text" name="site_web" tabindex="-1" autocomplete="off"></label></div><div class="fld" data-f="nom"><label for="c-nom">Nom</label><input id="c-nom" type="text" autocomplete="name" value="'+esc(S.nom)+'"><div class="em">Indiquez votre nom.</div></div><div class="two2"><div class="fld" data-f="tel"><label for="c-tel">Téléphone</label><input id="c-tel" type="tel" inputmode="tel" autocomplete="tel" value="'+esc(S.tel)+'"><div class="em">Indiquez un numéro de téléphone français valide.</div></div><div class="fld" data-f="cp"><label for="c-cp">Code postal</label><input id="c-cp" type="text" inputmode="numeric" maxlength="5" autocomplete="postal-code" value="'+esc(S.cp)+'"><div class="em">Indiquez un code postal à 5 chiffres.</div></div></div><label class="ck2"><input type="checkbox" id="c-ok"><span>J’accepte d’être rappelé et que ces informations soient utilisées pour cela. <a href="/confidentialite/" target="_blank" rel="noopener">Politique de confidentialité</a></span></label><div class="err" id="er" role="alert" hidden></div><div class="nav2"><button type="button" class="bk" data-act="cbback">Revenir à la demande</button><button type="button" class="btn" data-act="cbsend">ÊTRE RAPPELÉ</button></div></div>';
 }
 function render(f){setHTML(view(),f);bind();if(S.step===4)drawThumbs();}
 function showErr(msg){var e=root.querySelector('#er');if(e){e.hidden=false;e.innerHTML=msg;}}
 function fieldErr(name,on){var f=root.querySelector('[data-f="'+name+'"]');if(f){f.classList.toggle('er',on);}}
 function collect(){
  var q=function(s){return root.querySelector(s);};
  if(S.step===0){var r=q('input[name=motif]:checked');if(r)S.motif=r.value;}
  if(S.step===1){S.nature=[].map.call(root.querySelectorAll('input[name=nature]:checked'),function(x){return x.value;});}
  if(S.step===2){var v=q('input[name=volume]:checked');if(v)S.volume=v.value;}
  if(S.step===3){S.cp=(q('#f-cp').value||'').trim();S.ville=(q('#f-ville').value||'').trim();}
  if(S.step===4){S.nom=q('#f-nom').value.trim();S.tel=q('#f-tel').value.trim();S.email=q('#f-email').value.trim();S.msg=q('#f-msg').value.trim();}
 }
 function validate(){
  if(S.step===0){if(!S.motif){showErr('Choisissez le motif de votre demande.');return false;}}
  if(S.step===1){if(!S.nature.length){showErr('Choisissez au moins une réponse.');return false;}}
  if(S.step===2){if(!S.volume){showErr('Choisissez une réponse.');return false;}}
  if(S.step===3){var a=cpOk(S.cp),b=S.ville.length>=2;fieldErr('cp',!a);fieldErr('ville',!b);if(!a||!b)return false;}
  if(S.step===4){var n=S.nom.length>=2,t=telOk(S.tel),e=!S.email||mailOk(S.email);fieldErr('nom',!n);fieldErr('tel',!t);fieldErr('email',!e);if(!n||!t||!e)return false;}
  return true;
 }
 function bind(){
  root.querySelectorAll('input[type=radio]').forEach(function(i){i.addEventListener('change',function(){if(i.name==='motif'&&S.motif!==i.value){S.nature=[];S.volume='';}collect();var e=root.querySelector('#er');if(e)e.hidden=true;});});
  var cp=root.querySelector('#f-cp');if(cp)cp.addEventListener('input',function(){var v=cp.value.trim(),z=root.querySelector('#zn');if(cpOk(v)&&!/^(76|14)/.test(v)){z.className='em on';z.textContent='Ce code postal est en dehors de nos zones habituelles (76 et 14). Vous pouvez envoyer votre demande : Alfred vous dira si le déplacement est possible.';}else{z.className='em';z.textContent='';}});
  var ph=root.querySelector('#f-ph');if(ph)ph.addEventListener('change',function(){addPhotos(ph.files);ph.value='';});
 }
 function drawThumbs(){var t=root.querySelector('#th');if(!t)return;t.innerHTML='';S.photos.forEach(function(p,i){var d=document.createElement('div');d.innerHTML='<img alt="Photo jointe '+(i+1)+'" src="'+p.url+'"><button type="button" aria-label="Retirer la photo '+(i+1)+'" data-rm="'+i+'">×</button>';t.appendChild(d);});}
 function addPhotos(files){
  var e=root.querySelector('#phe');e.className='em';e.textContent='';
  var list=[].slice.call(files);
  var room=6-S.photos.length;if(list.length>room){e.className='em on';e.textContent='Six photos maximum : les suivantes n’ont pas été ajoutées.';list=list.slice(0,Math.max(room,0));}
  list.reduce(function(p,f){return p.then(function(){return shrink(f);});},Promise.resolve()).then(drawThumbs);
 }
 function shrink(f){
  return new Promise(function(res){
   if(!/^image\//.test(f.type)){res();return;}
   var img=new Image(),u=URL.createObjectURL(f);
   img.onload=function(){var M=1600,w=img.naturalWidth,h=img.naturalHeight,k=Math.min(1,M/Math.max(w,h));var c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
    var url=c.toDataURL('image/jpeg',0.82);S.photos.push({name:(f.name||'photo').replace(/\.[^.]+$/,'').replace(/[^\w\-]+/g,'_').slice(0,40)+'.jpg',url:url,data:url.split(',')[1]});res();};
   img.onerror=function(){URL.revokeObjectURL(u);var e=root.querySelector('#phe');if(e){e.className='em on';e.textContent='Une photo n’a pas pu être lue (format non pris en charge).';}res();};
   img.src=u;
  });
 }
 function post(payload){
  var ctl=new AbortController(),to=setTimeout(function(){ctl.abort();},40000);
  return fetch('/api/demande',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:ctl.signal}).then(function(r){clearTimeout(to);return r.json().catch(function(){return{ok:false};}).then(function(j){return{status:r.status,ok:r.ok&&j&&j.ok===true};});});
 }
 function fail(btn,label){
  busy=false;btn.disabled=false;btn.innerHTML=label;
  showErr('Votre demande n’a pas pu être envoyée. Rien n’a été transmis. Réessayez dans un instant ou appelez directement Alfred Mayer au <a href="tel:'+TEL+'" data-w="erreur-formulaire">'+PHONE+'</a>.');
  track('form_error');
 }
 function done(kind){
  track('generate_lead',{form_type:kind,motif:S.motif});
  root.innerHTML='<div class="ok step"><div class="ic" aria-hidden="true"></div><h3 class="q" tabindex="-1">'+(kind==='rappel'?'Demande de rappel envoyée':'Demande envoyée')+'</h3><p>Merci '+esc(S.nom.split(' ')[0])+'. Alfred Mayer vous rappelle au '+esc(S.tel)+'. Pour une demande urgente, vous pouvez aussi l’appeler au <a href="tel:'+TEL+'" data-w="confirmation">'+PHONE+'</a>.</p></div>';
  var h=root.querySelector('.q');if(h)h.focus();
 }
 function send(kind){
  if(busy)return;
  var btn=root.querySelector(kind==='rappel'?'[data-act=cbsend]':'[data-act=send]'),lab=btn.innerHTML;
  var e=root.querySelector('#er');if(e)e.hidden=true;
  if(kind==='rappel'){S.nom=root.querySelector('#c-nom').value.trim();S.tel=root.querySelector('#c-tel').value.trim();S.cp=root.querySelector('#c-cp').value.trim();
   var a=S.nom.length>=2,b=telOk(S.tel),c=cpOk(S.cp);fieldErr('nom',!a);fieldErr('tel',!b);fieldErr('cp',!c);if(!a||!b||!c)return;if(!root.querySelector('#c-ok').checked){showErr('Cochez la case de consentement pour continuer.');return;}}
  else{S.consent=root.querySelector('#f-ok').checked;if(!S.consent){showErr('Cochez la case de consentement pour envoyer votre demande.');return;}}
  var hp=root.querySelector('input[name=site_web]');
  var payload={type:kind,motif:S.motif,nature:S.nature,volume:S.volume,cp:S.cp,ville:S.ville,nom:S.nom,tel:S.tel,email:S.email,message:S.msg,consent:true,page:location.pathname,site_web:hp?hp.value:'',elapsed:Date.now()-S.t0,photos:kind==='rappel'?[]:S.photos.map(function(p){return{name:p.name,data:p.data};})};
  busy=true;btn.disabled=true;btn.innerHTML='<span class="spin"></span> Envoi en cours';
  post(payload).then(function(r){if(r.ok)done(kind);else fail(btn,lab);}).catch(function(){fail(btn,lab);});
 }
 root.addEventListener('click',function(ev){
  var rm=ev.target.getAttribute&&ev.target.getAttribute('data-rm');if(rm!==null&&rm!==undefined){S.photos.splice(+rm,1);drawThumbs();return;}
  var b=ev.target.closest('[data-act]');if(!b)return;var act=b.getAttribute('data-act');
  if(act==='callback'){collect();mode='cb';track('form_callback_open');render('.q');return;}
  if(act==='cbback'){mode='main';render('.q');return;}
  if(act==='cbsend'){send('rappel');return;}
  if(act==='send'){send('demande');return;}
  if(act==='back'){if(S.step>0){if(S.step<5)collect();S.step--;render();}return;}
  if(act==='next'){collect();if(!validate())return;if(!started){started=true;track('form_start');}track('form_step',{step:S.step+1});S.step++;render();var bar=root.getBoundingClientRect();if(bar.top<0)root.scrollIntoView({behavior:'smooth',block:'start'});}
 });
 root.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&ev.target.tagName==='INPUT'&&ev.target.type!=='checkbox'&&ev.target.type!=='radio'&&ev.target.type!=='file'){ev.preventDefault();var n=root.querySelector('[data-act=next],[data-act=cbsend]');if(n)n.click();}});
 render(false);
}
document.querySelectorAll('[data-form]').forEach(Form);
})();
