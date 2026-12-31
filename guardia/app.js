(function(){
'use strict';
var API='https://script.google.com/macros/s/AKfycbz5npXEISxGTt1_cb-VnTNyK7YIsZ067u-yex1I3sHRaPuRNIsh0aoudgk89-1KnCRh/exec';
var $=function(i){return document.getElementById(i)},G=function(k,d){try{var x=localStorage.getItem('ing_'+k);return x===null?d:JSON.parse(x)}catch(e){return d}},S=function(k,v){try{localStorage.setItem('ing_'+k,JSON.stringify(v))}catch(e){}};
var clave=G('clave',''),guardia=G('guardia',''),lista=G('lista',[]),estado=G('estado',{}),cola=G('cola',[]),prueba=G('prueba',true),enLinea=true,act=null,num=1,flujo=null,ultimo='',ultT=0,ocupado=false;
var nz=function(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()};
var esc=function(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var per=function(n){return n===1?'1 persona':n+' personas'};
/* lo que dice el Drive + lo que este celular aún no ha podido enviar */
function est(c){var x=estado[c]||[0,'',''],n=x[0],a=x[1],b=x[2];cola.forEach(function(v){if(v.c!==c)return;n=Math.max(0,n+v.n);var h=hora(v.t);if(n===0){a='';b=''}else if(v.n>0){if(!a)a=h;b=h}});return[n,a,b]}
function hora(t){return new Date(t).toLocaleTimeString('es-EC',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'America/Guayaquil'})}
function pinta(){var e=0,t=0,vis={};lista.forEach(function(g){vis[g.c]=1;if(g.e==='Confirmado')t+=g.k;e+=est(g.c)[0]});$('cont').innerHTML=e+' <small>de '+t+' ya ingresaron</small>';$('pru').hidden=!prueba;var r=$('red');r.className=enLinea&&!cola.length?'':'off';r.textContent=!enLinea?'Sin internet'+(cola.length?' · '+cola.length+' por enviar':''):cola.length?'Enviando '+cola.length:'En línea'}
function pide(url,op){var c=new AbortController(),t=setTimeout(function(){c.abort()},25000);op=op||{};op.signal=c.signal;return fetch(url,op).then(function(r){return r.json()}).finally(function(){clearTimeout(t)})}
function baja(full,fresca){return pide(API+'?a='+(full?'lista':'estado')+(fresca?'&f=1':'')+'&p='+encodeURIComponent(clave)).then(function(d){if(!d.ok){if(d.error==='clave')throw{clave:1};throw d}enLinea=true;if(d.prueba!==prueba){prueba=d.prueba;S('prueba',prueba)}if(d.lista){lista=d.lista;S('lista',lista)}estado=d.estado;S('estado',estado);pinta();return d})}
function sube(){if(ocupado||!cola.length)return Promise.resolve();ocupado=true;var env=cola.slice(0,100);return pide(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({p:clave,eventos:env})}).then(function(d){if(!d.ok)throw d;var h={};d.hechos.forEach(function(i){h[i]=1});cola=cola.filter(function(v){return!h[v.id]});S('cola',cola);estado=d.estado;S('estado',estado);enLinea=true}).catch(function(){enLinea=false}).then(function(){ocupado=false;pinta();if(cola.length&&enLinea)return sube()})}
var vuelta=0;function sinc(){vuelta++;(cola.length?sube():Promise.resolve()).then(function(){return baja(vuelta%9===0||!lista.length)}).catch(function(e){if(e&&e.clave){sale();return}enLinea=false;pinta()})}
function sale(){clave='';S('clave','');apaga();$('app').hidden=true;$('login').hidden=false}
/* ---- ficha del invitado ---- */
var viendo='';
function abre(c,qr,rev){var g=lista.find(function(x){return x.c===c});if(!rev)suena(g&&g.e==='Confirmado'&&!est(c)[0]);
 if(!g){act=null;viendo=c;var mu=/^MUESTRA/.test(c),bu=qr&&!mu&&c!=='?'&&!rev&&enLinea;$('hoja').className=mu?'d':'r';$('cu').innerHTML=mu?'<div class="e">TARJETA DE MUESTRA</div><h2>El lector funciona bien</h2><div class="m">Esta tarjeta es solo un ejemplo y no pertenece a ningún invitado. Pruebe con una de las tarjetas enviadas.</div>':bu?'<div class="e">BUSCANDO…</div><h2>Un momento</h2><div class="m">Actualizando la lista de invitados.</div>':'<div class="e">CÓDIGO NO RECONOCIDO</div><h2>'+(c==='?'?'No es una tarjeta de ingreso':'No está en la lista')+'</h2><div class="m">Búsquelo por su nombre en «Buscar» o consulte con la familia.</div>'+(c==='?'?'':'<div class="m"><small>Código leído</small>'+esc(c)+'</div>');
 if(bu)baja(true,true).catch(function(){}).then(function(){if(viendo===c&&!$('hoja').hidden)abre(c,true,true)});pie('<button class="g" data-a="buscar">Buscar por nombre</button><button class="s" data-a="cierra">Volver</button>');$('hoja').hidden=false;return}
 act=g;viendo=c;if(!rev&&enLinea)confirma(c,qr);var x=est(c),ya=x[0],falta=Math.max(0,g.k-ya),cl,tit,sub,m='';
 if(ya>=g.k){cl='a';tit=qr?'ESTE CÓDIGO YA SE USÓ':'YA INGRESARON';sub='Ingresaron '+per(ya)+' a las '+x[1]+(x[2]!==x[1]?' (el último grupo, '+x[2]+')':'');m='<div class="m"><small>Atención</small>Puede que hayan reenviado la tarjeta. Verifique quién la presenta antes de permitir el ingreso.</div>'}
 else if(ya){cl='d';tit='INGRESO PARCIAL';sub='Ya ingresaron '+ya+' de '+g.k+' ('+x[1]+'). Faltan '+falta}
 else if(g.e==='Confirmado'){cl='v';tit='CONFIRMADO';sub=per(g.k)}
 else if(g.e==='No asiste'){cl='r';tit='AVISÓ QUE NO ASISTIRÍA';sub='Invitación para '+per(g.k)}
 else if(g.e==='Pendiente'){cl='a';tit='NO HA CONFIRMADO';sub='Invitación para '+per(g.k)}
 else{cl='a';tit='POR REVISAR';sub='Invitación para '+per(g.k)}
 if(g.m)m+='<div class="m"><small>'+(g.e==='No asiste'?'Lo que respondió':'Nota')+'</small>'+esc(g.m)+'</div>';
 if((g.e==='Pendiente'||g.e==='No asiste')&&!ya)m+='<div class="m">Consulte con la familia antes de permitir el ingreso.</div>';
 $('hoja').className=cl;$('cu').innerHTML='<div class="e">'+tit+'</div><h2>'+esc(g.n)+'</h2><div class="k">'+sub+'</div>'+m+(g.a.length?'<ul>'+g.a.map(function(p){return'<li class="'+(p[1]==='n'&&g.e!=='No asiste'?'n':'')+'">'+esc(p[0])+(g.e==='Confirmado'&&p[1]==='p'?' (sin confirmar)':'')+'</li>'}).join('')+'</ul>':'');
 num=falta||1;var b='<div class="st"><button data-a="menos" aria-label="Menos">−</button><div><b id="nu">'+num+'</b></div><button data-a="mas" aria-label="Más">+</button></div>';
 var cta=ya>=g.k?'Registrar de todos modos':g.e==='Confirmado'?'Registrar ingreso':'Autorizado: registrar ingreso';
 pie(ya>=g.k?'<button class="g" data-a="cierra">Volver</button><button class="s" data-a="otra">Permitir otro ingreso</button><button class="s" data-a="deshacer">Corregir: fue un error</button>':b+'<button class="g" data-a="entra">'+cta+'</button>'+(ya?'<button class="s" data-a="deshacer">Corregir: fue un error</button>':'')+'<button class="s" data-a="cierra">Volver sin registrar</button>');
 $('hoja').hidden=false}
/* otro guardia pudo registrar el mismo código hace un segundo: se revisa en el Drive y se corrige la pantalla */
function confirma(c,qr){var a=est(c)[0];(cola.length?sube():Promise.resolve()).then(function(){return baja(false)}).then(function(){if(viendo===c&&act&&!$('hoja').hidden&&est(c)[0]!==a){suena(false);abre(c,qr,true)}}).catch(function(){})}
function pie(h){$('pie').innerHTML=h}
function cierra(){$('hoja').hidden=true;act=null;viendo='';ultT=Date.now();if(!$('bus').hidden)busca()}
function evento(n,x){var v={id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),c:act.c,n:n,t:Date.now(),g:guardia};if(x)v.x=1;cola.push(v);S('cola',cola);pinta();var g=act,t0=est(g.c)[0];viendo='ok'+v.id;sube().then(function(){var t=est(g.c)[0];if(n>0&&!x&&t>g.k&&t>t0&&viendo==='ok'+v.id&&!$('hoja').hidden){suena(false);$('hoja').className='a';$('cu').innerHTML='<div class="e">ATENCIÓN</div><h2>'+esc(g.n)+'</h2><div class="k">Otro guardia registró esta misma tarjeta al mismo tiempo</div><div class="m">Van '+per(t)+' registradas y la invitación es para '+per(g.k)+'. Si es un error, búsquelo por su nombre y toque «Corregir».</div>'}})}
$('pie').onclick=function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.a;
 if(a==='cierra')cierra();else if(a==='buscar'){cierra();modo(2)}
 else if(a==='mas'||a==='menos'){num=Math.max(1,Math.min(20,num+(a==='mas'?1:-1)));$('nu').textContent=num}
 else if(a==='otra'){num=1;pie('<div class="st"><button data-a="menos">−</button><div><b id="nu">1</b></div><button data-a="mas">+</button></div><button class="g" data-a="entrax">Registrar de todos modos</button><button class="s" data-a="cierra">Volver sin registrar</button>')}
 else if(a==='deshacer'){var ya=est(act.c)[0];pie('<div style="text-align:center">¿Borrar el ingreso de '+per(ya)+'? Quedará como si no hubieran llegado.</div><button class="g" data-a="borra">Sí, corregir</button><button class="s" data-a="cierra">No, volver</button>')}
 else if(a==='borra'){evento(-est(act.c)[0]);cierra()}
 else if(a==='entra'||a==='entrax'){evento(num,a==='entrax');var n=num;$('hoja').className='v';$('cu').innerHTML='<div class="e">INGRESO REGISTRADO</div><h2>'+esc(act.n)+'</h2><div class="k">'+per(n)+' · '+hora(Date.now())+'</div>'+(enLinea?'':'<div class="m">Sin internet: quedó guardado en este celular y se enviará solo al volver la señal. No cierre sesión.</div>');pie('<button class="g" data-a="cierra">Siguiente invitado</button>');if(navigator.vibrate)navigator.vibrate(60)}};
