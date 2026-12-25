// Semua urusan db-auth: sesi, daftar database milik akun, pemberian akses
import { wajib, sha, one, all, run, bearer, setelSandi, sisip } from './inti.js';

export const cariDb = (auth, kode) => one(auth, 'SELECT * FROM basisdata WHERE kode = ?', kode);

export async function akunSesi(req, auth) {
  const t = bearer(req);
  if (!t) return null;
  const a = await one(auth, "SELECT p.* FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id WHERE s.token = ? AND s.habis > ? AND p.status != 'Nonaktif'", await sha(t), Date.now());
  wajib(a, 'Sesi habis, silakan masuk lagi', 401);
  return a;
}

// pengguna lokal di database tujuan; 403 bila akun tidak punya akses
export async function penggunaLokal(auth, db, app, akun, dbId) {
  const k = await one(auth, 'SELECT lokal_id FROM akses WHERE pengguna_id = ? AND basisdata_id = ?', akun.id, dbId);
  const u = k && await one(db, "SELECT * FROM pengguna WHERE id = ? AND status != 'Nonaktif'", k.lokal_id);
  wajib(u, 'Akun Anda tidak punya akses ke database ini', 403);
  u.izin = [];
  await app.lengkapi?.(db, u);
  return u;
}

export async function milik(env, auth, akunId) {
  const rows = await all(auth, 'SELECT b.id, b.kode, b.nama, b.binding, k.lokal_id, k.setting FROM akses k JOIN basisdata b ON b.id = k.basisdata_id WHERE k.pengguna_id = ? ORDER BY b.id', akunId);
  const hasil = [];
  for (const { binding, lokal_id, setting, ...r } of rows) {
    const u = env[binding] && await one(env[binding], "SELECT peran FROM pengguna WHERE id = ? AND status != 'Nonaktif'", lokal_id);
    if (u) hasil.push({ ...r, pengguna_id: lokal_id, peran: u.peran, setting: JSON.parse(setting) });
  }
  return hasil;
}

export function cekIsian(email, nama, sandi) {
  wajib(nama.length >= 2 && nama.length <= 100 && email.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 'Nama atau email tidak sah', 400);
  if (sandi !== undefined) wajib(typeof sandi === 'string' && sandi.length >= 8 && sandi.length <= 128 && /[A-Za-z]/.test(sandi) && /\d/.test(sandi), 'Sandi minimal 8 karakter, berisi huruf dan angka', 400);
}

// buat atau tautkan akun. Sandi akun yang sudah ada TIDAK pernah ditimpa.
export async function beriAkses(auth, db, info, app, d) {
  const email = String(d.email || '').trim().toLowerCase(), nama = String(d.nama || '').trim();
  wajib(!d.peran || app.peran.includes(d.peran), 'Peran tidak sah', 400);
  let a = await one(auth, 'SELECT id, nama FROM pengguna WHERE lower(email) = ?', email);
  cekIsian(email, nama || a?.nama || '', a ? undefined : d.password ?? '');
  if (!a) {
    a = { id: await sisip(auth, 'pengguna', { nama, email }), nama };
    await setelSandi(auth, a.id, d.password);
  }
  let u = await one(db, 'SELECT id FROM pengguna WHERE lower(email) = ?', email);
  if (!u) u = { id: await sisip(db, 'pengguna', { nama: nama || a.nama, email, peran: d.peran || app.peran[0], status: 'Aktif', ...await app.profilBaru(db, nama || a.nama) }) };
  else if (d.peran) await run(db, 'UPDATE pengguna SET peran = ? WHERE id = ?', d.peran, u.id);
  await run(auth, 'INSERT INTO akses (pengguna_id, basisdata_id, lokal_id, setting) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(pengguna_id, basisdata_id) DO UPDATE SET lokal_id = ?3, setting = ?4', a.id, info.id, u.id, JSON.stringify(d.setting || {}));
  return { pengguna_id: u.id };
}

// salin akun lama (pengguna + akun) dari database aplikasi ke db-auth, bertahap
export async function migrasi(auth, db, info, dari) {
  const rows = await all(db, 'SELECT p.id, p.nama, p.email, p.status, a.salt, a.hash FROM pengguna p JOIN akun a ON a.pengguna_id = p.id WHERE p.id > ? ORDER BY p.id LIMIT 8', Number(dari) || 0);
  for (const r of rows) {
    const email = String(r.email).trim().toLowerCase();
    if (!email) continue;
    await run(auth, 'INSERT OR IGNORE INTO pengguna (nama, email, status) VALUES (?, ?, ?)', r.nama, email, r.status || 'Aktif');
    const { id } = await one(auth, 'SELECT id FROM pengguna WHERE lower(email) = ?', email);
    await run(auth, 'INSERT OR IGNORE INTO akun (pengguna_id, salt, hash) VALUES (?, ?, ?)', id, r.salt, r.hash);
    await run(auth, 'INSERT OR IGNORE INTO akses (pengguna_id, basisdata_id, lokal_id) VALUES (?, ?, ?)', id, info.id, r.id);
  }
  return { jumlah: rows.length, lanjut: rows.length === 8 ? rows[7].id : null };
}
