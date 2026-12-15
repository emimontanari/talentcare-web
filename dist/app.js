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
function showService(hash){
  const item = $$('.details details').find(el=>'#'+el.id===hash);
  if(item) {
    $$('.details details').forEach(d=>d.open=d===item);
    return item;
  }
}
$$('.categories a').forEach(link=>link.addEventListener('click',()=>showService(link.hash)));
window.addEventListener('hashchange',()=>showService(location.hash));
if(location.hash)showService(location.hash);
const processSteps = [
  ['Conocemos tu negocio, cómo trabajás y qué necesitás resolver. Antes de sugerir herramientas, nos tomamos el tiempo de entender el problema.', '“Mis clientes me piden turnos por WhatsApp. Mientras estoy atendiendo, no puedo revisar la agenda ni responderles.”'],
  ['Revisamos el proceso con tu equipo, detectamos dónde se pierde tiempo y comparamos alternativas que puedan funcionar con lo que ya usás.', 'Revisamos cómo se asignan los horarios, qué pasa con las cancelaciones y si el calendario actual permite consultar la disponibilidad.'],
  ['Presentamos una propuesta con las funciones, el alcance, los tiempos y la forma de trabajo. Acordamos juntos qué incluir en la primera versión.', 'Proponemos una agenda web para elegir servicio y horario. Acordamos cuándo sumar las confirmaciones y los recordatorios automáticos.'],
  ['Desarrollamos la herramienta por etapas. Te mostramos avances y probamos juntos que cada función resuelva lo que acordamos.', 'Probamos una reserva desde un celular, verificamos que se bloquee el horario y comprobamos que vuelva a quedar libre si alguien cancela.'],
  ['Acompañamos a tu equipo durante la puesta en marcha. El soporte posterior se organiza según el servicio que hayas contratado.', 'Cargamos los primeros horarios con el equipo y practicamos cómo mover o cancelar una reserva antes de abrir la agenda a los clientes.']
];
const sectors = [
  {title:'Agenda de turnos',icon:'app',rows:[['09:00','Higiene facial','Confirmado'],['10:30','Masajes','Disponible'],['12:00','Manicura','Confirmado']],text:'Una web con tratamientos y reservas online podría enviar recordatorios antes de cada turno y guardar el historial de cada cliente.'},
  {title:'Inventario de la tienda',icon:'globe',rows:[['A01','Silla de roble','12 unidades'],['A02','Mesa baja','Por reponer'],['A03','Lámpara de pie','6 unidades']],text:'Una tienda online podría conectar el catálogo con el inventario, descontar el stock de cada venta y enviar el pedido al equipo de despacho.'},
  {title:'Seguimiento de consultas',icon:'layers',rows:[['08:45','Consulta web','Recibida'],['10:15','Reunión inicial','Pendiente'],['11:30','Propuesta','Enviada']],text:'Un formulario en la web institucional podría registrar cada consulta en la ficha de un cliente y usar sus datos para preparar documentos y reportes.'},
  {title:'Seguimiento de pedidos',icon:'flow',rows:[['#205','Depósito central','Despachado'],['#206','Sucursal centro','Preparando'],['#207','Punto de retiro','Entregado']],text:'Una plataforma de gestión podría conectar depósito y distribución, mostrar el estado de los pedidos y generar un reporte diario de entregas.'},
  {title:'Reservas del salón',icon:'app',rows:[['20:00','Mesa para 2','Confirmada'],['20:30','Mesa para 4','Pendiente'],['21:00','Mesa para 6','Confirmada']],text:'Un sitio con menú y reservas online podría confirmar las mesas automáticamente y pasar los pedidos a cocina desde el salón.'}
];
function selection(selector,action){
  const list=$$(selector+' button');
  function pick(i){
    list.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    action(i);
  }
  list.forEach((button,i)=>{
    button.addEventListener('click',()=>pick(i));
    button.addEventListener('keydown',e=>{
      const move={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];
      if(!move)return;
      e.preventDefault();
      const next=(i+move+list.length)%list.length;
      pick(next); list[next].focus();
    })
  });
  pick(0);
}
selection('.step-list',i=>{
  $('.step-copy p').textContent=processSteps[i][0];
  $('.step-example p').textContent=processSteps[i][1];
});
selection('.sector-list',i=>{
  const sector=sectors[i];
  $('.mock-head span').textContent=sector.title;
  $('.mock-head use').setAttribute('href','#'+sector.icon);
  $('.mock-content').replaceChildren(...sector.rows.map(row=>{
    const line=document.createElement('div');line.className='mock-row';
    for(const value of row){const field=document.createElement('span');field.textContent=value;line.append(field)}
    return line;
  }));
  $('#usecase').textContent=sector.text;
});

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
