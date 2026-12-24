/* Integração SprintHub — configuração da clínica, sem token privado no navegador. */
var SPRINT_URL='https://rodrigodepauladr.sprinthub.app/js/shubfull.min.js?iname=rodrigodepauladr&burl=master';
/* Planilha da equipe (Google Apps Script). Vazio = não envia para planilha.
   Cole aqui a URL do App da Web (termina em /exec). Veja integracoes/planilha/LEIA-ME.md. */
var PLANILHA_URL='https://script.google.com/macros/s/AKfycbzmhvc7Y_L4i4xSjAHhv2astdVfT77xsHAZT7Ys8D36UBsQkGsKJ7Q83pb_Zeve7ptd/exec';
var PLANILHA_TOKEN='_LxUqiAfslEvTlI-zseljbFH'; /* opcional: o mesmo texto de TOKEN no Codigo.gs */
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
/* Carrega o SDK somente depois do consentimento e do preenchimento. */
var sprintLoading=null;
function loadSprint(){
  if(window.sprint && typeof window.sprint.recordLeadData==='function'){return Promise.resolve(window.sprint);}
  if(sprintLoading){return sprintLoading;}
  sprintLoading=new Promise(function(resolve,reject){
    var script=document.createElement('script'), timer, poll;
    function fail(){clearTimeout(timer);clearInterval(poll);script.remove();reject(new Error('SprintHub indisponível'));}
    function ready(){
      if(window.sprint && typeof window.sprint.recordLeadData==='function'){
        clearTimeout(timer);clearInterval(poll);resolve(window.sprint);
      }
    }
    script.src=SPRINT_URL;script.async=true;
    script.onerror=fail;
    timer=setTimeout(fail,10000);
    poll=setInterval(ready,100);
    document.body.appendChild(script);
  }).catch(function(e){sprintLoading=null;throw e;});
  return sprintLoading;
}
/* Cópia para a planilha da equipe: em paralelo, sem esperar resposta e sem
   interferir no envio ao SprintHub. Só uma vez por preenchimento. */
var planilhaSent=false;
function enviarPlanilha(dados){
  if(!PLANILHA_URL||planilhaSent||$('empresa').value||!$('lgpd').checked||!window.fetch){return;}
  planilhaSent=true;
  var linha={
    nome:$('nome').value.trim(),
    email:dados.email,
    whatsapp:dados.mobile,
    cidade:dados.city,
    pagina:location.origin+location.pathname,
    lgpd:true
  };
  if(PLANILHA_TOKEN){linha.token=PLANILHA_TOKEN;}
  Q.forEach(function(q){if(dados[q.id]){linha[q.id]=dados[q.id];}});
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){if(dados[k]){linha[k]=dados[k];}});
  try{
    fetch(PLANILHA_URL,{method:'POST',mode:'no-cors',keepalive:true,credentials:'omit',
      headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(linha)})
      .catch(function(){planilhaSent=false;}); /* falha de rede: tenta de novo no "Tentar novamente" */
  }catch(e){planilhaSent=false;}
}
function finish(){
  render();
  if($('empresa').value){location.href='obrigado.html';return;} /* armadilha para robôs */
  if(sent){return;}
  if(!$('lgpd').checked){step=0;render();return;}
  sent=true;
  $('send-status').textContent='Enviando…';
  $('send-retry').hidden=true;
  var partes=$('nome').value.trim().split(/\s+/);
  var zap=$('zap').value.replace(/\D/g,'');
  if(zap.length<=11){zap='55'+zap;}
  var dados={
    firstname:partes[0]||'',
    lastname:partes.slice(1).join(' '),
    email:$('email').value.trim().toLowerCase(),
    mobile:zap,
    city:$('cidade').value.trim()
  };
  Q.forEach(function(q){if(ans[q.id]){dados[q.id]=ans[q.id];}});
  /* Somente origem interna da campanha; sem identificadores publicitários individuais. */
  if($('origem').checked){
    var params=new URLSearchParams(location.search);
    ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){
      var v=params.get(k);if(v){dados[k]=v.slice(0,250);}
    });
  }
  enviarPlanilha(dados);
  function failure(){
    sent=false;
    $('send-status').textContent='Não conseguimos concluir o envio. Confira a sua conexão e tente novamente.';
    $('send-retry').hidden=false;
  }
  function done(){location.href='obrigado.html';}
  loadSprint().then(function(sdk){
    try{
      var result=sdk.recordLeadData(dados);
      if(result && typeof result.then==='function'){
        /* Se o CRM não responder em 15 s, mostra "Tentar novamente" em vez de travar em "Enviando…" */
        var settled=false, limite=setTimeout(function(){if(!settled){settled=true;failure();}},15000);
        result.then(function(){if(!settled){settled=true;clearTimeout(limite);done();}},
                    function(){if(!settled){settled=true;clearTimeout(limite);failure();}});
      }
      else if(result===false){failure();}
      else{
        /* O SDK pode não retornar confirmação. Este intervalo permite o início do envio,
           mas o recebimento deverá ser validado no CRM antes da publicação. */
        setTimeout(done,1200);
      }
    }catch(e){failure();}
  },failure);
}
$('send-retry').onclick=finish;
render();
