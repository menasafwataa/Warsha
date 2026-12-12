import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {handle} from '../server/worker.js';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../server/schema.sql',import.meta.url),'utf8'));
const DB={prepare(sql){return {bind(...args){return {
  async first(){return db.prepare(sql).get(...args)||null;},
  async all(){return {results:db.prepare(sql).all(...args)};},
  run(){return {meta:{changes:db.prepare(sql).run(...args).changes}};}
};}};},async batch(statements){db.exec('BEGIN');try{const result=statements.map(s=>s.run());db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}}};
const request=(path,data,token)=>handle(new Request('https://localhost'+path,{method:data?'POST':'GET',headers:{...(token?{Authorization:`Bearer ${token}`} : {})},...(data?{body:JSON.stringify(data)}:{})}),{DB});
const base=mkdtempSync(join(tmpdir(),'warsha-test-'));
function bootstrap(id){
  db.prepare('INSERT INTO workshops (id,name,created_at) VALUES (?,?,?)').run(id,id,'2026-12-12');
  const target=join(base,id);
  execFileSync(process.execPath,[new URL('../server/scripts/first-owner.mjs',import.meta.url).pathname,target,id]);
  db.exec(readFileSync(join(target,'stage-local.sql'),'utf8'));
  return readFileSync(join(target,'pairing-code'),'utf8').trim();
}
try{
  const code=bootstrap('tenant_a'),foreignCode=bootstrap('tenant_b'),oldCode=bootstrap('tenant_c');
  db.prepare('UPDATE device_pairings SET expires_at=0 WHERE workshop_id=?').run('tenant_c');
  for (const path of ['/api/auth/request-code','/api/auth/verify','/api/workshops'])assert.equal((await request(path,{})).status,404);
  assert.equal((await request('/api/devices/pair',{code:oldCode})).status,401);
  const attempts=await Promise.all([request('/api/devices/pair',{code,label:'Phone A'}),request('/api/devices/pair',{code,label:'Phone A'})]);
  assert.deepEqual(attempts.map(r=>r.status).sort(),[201,401]);
  const first=await attempts.find(r=>r.status===201).json();
  assert.equal(first.workshop.id,'tenant_a');
  assert(!JSON.stringify(db.prepare('SELECT * FROM device_sessions').all()).includes(first.token));
  const alien=await (await request('/api/devices/pair',{code:foreignCode})).json();
  const add=await request('/api/devices/pairings',{},first.token);assert.equal(add.status,201);assert.equal(add.headers.get('cache-control'),'no-store');
  const invite=await add.json();
  const second=await (await request('/api/devices/pair',{code:invite.code,label:'Phone B'})).json();
  assert.equal(second.workshop.id,'tenant_a');
  const list=await (await request('/api/devices',null,first.token)).json();assert.equal(list.devices.length,2);
  assert.equal((await request('/api/devices/revoke',{deviceId:second.deviceId},alien.token)).status,404);
  assert.equal((await request('/api/devices/revoke',{deviceId:second.deviceId},first.token)).status,200);
  assert.equal((await request('/api/sync/pull',null,second.token)).status,401);
  assert.equal((await request('/api/sync/pull',null,first.token)).status,200);
  console.log('Device pairing server checks passed: first owner, expiry, one use, steady credentials, second phone, scoped revocation');
}finally{rmSync(base,{recursive:true,force:true});db.close();}
