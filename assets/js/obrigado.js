/* Saudação pelo primeiro nome, guardado pelo formulário no sessionStorage (nunca na URL). */
(function(){
  var nome='';
  try{nome=(sessionStorage.getItem('drp_nome')||'').trim();}catch(e){}
  nome=nome.split(/\s+/)[0].replace(/[^A-Za-zÀ-ÖØ-öø-ÿ'’-]/g,'').slice(0,30);
  if(nome.length<2){return;}
  nome=nome.charAt(0).toLocaleUpperCase('pt-BR')+nome.slice(1).toLocaleLowerCase('pt-BR');
  var h=document.getElementById('titulo');
  if(!h){return;}
  var em=document.createElement('em');em.textContent='1 toque.';
  h.textContent=nome+', falta só ';
  h.appendChild(em);
  document.title=nome+', falta só 1 toque — entre no grupo';
})();
