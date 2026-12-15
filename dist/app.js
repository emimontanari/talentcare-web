'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const menu = $('.menu');
function menuState(isOpen) {
  menu.setAttribute('aria-expanded',String(isOpen));
  menu.setAttribute('aria-label',isOpen?'Cerrar menú':'Abrir menú');
  $('#mainnav').classList.toggle('visible',isOpen);
}
menu.addEventListener('click',()=>menuState(menu.getAttribute('aria-expanded')==='false'));
document.addEventListener('click',e=>{
  if(!e.target.closest('.menu')) menuState(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){menuState(false);menu.focus()}
});
const lowMotion = matchMedia('(prefers-reduced-motion: reduce)');
const easeOut = 'cubic-bezier(.2,.8,.2,1)';
const services = $$('.details details');
const effects = new WeakMap();
function openRow(row,open,instant=false) {
  if(row.classList.contains('is-open')===open && !instant) return;
  const inner=row.querySelector('.answer');
  const previous=effects.get(row);
  const initialHeight=row.open?inner.getBoundingClientRect().height:0;
  const opacity=row.open?getComputedStyle(inner).opacity:0;
  previous?.cancel();
  row.classList.toggle('is-open',open);
  row.querySelector('summary').setAttribute('aria-expanded',String(open));
  inner.inert=!open;
  if(instant||lowMotion.matches||!inner.animate){row.open=open;return}
  row.open=true;
  const height=inner.getBoundingClientRect().height;
  const fx=inner.animate([
    {height:initialHeight+'px',opacity,transform:open?'translateY(-5px)':'translateY(0)'},
    {height:(open?height:0)+'px',opacity:open?1:0,transform:open?'translateY(0)':'translateY(-6px)'}
  ],{duration:465,easing:easeOut});
  effects.set(row,fx);
  fx.onfinish=()=>{
    if(effects.get(row)!==fx)return;
    row.open=open;
    effects.delete(row);
    if(open && row.getBoundingClientRect().top<0 && row.getBoundingClientRect().bottom>0)
      row.scrollIntoView({block:'start',behavior:'smooth'});
  };
}
function chooseService(index,instant=false) {
  services.forEach((row,i)=>openRow(row,i===index,instant));
  if(index>=0)$$('.showcase').forEach((img,i)=>img.classList.toggle('current',i===index));
  $('.service-art').classList.toggle('rest',index<0);
}
function indexFromHash(){return services.findIndex(row=>'#'+row.id===location.hash)}
chooseService(Math.max(indexFromHash(),0),true);
services.forEach((row,i)=>row.querySelector('summary').addEventListener('click',event=>{
  event.preventDefault();
  const next=row.classList.contains('is-open')?-1:i;
  chooseService(next);
  if(indexFromHash()!==-1) history.replaceState(null,'',next<0?'#servicios':'#'+row.id);
}));
$$('.categories a').forEach((link,i)=>link.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  if(location.hash!==link.hash)history.pushState(null,'',link.hash);
  chooseService(i,true);
  const target=matchMedia('(max-width:740px)').matches?services[i]:$('.services');
  target.scrollIntoView({block:'start'});
  services[i].querySelector('summary').focus({preventScroll:true});
}));
window.addEventListener('hashchange',()=>{const i=indexFromHash();if(i>=0)chooseService(i,true)});

