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
/* Ordem: as 4 perguntas de clique primeiro (passos 0–3), dados pessoais por último (passo 4). */
var KICK=['Leva menos de 1 minuto','Anotado.','Perfeito.','Última pergunta.'];
var sent=false, step=0, ans={}, DADOS=Q.length, total=Q.length+1, $=function(i){return document.getElementById(i)};
function render(foco){
  var enviando=step>DADOS;
  $('step').textContent=enviando?'Concluído':('0'+(step+1)+' / 0'+total);
  $('prog').style.width=(enviando||step>=total-1?100:(step+1)/(total+1)*100)+'%';
  $('sq').hidden=step>=DADOS; $('s0').hidden=step!==DADOS; $('send').hidden=!enviando;
  if(step<DADOS){
    var q=Q[step]; $('hi').textContent=KICK[step]||''; $('qt').textContent=q.t;
    $('back').hidden=step===0;
    var box=$('opts'); box.innerHTML='';
    q.o.forEach(function(label,i){var b=document.createElement('button');b.type='button';b.className='opt';
      if(ans[q.id]===label){b.setAttribute('aria-pressed','true');}
      var k=document.createElement('span');k.textContent='ABCDE'[i];b.appendChild(k);b.appendChild(document.createTextNode(label));
      b.onclick=function(){ans[q.id]=label;b.blur();step++;render(true);};box.appendChild(b);});
  }
  window.scrollTo(0,0);
  /* foco no título da etapa (leitores de tela), sem destacar nenhuma opção */
  var t=step<DADOS?$('qt'):(step===DADOS?$('dt'):null);
  if(foco&&t){t.focus({preventScroll:true});}
}
/* WhatsApp: máscara (67) 99999-9999 / (67) 3333-4444 */
function zapDigits(v){
  var d=String(v).replace(/\D/g,'');
  if(d.length>11&&d.slice(0,2)==='55'){d=d.slice(2);} /* colado com +55 */
  if(d.length>11&&d.charAt(0)==='0'){d=d.replace(/^0+/,'');} /* 0 de operadora */
  return d.slice(0,11);
}
function zapFormat(d){
  if(!d){return '';}
  if(d.length<=2){return '('+d;}
  var ddd='('+d.slice(0,2)+') ', r=d.slice(2);
  if(d.length<=6){return ddd+r;}
  if(d.length<=10){return ddd+r.slice(0,4)+'-'+r.slice(4);}
  return ddd+r.slice(0,5)+'-'+r.slice(5);
}
(function(){
  var z=$('zap');
  z.addEventListener('input',function(){
    var pos=z.selectionStart||0, antes=z.value.slice(0,pos).replace(/\D/g,'').length;
    var colado=z.value.replace(/\D/g,'').length>11; /* +55 removido: caret vai para o fim */
    var f=zapFormat(zapDigits(z.value));
    z.value=f;
    if(document.activeElement===z&&!colado){
      var i=0,c=0; while(i<f.length&&c<antes){if(/\d/.test(f.charAt(i))){c++;}i++;}
      try{z.setSelectionRange(i,i);}catch(e){}
    }
    if(z.getAttribute('aria-invalid')==='true'){validar(true);}
  });
  ['nome','cidade','email'].forEach(function(id){$(id).addEventListener('input',function(){if($(id).getAttribute('aria-invalid')==='true'){validar(true);}});});
  $('lgpd').addEventListener('change',function(){if(!$('err').hidden){validar(true);}});
})();
function zapOk(d){return /^[1-9]{2}\d{8,9}$/.test(d)&&(d.length===10||d.charAt(2)==='9');}
/* Valida a etapa de dados. silencioso=true só atualiza o estado enquanto a pessoa corrige. */
function validar(silencioso){
  var erros=[], campos=[];
  function marca(id,ok,msg){$(id).setAttribute('aria-invalid',ok?'false':'true');if(!ok){erros.push(msg);campos.push($(id));}}
  marca('nome',$('nome').value.trim().length>=2,'Preencha o seu nome.');
  marca('zap',zapOk(zapDigits($('zap').value)),'Confira o seu WhatsApp com DDD, por exemplo (67) 99999-9999.');
  marca('cidade',$('cidade').value.trim().length>=2,'Informe a sua cidade.');
  var em=$('email').value.trim();
  marca('email',!em||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em),'Confira o seu e-mail, ou deixe em branco.');
  if(!$('lgpd').checked){erros.push('Marque o aceite da Política de Privacidade para continuar.');campos.push($('lgpd'));}
  var e=$('err');
  if(erros.length){
    e.textContent=erros[0]; e.hidden=false;
    if(!silencioso){campos[0].focus();}
    return false;
  }
  e.hidden=true; return true;
}
$('go').onclick=function(){
  if(!validar(false)){return;}
  step=DADOS+1; finish();
};
$('back').onclick=function(){step=Math.max(0,step-1);render(true);};
$('back2').onclick=function(){step=DADOS-1;render(true);};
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
    email:dados.email||'',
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
  step=DADOS+1; render();
  if($('empresa').value){location.href='obrigado.html';return;} /* armadilha para robôs */
  if(sent){return;}
  if(!$('lgpd').checked||!Q.every(function(q){return ans[q.id];})){step=$('lgpd').checked?0:DADOS;render();return;}
  sent=true;
  $('send-status').textContent='Enviando…';
  $('send-retry').hidden=true;
  var partes=$('nome').value.trim().split(/\s+/).map(function(w){return w?w.charAt(0).toUpperCase()+w.slice(1):w;});
  var zap=zapDigits($('zap').value);
  if(zap.length<=11){zap='55'+zap;}
  var dados={
    firstname:partes[0]||'',
    lastname:partes.slice(1).join(' '),
    mobile:zap,
    city:$('cidade').value.trim()
  };
  /* e-mail agora é opcional: só vai ao CRM se foi preenchido (não sobrescreve com vazio) */
  var email=$('email').value.trim().toLowerCase();
  if(email){dados.email=email;}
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
  function done(){
    /* primeiro nome para a saudação do obrigado — fica no navegador, fora da URL */
    try{sessionStorage.setItem('drp_nome',partes[0]||'');}catch(e){}
    location.href='obrigado.html';
  }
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
