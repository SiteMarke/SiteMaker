(function(){
var PH='77787000597';
function wa(t){return 'https://wa.me/'+PH+'?text='+encodeURIComponent(t)}
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
$$('[data-wa]').forEach(function(a){a.href=wa(a.dataset.wa);a.target='_blank';a.rel='noopener'});
var y=$('#yr');if(y)y.textContent=new Date().getFullYear();

/* настройки: размер текста, анимации, «Хотите похожий сайт» */
var o=$('#smOv'),K='/riza-design/';
function ls(k,v){try{if(v===undefined)return localStorage.getItem(K+k);localStorage.setItem(K+k,v)}catch(e){}}
function fs(v){document.documentElement.style.fontSize=(16*v)+'px';$$('[data-fs]',o).forEach(function(b){b.classList.toggle('on',b.dataset.fs==v)})}
function an(v){document.documentElement.classList.toggle('no-anim',v=='0');$$('[data-an]',o).forEach(function(b){b.classList.toggle('on',b.dataset.an==v)})}
var f=ls('fs');if(f)fs(f);var a=ls('an');if(a)an(a);
document.addEventListener('click',function(e){if(e.target.closest('[data-settings]')){o.hidden=false;return}
  if(e.target===o||e.target.id==='smX'){o.hidden=true;return}
  var b=e.target.closest('[data-fs]');if(b){fs(b.dataset.fs);ls('fs',b.dataset.fs)}
  b=e.target.closest('[data-an]');if(b){an(b.dataset.an);ls('an',b.dataset.an)}});
document.addEventListener('keydown',function(e){if(e.key==='Escape')o.hidden=true});

/* просмотр фото на страницах разделов */
var gal=$('.gal'),lb=$('#lb');
if(gal&&lb){
  var list=$$('img',gal),li=$('#lbi'),lc=$('#lbc'),lw=$('#lbw'),idx=0;
  function show(i){idx=(i+list.length)%list.length;var im=list[idx];li.src=im.src;li.alt=im.alt;lc.textContent=im.alt+' · '+(idx+1)+' / '+list.length;lw.href=wa('Здравствуйте! Увидел(а) на сайте работу «'+im.alt+'». Хочу похожую мебель — подскажите, пожалуйста.')}
  gal.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;show(+b.dataset.i);lb.hidden=false;document.body.style.overflow='hidden'});
  function close(){lb.hidden=true;document.body.style.overflow=''}
  $('#lbx').onclick=close;$('#lbp').onclick=function(){show(idx-1)};$('#lbn').onclick=function(){show(idx+1)};
  lb.addEventListener('click',function(e){if(e.target===lb)close()});
  addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key=='Escape')close();if(e.key=='ArrowLeft')show(idx-1);if(e.key=='ArrowRight')show(idx+1)});
  var sx=null;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  lb.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)show(idx+(dx<0?1:-1));sx=null});
}

/* нижняя панель: появляется после заголовка, прячется у кнопок внизу */
var bar=$('#bar');
if(bar&&'IntersectionObserver' in window){var past=false,end=false;function u(){bar.classList.toggle('on',past&&!end)}
  new IntersectionObserver(function(es){past=!es[0].isIntersecting;u()}).observe($('h1'));
  new IntersectionObserver(function(es){end=es[0].isIntersecting;u()}).observe($('.btns'));
}else if(bar)bar.classList.add('on');
var t=$('.tabs .on');if(t&&t.scrollIntoView)t.scrollIntoView({block:'nearest',inline:'center'});
})();