const processSteps = [
  ['Conocemos tu negocio, cómo trabajás y qué necesitás resolver. Antes de sugerir herramientas, nos tomamos el tiempo de entender el problema.', '“Mis clientes me piden turnos por WhatsApp. Mientras estoy atendiendo, no puedo revisar la agenda ni responderles.”'],
  ['Revisamos el proceso con tu equipo, detectamos dónde se pierde tiempo y comparamos alternativas que puedan funcionar con lo que ya usás.', 'Revisamos cómo se asignan los horarios, qué pasa con las cancelaciones y si el calendario actual permite consultar la disponibilidad.'],
  ['Presentamos una propuesta con las funciones, el alcance, los tiempos y la forma de trabajo. Acordamos juntos qué incluir en la primera versión.', 'Proponemos una agenda web para elegir servicio y horario. Acordamos cuándo sumar las confirmaciones y los recordatorios automáticos.'],
  ['Desarrollamos la herramienta por etapas. Te mostramos avances y probamos juntos que cada función resuelva lo que acordamos.', 'Probamos una reserva desde un celular, verificamos que se bloquee el horario y comprobamos que vuelva a quedar libre si alguien cancela.'],
  ['Acompañamos a tu equipo durante la puesta en marcha. El soporte posterior se organiza según el servicio que hayas contratado.', 'Cargamos los primeros horarios con el equipo y practicamos cómo mover o cancelar una reserva antes de abrir la agenda a los clientes.']
];
// All slides share a grid cell, so a transition never moves the next section.
const stepArea=$('.step-viewport');
const firstStep=stepArea.querySelector('.step-body');
processSteps.forEach(([action,example],i)=>{
  const panel=i?firstStep.cloneNode(true):firstStep;
  const button=$$('.step-list button')[i];
  const title=button.lastChild.textContent.trim();
  button.setAttribute('aria-label',button.querySelector('small').textContent+' '+title);
  const heading=panel.querySelector('h3')||document.createElement('h3');
  heading.textContent=title;
  panel.querySelector('.step-copy').prepend(heading);
  panel.querySelector('.step-copy p').textContent=action;
  panel.querySelector('.step-example p').textContent=example;
  if(!i)panel.querySelector("span").insertAdjacentHTML("afterbegin",'<svg aria-hidden="true"><use href="#message"/></svg>');
  if(i)stepArea.append(panel);
});
function pickers(selector,start,onChange){
  const parent=$(selector);
  const buttons=[...parent.querySelectorAll('button')];
  let current=-1;
  function pick(i){
    if(i<0||i>=buttons.length)return;
    if(i===current && selector!=='.sector-list')return;
    const prev=current;
    current=i;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    parent.style.setProperty('--pos',i);
    onChange(i,prev,buttons);
  }
  buttons.forEach((button,i)=>{
    button.addEventListener('click',()=>pick(i));
    button.addEventListener('keydown',e=>{
      const move={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];
      if(!move && e.key!=='Home' && e.key!=='End')return;
      e.preventDefault();
      const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+move+buttons.length)%buttons.length;
      pick(next);buttons[next].focus({preventScroll:true});
    })
  });
  pick(start);
  return offset=>pick(current+offset);
}
function slide(items,i) {
  items.forEach((el,j)=>{
    el.inert=i!==j;
    el.setAttribute('aria-hidden',String(i!==j));
    el.classList.toggle('active',i===j);
    el.classList.toggle('past',j<i);
  });
}
const steps=$$('.step-body'),demos=$$('.example');
const stepBy=pickers('.step-list',0,i=>slide(steps,i));
const sectorBy=pickers('.sector-list',0,(i,prev)=>{
  slide(demos,i);
  if(prev>=0&&matchMedia('(max-width:740px)').matches){
    const demo=$('.demo'),rect=demo.getBoundingClientRect();
    if(rect.bottom>innerHeight-12)demo.scrollIntoView({block:'end'});
  }
});
function swipe(el,select){
  let x,y;
  el.addEventListener('touchstart',e=>{
    if(e.touches.length!==1||e.target.closest('button')){x=undefined;return}
    x=e.touches[0].clientX;y=e.touches[0].clientY;
  },{passive:true});
  el.addEventListener('touchend',e=>{
    if(x===undefined)return;
    const t=e.changedTouches[0],dx=t.clientX-x,dy=t.clientY-y;
    if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.8)select(dx<0?1:-1);
    x=undefined;
  },{passive:true});
}
swipe(stepArea,stepBy);
swipe($('.demo'),sectorBy);
function result(control,msg){
  const notification=$(control).closest('.stage').querySelector('.receipt');
  notification.querySelector('span').textContent=msg;
  if(!lowMotion.matches && notification.animate && notification.closest('.active')){
    notification.getAnimations().forEach(a=>a.cancel());
    notification.animate([{transform:'translateY(5px) scale(.98)',opacity:.58},{transform:'none',opacity:1}],{duration:340,easing:easeOut});
  }
}
let day=1,slot=1;
const days=['lunes 12','martes 13','miércoles 14','jueves 15','viernes 16'];
const times=[['10:00','13:00','15:30'],['09:00','11:30','16:00'],['10:30','12:15','17:00'],['08:00','10:00','14:00'],['11:00','13:00','18:00']];
function schedule(){
  $$('.hours button').forEach((b,i)=>b.textContent=times[day][i]);
  result('.scheduler','Recordatorio para el '+days[day]+', '+times[day][slot]);
}
pickers('.dates',day,i=>{day=i;schedule()});
pickers('.hours',slot,i=>{slot=i;schedule()});
const countButtons=$$('.counter button');
let amount=2;
countButtons.forEach((button,i)=>button.addEventListener('click',()=>{
  amount=Math.min(12,Math.max(1,amount+(i?1:-1)));
  $('.counter output').textContent=amount;
  countButtons[0].disabled=amount===1;
  countButtons[1].disabled=amount===12;
  $('.stock-line b').textContent=(12-amount)+' de 12';
  $('.level div').style.transform='scaleX('+((12-amount)/12)+')';
  result('.shop',amount===1?'1 unidad reservada en la tienda':amount+' unidades reservadas en la tienda');
}));
pickers('.mail-pick',0,i=>{
  $('.mail-copy b').textContent=i?'Propuesta para revisar':'Consulta de Julia';
  $('.mail-copy span').textContent=i?'Hola, Julia. El jueves tenemos un horario a las 16:30. ¿Te sirve para visitar el departamento?':'¿Podría visitar el departamento de dos ambientes el jueves por la tarde?';
  result('.inbox',i?'Borrador listo para revisar':'Consulta vinculada a la propiedad');
});
pickers('.route',1,(i,prev,buttons)=>{
  buttons.forEach((b,j)=>b.classList.toggle('done',j<=i));
  $('.status-copy').textContent=['El pedido está listo para retirar.','El transporte salió del depósito.','La sucursal confirmó la recepción.'][i];
  result('.transit',['Aviso de retiro para el transportista','La sucursal recibió el aviso de salida','Entrega incluida en el reporte diario'][i]);
});
pickers('.floor',1,i=>result('.dining','Mesa 0'+(i+1)+' reservada para '+((i+1)*2)+' personas'));
// Keep the first paint still, and animate subsequent user choices.
requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add('interactive')));