/* ---- buscador ---- */
function busca(){var q=nz($('q').value).split(' ').filter(Boolean),h='',n=0;if(!q.length){$('res').innerHTML='<p style="color:var(--s);padding:14px 4px">Escriba el nombre o apellido. También encuentra a los acompañantes.</p>';return}
 lista.forEach(function(g){if(n>39)return;var t=g._t||(Object.defineProperty(g,'_t',{value:nz(g.n+' '+g.a.map(function(p){return p[0]}).join(' '))}),g._t);if(!q.every(function(w){return t.indexOf(w)>=0}))return;n++;var x=est(g.c)[0],e=x>=g.k?['d','Ya ingresó']:x?['d',x+' de '+g.k]:g.e==='Confirmado'?['','Confirmado']:g.e==='No asiste'?['n','No asiste']:['p',g.e];
 h+='<button class="it" data-c="'+esc(g.c)+'"><div><b>'+esc(g.n)+'</b><span>'+per(g.k)+(g.a.length?' · '+esc(g.a.map(function(p){return p[0]}).join(', ')):'')+'</span></div><i class="'+e[0]+'">'+e[1]+'</i></button>'});
 $('res').innerHTML=h||'<p style="padding:14px 4px">No hay nadie con ese nombre en la lista. Pruebe solo con el apellido.</p>'}
