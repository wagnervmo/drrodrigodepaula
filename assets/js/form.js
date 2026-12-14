/* ===== CONFIGURAÇÃO =====
   RD_PUBLIC_TOKEN: token público da conta RD Station Marketing
   (RD Station > Integrações > Tokens de API > token público).
   Enquanto estiver vazio, as respostas não são enviadas a lugar nenhum. */
var RD_PUBLIC_TOKEN = '';
var RD_CONVERSION_ID = 'lp-deep-plane-grupo';
/* ======================== */
var Q=[
 {id:'cf_incomodo',t:'O que mais te incomoda no rosto hoje?',o:['Papada e pescoço','Contorno da mandíbula (“buldogue”)','Sulcos e bigode chinês','Pálpebras caídas ou bolsas','Aparência cansada em geral']},
 {id:'cf_procedimento_anterior',t:'Você já fez algum procedimento no rosto?',o:['Botox, preenchimento ou fios, e não resolve mais','Já fiz cirurgia antes','Nunca fiz nada']},
 {id:'cf_prazo_cirurgia',t:'Quando você pretende fazer a cirurgia?',o:['Nos próximos 3 meses','Em 3 a 6 meses','Este ano ou no próximo','Só estou pesquisando']},
 {id:'cf_deslocamento',t:'Você consegue vir até o HP+ para a consulta e a cirurgia?',o:['Moro perto','Consigo viajar','Seria difícil']}
];
var sent=false, step=0, ans={}, total=Q.length+1, $=function(i){return document.getElementById(i)};
function first(){return ($('nome').value.trim().split(' ')[0]||'')}
function render(){
  $('step').textContent=step>Q.length?'Concluído':('0'+(step+1)+' / 0'+total);
  $('prog').style.width=Math.min(100,step/total*100)+'%';
  $('s0').hidden=step!==0; $('sq').hidden=!(step>=1&&step<=Q.length); $('send').hidden=step<=Q.length;
  if(step>=1&&step<=Q.length){
    var q=Q[step-1]; $('hi').textContent=first()?first()+',':''; $('qt').textContent=q.t;
    var box=$('opts'); box.innerHTML='';
    q.o.forEach(function(label,i){var b=document.createElement('button');b.type='button';b.className='opt';
      var k=document.createElement('span');k.textContent='ABCDE'[i];b.appendChild(k);b.appendChild(document.createTextNode(label));
      b.onclick=function(){ans[q.id]=label;step++;if(step>Q.length)finish();else render();};box.appendChild(b);});
    box.firstChild.focus({preventScroll:true});
  }
  window.scrollTo(0,0);
}
$('go').onclick=function(){
  var e=$('err');
  if(!$('nome').value.trim()||!$('zap').value.trim()){e.textContent='Preencha seu nome e WhatsApp para continuar.';e.hidden=false;return;}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('email').value.trim())){e.textContent='Confira o seu e-mail.';e.hidden=false;return;}
  if($('zap').value.replace(/\D/g,'').length<10){e.textContent='Confira o seu WhatsApp com DDD.';e.hidden=false;return;}
  if(!$('lgpd').checked){e.textContent='Marque o aceite para continuar.';e.hidden=false;return;}
  e.hidden=true;step=1;render();
};
$('back').onclick=function(){step=Math.max(0,step-1);render();};
function finish(){
  render();
  var payload={conversion_identifier:RD_CONVERSION_ID,name:$('nome').value.trim(),email:$('email').value.trim(),mobile_phone:$('zap').value.trim(),city:$('cidade').value.trim()};
  for(var k in ans)payload[k]=ans[k];
  var done=function(){location.href='obrigado.html';};
  if($('empresa').value){done();return;}            /* armadilha para robôs: pessoas não veem esse campo */
  if(sent){return;} sent=true;                       /* evita envio duplicado */
  if(!RD_PUBLIC_TOKEN){done();return;}
  fetch('https://api.rd.services/platform/conversions?api_key='+encodeURIComponent(RD_PUBLIC_TOKEN),{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({event_type:'CONVERSION',event_family:'CDP',payload:payload})
  }).then(done,done);
}
render();
