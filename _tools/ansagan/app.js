(()=>{const D=document,H=D.documentElement,$=(s,r=D)=>r.querySelector(s),A=(s,r=D)=>[...r.querySelectorAll(s)],kz=H.lang==='kk',t=(a,b)=>kz?b:a;
const G=(k,d)=>{try{const v=JSON.parse(localStorage.getItem('an_'+k));return v===null?d:v}catch(e){return d}},P=(k,v)=>{try{localStorage.setItem('an_'+k,JSON.stringify(v))}catch(e){}};
const nf=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0'),wa=x=>'https://wa.me/77474608096?text='+encodeURIComponent(x);
const say=x=>{const e=D.createElement('div');e.className='ts';e.setAttribute('role','status');e.textContent=x;D.body.append(e);setTimeout(()=>e.remove(),2000)};
// меню и настройки
const M=$('#menu');A('[data-menu]').forEach(b=>b.onclick=()=>M.showModal());M.onclick=e=>{if(e.target===M||e.target.closest('[data-x],nav a'))M.close()};
const theme=v=>{P('th',v);H.dataset.theme=v==='auto'?(matchMedia('(prefers-color-scheme:light)').matches?'light':'dark'):v;set()},set=()=>{const v=G('th','dark');A('[data-th]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.th===v));A('[data-bg]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.bg==='1')===!!G('big',0)));const m=$('meta[name=theme-color]');if(m)m.content=H.dataset.theme==='light'?'#ffffff':'#0E1824'};
A('[data-th]').forEach(b=>b.onclick=()=>theme(b.dataset.th));A('[data-bg]').forEach(b=>b.onclick=()=>{P('big',+b.dataset.bg);b.dataset.bg==='1'?H.dataset.big='':delete H.dataset.big;set()});set();
// избранное и каталог
let fav=G('fav',[]),kind='',open=false;const cards=A('#list .cd'),LIM=6,more=$('#more'),none=$('#none');
const draw=()=>{A('[data-fav]').forEach(b=>{const on=fav.includes(b.dataset.fav);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?t('Убрать из избранного','Таңдаулыдан алып тастау'):t('В избранное','Таңдаулыға'))});A('[data-fc]').forEach(i=>i.textContent=fav.length||'');
 if(!cards.length)return;const fb=$('[data-kind=fav]');if(fb)fb.hidden=!fav.length&&kind!=='fav';let n=0;cards.forEach(c=>{const ok=!kind||(kind==='fav'?fav.includes(c.dataset.id):c.dataset.k===kind);if(ok)n++;c.hidden=!ok||(!kind&&!open&&n>LIM)});none.hidden=!!n;more.hidden=!!kind||open||n<=LIM;A('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===kind))};
A('[data-fav]').forEach(b=>b.onclick=()=>{const i=b.dataset.fav,on=fav.includes(i);fav=on?fav.filter(x=>x!==i):[...fav,i];P('fav',fav);say(on?t('Убрано из избранного','Таңдаулыдан алынды'):t('Добавлено в избранное','Таңдаулыға қосылды'));draw()});
A('[data-kind]').forEach(b=>b.onclick=()=>{kind=b.dataset.kind;draw()});if(more)more.onclick=()=>{open=true;draw();const c=cards[LIM];c&&$('a',c).focus({preventScroll:true})};
A('[data-gofav]').forEach(b=>b.onclick=e=>{if(!cards.length)return;e.preventDefault();kind='fav';draw();$('#objects').scrollIntoView()});if(/[?&]fav/.test(location.search)&&cards.length){kind='fav';setTimeout(()=>$('#objects').scrollIntoView(),60)}draw();
// заявка: готовый текст в WhatsApp
const F=$('#form');if(F){const tab=k=>{A('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===k));A('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==k);F.dataset.on=k};A('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
 const by=()=>{if(/^#(sell|prodat)$/.test(location.hash))tab('sell');else if(location.hash==='#buy')tab('buy')};A('a[href$="#sell"]').forEach(a=>a.addEventListener('click',()=>tab('sell')));addEventListener('hashchange',by);by();
 F.onsubmit=e=>{e.preventDefault();const p=$(`[data-pane=${F.dataset.on}]`),L=[p.dataset.hi];A('fieldset',p).forEach(f=>{const c=$('input:checked',f);if(c)L.push($('legend',f).textContent+': '+c.value)});A('.fl',p).forEach(l=>{const v=$('input',l).value.trim();if(v)L.push($('span',l).textContent+': '+v)});open_(wa(L.join('\n')))}}
function open_(u){window.open(u,'_blank','noopener')}
// ипотека
const C=$('#calc');if(C){const go=()=>{const v=n=>+C.elements[n].value,p=v('p')*1e6,f=v('f'),y=v('y'),r=v('r'),s=p*(1-f/100),i=r/1200,n=y*12,m=s*i/(1-(1+i)**-n);A('input',C).forEach(x=>x.style.setProperty('--v',((x.value-x.min)/(x.max-x.min)*100)+'%'));
 const o={p:nf(v('p'))+t(' млн ₸',' млн ₸'),y:y+' '+t(y%10===1&&y!==11?'год':y%10>1&&y%10<5&&(y<10||y>20)?'года':'лет','жыл'),r:String(r).replace('.',',')+'%'};o.f=f+'% · '+String(Math.round(p*f/1e7)/10).replace('.',',')+' млн ₸';for(const k of['p','f','y','r'])$('#o_'+k).textContent=o[k];$('#o_m').textContent=nf(Math.round(m/100)*100);$('#o_s').textContent=nf(s)+' ₸';$('#o_o').textContent=nf(Math.round((m*n-s)/1000)*1000)+' ₸';
 $('#calcwa').href=wa(t('Здравствуйте, Ансаган! Хочу купить квартиру в ипотеку.\nСтоимость: ','Сәлеметсіз бе, Ансаған! Ипотекаға пәтер алғым келеді.\nБағасы: ')+o.p+t('\nВзнос: ','\nЖарнасы: ')+o.f+t('\nСрок: ','\nМерзімі: ')+o.y)};C.oninput=go;go()}
// поделиться
A('[data-share]').forEach(b=>b.onclick=async()=>{const u=location.href.split(/[?#]/)[0];try{if(navigator.share)await navigator.share({title:D.title,url:u});else{await navigator.clipboard.writeText(u);say(t('Ссылка скопирована','Сілтеме көшірілді'))}}catch(e){}});
})();
