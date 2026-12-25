// Inti bersama: dipakai semua aplikasi/database
export class Tolak extends Error { constructor(msg, kode = 403) { super(msg); this.kode = kode; } }
export const json = (o, status = 200) => Response.json(o, { status, headers: { 'Cache-Control': 'no-store' } });
export const wajib = (ok, msg, kode) => { if (!ok) throw new Tolak(msg, kode); };
const SESI_MS = 7 * 864e5, KUNCI_MS = 15 * 60e3, MAKS_GAGAL = 5, ITER = 100000;
const wib = () => new Date(Date.now() + 7 * 36e5).toISOString();             // tanggal dan jam Jakarta
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const acak = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
async function hashSandi(pw, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: ITER }, k, 256));
}
const slugify = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

const all = async (db, sql, ...a) => (await db.prepare(sql).bind(...a).all()).results;
const one = (db, sql, ...a) => db.prepare(sql).bind(...a).first();
const run = (db, sql, ...a) => db.prepare(sql).bind(...a).run();

// cache skema PER database (bukan satu variabel global)
const CACHE = new WeakMap();
async function muatSkema(db) {
  if (CACHE.has(db)) return CACHE.get(db);
  const rows = await all(db, 'SELECT * FROM _kolom ORDER BY tb, urut'), s = {}, t = {};
  for (const r of rows) {
    (t[r.tb] ||= []).push({ id: r.kolom, nama: r.tipe, arr: r.arr, info: r.kolom === 'id' ? 'otomatis' : '', perlu: r.perlu, ...(r.auto ? { auto: 1 } : {}) });
    s[r.tb] ||= [];
    if (r.kolom !== 'id') s[r.tb].push({ k: r.kolom, angka: ['number', 'rp', 'ref'].includes(r.tipe), opsi: r.tipe === 'option' ? r.arr.split(',') : null });
  }
  const hasil = { SKEMA: s, TIPE: t };
  CACHE.set(db, hasil);
  return hasil;
}
const bearer = req => (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
async function siapa(req, db, app) {
  const t = bearer(req);
  if (!t) return null;
  const u = await one(db, "SELECT p.* FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id WHERE s.token = ? AND s.habis > ? AND p.status != 'Nonaktif'", await sha(t), Date.now());
  wajib(u, 'Sesi habis, silakan masuk lagi', 401);
  u.izin = [];
  await app.lengkapi?.(db, u);
  return u;
}
async function setelSandi(db, id, pw) {
  wajib(typeof pw === 'string' && pw.length >= 8 && pw.length <= 128 && /[A-Za-z]/.test(pw) && /\d/.test(pw), 'Sandi minimal 8 karakter, berisi huruf dan angka', 400);
  const salt = acak(16);
  await run(db, 'INSERT INTO akun (pengguna_id, salt, hash) VALUES (?1, ?2, ?3) ON CONFLICT(pengguna_id) DO UPDATE SET salt = ?2, hash = ?3, gagal = 0, kunci_sampai = 0', id, salt, await hashSandi(pw, salt));
  await run(db, 'DELETE FROM sesi WHERE pengguna_id = ?', id);
}
async function masuk(db, email, pw) {
  const salah = 'Email atau sandi salah';
  const a = await one(db, "SELECT a.*, p.status, p.nama, p.peran FROM pengguna p JOIN akun a ON a.pengguna_id = p.id WHERE lower(p.email) = ?", String(email || '').toLowerCase());
  const h = await hashSandi(String(pw || '').slice(0, 128), a ? a.salt : 'x');
  wajib(a, salah, 401);
  wajib(a.kunci_sampai < Date.now(), 'Terlalu banyak percobaan, coba lagi nanti', 429);
  if (h !== a.hash) {
    await run(db, 'UPDATE akun SET gagal = CASE WHEN gagal + 1 >= ?1 THEN 0 ELSE gagal + 1 END, kunci_sampai = CASE WHEN gagal + 1 >= ?1 THEN ?2 ELSE 0 END WHERE pengguna_id = ?3', MAKS_GAGAL, Date.now() + KUNCI_MS, a.pengguna_id);
    throw new Tolak(salah, 401);
  }
  wajib(a.status !== 'Nonaktif', 'Akun ini dinonaktifkan', 403);
  const token = acak(32);
  await run(db, 'UPDATE akun SET gagal = 0 WHERE pengguna_id = ?', a.pengguna_id);
  await run(db, 'DELETE FROM sesi WHERE habis < ?', Date.now());
  await run(db, 'INSERT INTO sesi (token, pengguna_id, habis) VALUES (?, ?, ?)', await sha(token), a.pengguna_id, Date.now() + SESI_MS);
  return { token, id: a.pengguna_id, nama: a.nama, peran: a.peran };
}

async function baca(app, db, u, tb) {
  const s = app.lingkup(u, tb);
  wajib(s, u ? 'Tidak berhak' : 'Silakan masuk', u ? 403 : 401);
  const rows = await all(db, `SELECT * FROM ${tb} WHERE ${s[0]} ORDER BY id`, ...s[1]);
  return app.saring ? app.saring(u, tb, rows) : rows;
}
function bersih(SKEMA, tb, data) {
  const o = {};
  for (const c of SKEMA[tb]) {
    if (!data || !(c.k in data)) continue;
    let v = data[c.k] ?? '';
    wajib(['string', 'number'].includes(typeof v) && String(v).length <= 5000, `Isian ${c.k} tidak sah`, 400);
    if (v !== '' && c.angka) { v = Number(v); wajib(Number.isFinite(v), `${c.k} harus angka`, 400); }
    wajib(v === '' || !c.opsi || c.opsi.includes(v), `Pilihan ${c.k} tidak sah`, 400);
    o[c.k] = v;
  }
  return o;
}
async function sisip(db, tb, o) {
  const k = Object.keys(o);
  const r = await run(db, `INSERT INTO ${tb} (${k.map(x => `"${x}"`).join(', ')}) VALUES (${k.map(() => '?').join(', ')})`, ...k.map(x => o[x]));
  return r.meta.last_row_id;
}
const ubah = (db, tb, id, o) => {
  const k = Object.keys(o);
  return k.length ? run(db, `UPDATE ${tb} SET ${k.map(x => `"${x}" = ?`).join(', ')} WHERE id = ?`, ...k.map(x => o[x]), id) : null;
};
async function slugUnik(db, tb, dasar, id) {
  const s0 = slugify(dasar) || 'item'; let s = s0, n = 2;
  while (await one(db, `SELECT 1 FROM ${tb} WHERE slug = ? AND id != ?`, s, id || 0)) s = `${s0}-${n++}`;
  return s;
}
export { wib, acak, sha, hashSandi, slugify, all, one, run, muatSkema, bearer, siapa, setelSandi, masuk, baca, bersih, sisip, ubah, slugUnik };
