// Generates two private local files. Never prints the code or runs SQL itself.
import {randomBytes,createHash} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const [dir,workshop]=process.argv.slice(2);
if (!dir || !/^[a-zA-Z0-9_-]{1,100}$/.test(workshop || '')) throw new Error('Usage: first-owner.mjs NEW_PRIVATE_DIRECTORY EXISTING_WORKSHOP_ID');
const code='pk_'+randomBytes(24).toString('base64url');
const hash=createHash('sha256').update('sanaie|'+code,'utf8').digest('base64url');
mkdirSync(dir,{mode:0o700});
writeFileSync(join(dir,'pairing-code'),code+'\n',{mode:0o600,flag:'wx'});
writeFileSync(join(dir,'stage-local.sql'),`INSERT INTO device_pairings(code_hash,workshop_id,role,expires_at) SELECT '${hash}',id,'owner',${Date.now()+600000} FROM workshops WHERE id='${workshop}' AND NOT EXISTS (SELECT 1 FROM device_sessions WHERE workshop_id=workshops.id AND role='owner' AND revoked_at IS NULL) AND NOT EXISTS (SELECT 1 FROM device_pairings WHERE workshop_id=workshops.id AND role='owner' AND expires_at>${Date.now()});\n`,{mode:0o600,flag:'wx'});