$('q').oninput=busca;$('res').onclick=function(e){var b=e.target.closest('.it');if(b){$('q').blur();abre(b.dataset.c,false)}};
function modo(m){$('cam').hidden=m!==1;$('bus').hidden=m!==2;$('n1').className=m===1?'on':'';$('n2').className=m===2?'on':'';if(m===2){busca();$('q').focus()}else if(!flujo)enciende()}
$('n1').onclick=function(){modo(1)};$('n2').onclick=function(){modo(2)};
/* ---- cámara ---- */
var cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true}),bd=null;try{if('BarcodeDetector'in window)bd=new BarcodeDetector({formats:['qr_code']})}catch(e){}
function enciende(){if(!navigator.mediaDevices){$('tip').textContent='Este navegador no permite usar la cámara. Abra el link en Chrome o Safari.';return}
 navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}}).then(function(s){flujo=s;$('v').srcObject=s;$('v').play();$('abrir').hidden=true;$('tip').textContent='Apunte al código QR del invitado';var t=s.getVideoTracks()[0],c=t.getCapabilities?t.getCapabilities():{};$('luz').hidden=!c.torch;t.onended=apaga;lee()}).catch(function(e){$('abrir').hidden=false;$('tip').textContent=e&&e.name==='NotAllowedError'?'Falta el permiso de la cámara. Toque el botón y elija «Permitir».':'No se pudo abrir la cámara. Toque el botón para intentar de nuevo.'})}
