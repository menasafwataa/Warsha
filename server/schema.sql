-- قاعدة بيانات المزامنة على Cloudflare D1 (SQLite).
-- كل صف مربوط بورشة (workshop_id). مفيش استعلام في الـWorker من غير شرط الورشة.

CREATE TABLE IF NOT EXISTS workshops (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free'
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
);

-- الدور: owner / manager / worker — نفس أدوار access.js في التطبيق
CREATE TABLE IF NOT EXISTS memberships (
  workshop_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (workshop_id, user_id)
);

CREATE TABLE IF NOT EXISTS login_codes (
  email TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS devices (
  workshop_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  last_seen TEXT,
  PRIMARY KEY (workshop_id, device_id)
);

-- الحالة الحالية لكل مستند (أحدث نسخة)
CREATE TABLE IF NOT EXISTS docs (
  workshop_id TEXT NOT NULL,
  doc_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  body TEXT NOT NULL,          -- JSON
  hlc TEXT NOT NULL,
  deleted INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (workshop_id, doc_id)
);

-- سجل التغييرات اللي الأجهزة بتسحب منه بالـseq
CREATE TABLE IF NOT EXISTS doc_changes (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  workshop_id TEXT NOT NULL,
  doc_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  body TEXT NOT NULL,
  hlc TEXT NOT NULL,
  deleted INTEGER NOT NULL DEFAULT 0,
  at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_changes_ws ON doc_changes (workshop_id, seq);

-- كل عملية واردة: بتمنع التكرار (نفس op_id مش بيتطبق مرتين)
CREATE TABLE IF NOT EXISTS oplog (
  workshop_id TEXT NOT NULL,
  op_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  doc_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  hlc TEXT NOT NULL,
  result TEXT NOT NULL,        -- applied / conflict / duplicate
  received_at TEXT NOT NULL,
  PRIMARY KEY (workshop_id, op_id)
);

CREATE TABLE IF NOT EXISTS conflicts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workshop_id TEXT NOT NULL,
  doc_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  device_id TEXT NOT NULL,
  local_hlc TEXT,
  server_hlc TEXT,
  at TEXT NOT NULL,
  resolved INTEGER NOT NULL DEFAULT 0
);

-- النسخ السحابية المشفّرة (المفتاح مش هنا — التشفير بيحصل على جهاز الورشة)
CREATE TABLE IF NOT EXISTS snapshots (
  id TEXT PRIMARY KEY,
  workshop_id TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

-- نسخة مشفّرة مخزّنة في D1 نفسها، للورشة اللي مش مفعّلة R2 عندها.
-- نفس البايتات المشفّرة (base64) — السيرفر مش بيفكّها.
CREATE TABLE IF NOT EXISTS snapshot_blobs (
  id TEXT PRIMARY KEY,
  workshop_id TEXT NOT NULL,
  data_b64 TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workshop_id TEXT NOT NULL,
  user_id TEXT,
  action TEXT NOT NULL,
  target TEXT,
  at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_ws ON audit (workshop_id, id);

-- كود تفعيل لمرة واحدة: بيتعمل من سطر أوامر الورشة (بتوكن كلاودفلير)، مش من داشبورد.
-- أول موبايل بيكتبه مرة واحدة → السيرفر بيعمل الورشة ويدّي الجهاز اعتماد مالك.
CREATE TABLE IF NOT EXISTS activation_codes (
  code_hash TEXT PRIMARY KEY,
  workshop_name TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at INTEGER
);

-- Device credentials: only SHA-256 fingerprints are stored, scoped to one workshop.
CREATE TABLE IF NOT EXISTS device_pairings (
  code_hash TEXT PRIMARY KEY,
  workshop_id TEXT NOT NULL REFERENCES workshops(id),
  role TEXT NOT NULL CHECK (role IN ('owner','manager','worker')),
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS device_sessions (
  id TEXT PRIMARY KEY,
  workshop_id TEXT NOT NULL REFERENCES workshops(id),
  token_hash TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner','manager','worker')),
  created_at INTEGER NOT NULL,
  revoked_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_device_sessions_workshop ON device_sessions(workshop_id);
