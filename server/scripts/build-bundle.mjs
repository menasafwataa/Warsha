import {readFileSync,writeFileSync} from 'node:fs';
const read=(f)=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const core=read('core.js').replace(/^export (async function|function|const|let|class)/gm,'$1').replace(/^export \{[^}]*\};?\s*$/gm,'').trim();
const worker=read('worker.js').replace(/\nimport \{[^}]*\} from '\.\/core\.js';\n/,'\n').trim();
writeFileSync(new URL('../deploy-worker.js',import.meta.url),'// ملف النشر المدمج. بيتولّد من server/scripts/build-bundle.mjs.\n'+core+'\n\n// ===== الـWorker =====\n\n'+worker+'\n');