function apaga(){if(flujo)flujo.getTracks().forEach(function(t){t.stop()});flujo=null;$('abrir').hidden=false}
$('abrir').onclick=enciende;var luz=false;$('luz').onclick=function(){luz=!luz;flujo.getVideoTracks()[0].applyConstraints({advanced:[{torch:luz}]}).catch(function(){})};
function lee(){if(!flujo)return;var v=$('v'),sig=function(){setTimeout(lee,130)};if(!$('hoja').hidden||$('cam').hidden||v.readyState<2)return sig();
 var L=Math.min(v.videoWidth,v.videoHeight),k=Math.min(1,640/L);cv.width=cv.height=L*k;cx.drawImage(v,(v.videoWidth-L)/2,(v.videoHeight-L)/2,L,L,0,0,cv.width,cv.width);
 (bd?bd.detect(cv).then(function(r){return r[0]&&r[0].rawValue}).catch(function(){bd=null}):Promise.resolve(null)).then(function(t){if(!t&&!bd){var d=cx.getImageData(0,0,cv.width,cv.width),r=jsQR(d.data,cv.width,cv.width,{inversionAttempts:'dontInvert'});t=r&&r.data}if(t)leido(t);sig()},sig)}
function leido(t){if(!$('hoja').hidden)return;if(t===ultimo&&Date.now()-ultT<2500)return;ultimo=t;ultT=Date.now();var m=/\/pepe_birthday\/e\/\?([A-Z0-9]{6,12})$/.exec(t.trim());abre(m?m[1]:'?',true)}
var ac=null;function suena(ok){if(navigator.vibrate)navigator.vibrate(ok?80:[120,70,120]);try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=ok?1050:330;g.gain.value=.12;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+(ok?.12:.35))}catch(e){}}
/* ---- arranque ---- */
function entra(){$('login').hidden=true;$('app').hidden=false;pinta();enciende();try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(function(){})}catch(e){}}
$('login').onsubmit=function(e){e.preventDefault();clave=$('pin').value.replace(/\s/g,'');guardia=$('gua').value.trim();if(!clave)return;$('le').textContent='Comprobando…';baja(true).then(function(){S('clave',clave);S('guardia',guardia);$('le').textContent='';entra()}).catch(function(x){clave='';$('le').textContent=x&&x.clave?'La clave no es correcta.':'No hay conexión. Intente de nuevo.'})};
$('red').onclick=sinc;window.addEventListener('online',sinc);window.addEventListener('offline',function(){enLinea=false;pinta()});
document.addEventListener('visibilitychange',function(){if(document.hidden)return;if(clave){sinc();if(!flujo&&!$('cam').hidden)enciende();try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(function(){})}catch(e){}}});
(function late(){setTimeout(function(){if(clave&&!document.hidden)sinc();late()},18000+Math.random()*6000)})();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
if(clave&&lista.length){entra();sinc()}else{$('login').hidden=false;$('gua').value=guardia}
window.__ing={leido:leido,abre:abre,est:est};
})();
