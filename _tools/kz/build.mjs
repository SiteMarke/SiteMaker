// node build.mjs <исходник> <имя> <регулярка таблиц> → готовый код
import fs from 'fs';const [,,src,site,re]=process.argv;let c=fs.readFileSync(src,'utf8');if((c.match(/^export default \{/mg)||[]).length!==1)throw 'export default';
c=c.replace(/^export default \{/m,'const kzApp = {');process.stdout.write(c.trimEnd()+'\n\nconst KZ_SITE = '+JSON.stringify(site)+';\nconst KZ_TABLES = /'+re+'/;\n'+fs.readFileSync(new URL('./shim.js',import.meta.url),'utf8')+(site==='adal-api'?'\n'+fs.readFileSync(new URL('./docs.js',import.meta.url),'utf8'):''));
