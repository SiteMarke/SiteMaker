import fs from 'fs'; import vm from 'vm';
const w={}; vm.runInNewContext(fs.readFileSync(new URL('./calc.js',import.meta.url),'utf8'),{window:w,Math,Infinity});
const C=w.BECalc, f=(n)=>Math.round(n).toLocaleString('ru-RU'); let bad=0; const near=(a,b,t,m)=>{const ok=Math.abs(a-b)<=t; if(!ok)bad++; console.log(ok?'ok ':'BAD',m,f(a),'≈',f(b));};
// демо: 27 млн, 20%, 16,5%, 20 лет → 308 643
near(C.ann(21.6e6,16.5,240),308643,2,'аннуитет как в демо');
// официальная таблица «Наурыз» hcsbk.kz
for (const [S,p9,p7,p2,o7,o9] of [[15e6,151500,126500,58500,7861483,10261483],[20e6,202000,168700,81700,10969408,14169408],[30e6,303000,253000,128000,17185259,21985259],[36e6,363600,303600,155827,20914769,26674769]]) {
  const a=C.programs({P:S,D:S*.2,type:'new',own:'no'}).find(p=>p.id==='nauryz'), b=C.programs({P:S,D:S*.2,type:'new',own:'no',queue:true}).find(p=>p.id==='nauryz');
  near(a.pay,p9,120,`Наурыз ${S/1e6} млн 9%`); near(b.pay,p7,120,`Наурыз ${S/1e6} млн 7%`); near(a.pay2,p2,60,'  второй этап'); near(a.over,o9,30000,'  переплата 9%'); near(b.over,o7,30000,'  переплата 7%');
}
// Отбасы: 3 года ровных пополнений до 50% → ОП около 16
const s=C.saving({S:20e6,a:10e6/36}); console.log('накопление',s); if(!(s.t>=34&&s.t<=38))bad++;
console.log('50% сразу',C.saving({S:27e6,B:13.5e6,a:0}));
for (const x of [{P:27e6,D:9.45e6,type:'old',own:'no'},{P:27e6,D:5.4e6,type:'new',own:'no'},{P:45e6,D:9e6,type:'new',own:'no'},{P:27e6,D:13.5e6,type:'any',own:'yes'}]) { console.log(JSON.stringify(x)); for (const p of C.programs(x)) console.log('  ',p.id.padEnd(7),p.ok?'да ':'нет',JSON.stringify(p.miss).padEnd(26),'платёж',f(p.pay),p.pay2?'→ '+f(p.pay2):'','переплата',f(p.over),'доход',f(p.need)); }
console.log(C.afford({I:700000,L:0,D:8e6}).map(a=>a.id+' '+f(a.price)+' '+a.why)); console.log(C.pick({P:27e6,D:9.45e6,type:'old',own:'no',I:700000,L:0,C:300000}).best.id, C.pick({P:27e6,D:2e6,type:'old',own:'no',I:700000}).state);
console.log(bad?'ОШИБОК '+bad:'всё сходится');
