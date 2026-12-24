(function(){
/* ---- antes e depois ---- */
var cases=[['assets/caso1-antes.webp','assets/caso1-depois.webp','Caso 01'],['assets/caso2-antes.webp','assets/caso2-depois.webp','Caso 02'],['assets/caso3-antes.webp','assets/caso3-depois.webp','Caso 03']];
var ba=document.getElementById('ba'),r=document.getElementById('ba-range'),dep=document.getElementById('ba-depois'),ant=document.getElementById('ba-antes'),line=document.getElementById('ba-line'),knob=document.getElementById('ba-knob');
function set(v){v=Math.max(0,Math.min(100,v));dep.style.clipPath='inset(0 0 0 '+v+'%)';line.style.left=v+'%';knob.style.left=v+'%';r.value=v;}
function fromX(x){var b=ba.getBoundingClientRect();set((x-b.left)/b.width*100);}
var drag=false,sx=0,sy=0,dir=null;
ba.addEventListener('pointerdown',function(e){drag=true;sx=e.clientX;sy=e.clientY;dir=e.pointerType==='mouse'?'x':null;if(dir==='x'){ba.setPointerCapture(e.pointerId);fromX(e.clientX);}});
ba.addEventListener('pointermove',function(e){if(!drag)return;if(!dir){var dx=Math.abs(e.clientX-sx),dy=Math.abs(e.clientY-sy);if(dx<6&&dy<6)return;dir=dx>dy?'x':'y';if(dir==='x')ba.setPointerCapture(e.pointerId);}if(dir==='x')fromX(e.clientX);});
['pointerup','pointercancel'].forEach(function(ev){ba.addEventListener(ev,function(e){if(drag&&!dir)fromX(e.clientX);drag=false;dir=null;});});
r.addEventListener('input',function(){set(+r.value)});
var btns=document.querySelectorAll('.ba-btn');
var cap=document.getElementById('ba-cap');
btns.forEach(function(b){b.addEventListener('click',function(){var c=cases[+b.dataset.caso];ant.src=c[0];dep.src=c[1];ant.alt='Antes — '+c[2];dep.alt='Depois — '+c[2];set(50);btns.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
  /* legenda padronizada: "Caso 0X · detalhe" (visível no celular, onde a lista mostra só o número) */
  if(cap){var sm=b.querySelector('small');cap.textContent=c[2]+(sm?' · '+sm.textContent:'');}
});});
/* ---- perguntas ---- */
document.querySelectorAll('details.faq').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)document.querySelectorAll('details.faq').forEach(function(o){if(o!==d)o.open=false})})});
/* ---- carrossel do hospital ---- */
var tr=document.getElementById('hp-track'),slides=tr.children,n=slides.length,dots=document.getElementById('hp-dots'),cur=0,timer;
for(var k=0;k<n;k++){(function(k){var d=document.createElement('button');d.type='button';d.setAttribute('aria-label','Foto '+(k+1));d.onclick=function(){go(k);stop();};dots.appendChild(d);})(k);}
function mark(){[].forEach.call(dots.children,function(d,k){d.setAttribute('aria-current',k===cur)});}
function go(k){cur=(k+n)%n;tr.scrollTo({left:cur*tr.clientWidth,behavior:'smooth'});mark();}
tr.addEventListener('scroll',function(){var k=Math.round(tr.scrollLeft/tr.clientWidth);if(k!==cur){cur=k;mark();}},{passive:true});
document.getElementById('hp-prev').onclick=function(){go(cur-1);stop();};
document.getElementById('hp-next').onclick=function(){go(cur+1);stop();};
function stop(){clearInterval(timer);}
tr.addEventListener('pointerdown',stop,{passive:true});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){timer=setInterval(function(){go(cur+1)},5500);}
window.addEventListener('resize',function(){tr.scrollLeft=cur*tr.clientWidth;});
mark();
})();

/* CTA fixo no celular: aparece depois da capa e some quando outro botão de
   inscrição está na tela ou quando a seção final (#grupo) chega. */
(function(){
  var bar=document.getElementById('mcta');
  if(!bar||!('IntersectionObserver' in window)){return;}
  var link=bar.querySelector('a'), hero=document.querySelector('.hero'), fim=document.getElementById('grupo');
  var inline=[].slice.call(document.querySelectorAll('[data-cta]'));
  var st={hero:true,fim:false,inline:{}};
  function update(){
    var algumInline=Object.keys(st.inline).some(function(k){return st.inline[k];});
    var on=!st.hero&&!st.fim&&!algumInline;
    bar.classList.toggle('on',on);
    bar.setAttribute('aria-hidden',on?'false':'true');
    if(on){link.removeAttribute('tabindex');}else{link.setAttribute('tabindex','-1');}
  }
  new IntersectionObserver(function(es){es.forEach(function(e){st.hero=e.isIntersecting;});update();}).observe(hero);
  /* a seção final conta como "chegou" também depois de passar por ela (rodapé) */
  new IntersectionObserver(function(es){es.forEach(function(e){st.fim=e.isIntersecting||e.boundingClientRect.top<0;});update();}).observe(fim);
  var io=new IntersectionObserver(function(es){es.forEach(function(e){st.inline[inline.indexOf(e.target)]=e.isIntersecting;});update();});
  inline.forEach(function(el){io.observe(el);});
})();

/* Preserva a origem da campanha entre as páginas, sem enviar identificadores à Meta. */
(function(){
  var q=new URLSearchParams(location.search);
  var campaign=new URLSearchParams();
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){
    var v=q.get(k);if(v){campaign.set(k,v.slice(0,250));}
  });
  if(!campaign.toString()){return;}
  document.querySelectorAll('a[href="formulario.html"]').forEach(function(a){
    a.href='formulario.html?'+campaign.toString();
  });
})();

/* Capa: leve parallax/inclinação com o mouse (só desktop com mouse, sem "reduzir movimento"). */
(function(){
  var hero=document.querySelector('.hero');
  if(!hero||!window.matchMedia||!matchMedia('(hover:hover) and (pointer:fine) and (min-width:821px)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches){return;}
  var raf=0,mx=0,my=0;
  function apply(){raf=0;hero.style.setProperty('--mx',mx.toFixed(3));hero.style.setProperty('--my',my.toFixed(3));}
  hero.addEventListener('mousemove',function(e){
    var b=hero.getBoundingClientRect();
    mx=Math.max(-1,Math.min(1,(e.clientX-b.left)/b.width*2-1));
    my=Math.max(-1,Math.min(1,(e.clientY-b.top)/b.height*2-1));
    if(!raf){raf=requestAnimationFrame(apply);}
  },{passive:true});
  hero.addEventListener('mouseleave',function(){mx=0;my=0;if(!raf){raf=requestAnimationFrame(apply);}});
})();
