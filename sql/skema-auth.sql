-- db-auth: akun terpusat, daftar database, dan hak akses
CREATE TABLE IF NOT EXISTS pengguna (id INTEGER PRIMARY KEY AUTOINCREMENT, nama TEXT NOT NULL, email TEXT NOT NULL, peran TEXT NOT NULL DEFAULT 'user', status TEXT NOT NULL DEFAULT 'Aktif');
CREATE UNIQUE INDEX IF NOT EXISTS u_email ON pengguna(lower(email));
CREATE TABLE IF NOT EXISTS akun (pengguna_id INTEGER PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL, gagal INTEGER NOT NULL DEFAULT 0, kunci_sampai INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sesi (token TEXT PRIMARY KEY, pengguna_id INTEGER NOT NULL, habis INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS basisdata (id INTEGER PRIMARY KEY, kode TEXT NOT NULL UNIQUE, nama TEXT NOT NULL, binding TEXT NOT NULL, konfig TEXT NOT NULL DEFAULT '{}');
-- lokal_id = pengguna.id di dalam database aplikasi
CREATE TABLE IF NOT EXISTS akses (pengguna_id INTEGER NOT NULL, basisdata_id INTEGER NOT NULL, lokal_id INTEGER NOT NULL, setting TEXT NOT NULL DEFAULT '{}', PRIMARY KEY (pengguna_id, basisdata_id));
INSERT OR IGNORE INTO basisdata (id, kode, nama, binding, konfig) VALUES (1, 'db-learn', 'Akademi', 'DB_LEARN', '{"modul":"learn"}');