// Esta vista previa solo prepara borradores locales hasta que se definan los canales.
const contact={wa:'',mail:''};
const brief=$('#brief'),dialog=$('#preview'),draft=$('#draft'),forward=$('#forward');
let channel='mail';
function destination(){
  if(!contact[channel]){forward.hidden=true;forward.removeAttribute('href');return}
  forward.hidden=false;
  forward.textContent=channel==='wa'?'Abrir WhatsApp':'Abrir correo';
  const txt=encodeURIComponent(draft.value);
  forward.href=channel==='wa'?'https://wa.me/'+contact.wa+'?text='+txt:'mailto:'+contact.mail+'?subject=Consulta%20para%20Talentcare&body='+txt;
}
function prepare(type){
  channel=type;
  const name=$('#name').value.trim(), email=$('#email').value.trim(), idea=$('#idea').value.trim();
  draft.value=['Hola, Talentcare.'+(name?' Soy '+name+'.':''),idea||'Me gustaría conversar sobre una necesidad de mi negocio.',email?'Mi correo es '+email+'.':''].filter(Boolean).join('\n\n');
  const via=type==='wa'?'WhatsApp':'correo';
  $('#dialog-title').textContent='Consulta por '+via;
  $('#notice').textContent=contact[type]?'Revisá el mensaje antes de abrir tu aplicación de '+via+'.':'Vista de prueba. El canal de '+via+' todavía no está configurado. Podés editar y copiar tu mensaje. No se envió nada.';
  $('#feedback').textContent='';
  destination();
  dialog.showModal();
}
$$('[data-send]').forEach(b=>b.addEventListener('click',()=>prepare(b.dataset.send)));
brief.addEventListener('submit',e=>{
  e.preventDefault();
  if(!$('#name').value.trim()||!$('#idea').value.trim()){
    let input=!$('#name').value.trim()?$('#name'):$('#idea');
    input.setCustomValidity('Completá este campo.');input.reportValidity();input.addEventListener('input',()=>input.setCustomValidity(''),{once:true});return;
  }
  prepare(contact.mail||!contact.wa?'mail':'wa');
});
draft.addEventListener('input',()=>{destination();$('#feedback').textContent=''});
$('.dismiss').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
});
$('#copy').addEventListener('click',async()=>{
  let ok=false;
  try{await navigator.clipboard.writeText(draft.value);ok=true}
  catch{draft.focus();draft.select();try{ok=document.execCommand('copy')}catch{}}
  $('#feedback').textContent=ok?'Mensaje copiado.':'Seleccioná el texto y usá la opción de copiar de tu dispositivo.';
});
