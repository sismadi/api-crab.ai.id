// API gateway generik: TIDAK perlu diubah saat menambah aplikasi. Daftar aplikasi ada di db-auth.
// POST /api  {db, t, mod, id, data}  + Authorization: Bearer <token>
import { Tolak, json, wajib, sha, hashSandi, one, run, muatSkema, bearer, setelSandi, masuk, baca } from './inti.js';
import { cariDb, akunSesi, penggunaLokal, milik, beriAkses, migrasi, cekIsian } from './auth.js';
import { ambilApp } from './aplikasi.js';

const BAWAAN = 'db-learn';
const BACA = ['boot', 'read', 'table'];
const daftarAsal = env => String(env.ASAL || '').split(',').map(s => s.trim()).filter(Boolean);

async function bukaDb(env, auth, kode) {
  const info = typeof kode === 'string' && await cariDb(auth, kode);
  wajib(info, 'Database tidak dikenal', 400);
  const db = info.binding !== 'DB_AUTH' && env[info.binding];
  wajib(db?.prepare, 'Database belum dikonfigurasi', 500);
  return { info, db, app: ambilApp(info) };
}

async function bacaTabel({ app, db, skema, b }, u) {
  const tb = b.mod === 'table' ? b.nama : b.t;
  wajib(Object.hasOwn(skema.SKEMA, tb), 'Tabel tidak ada', 404);
  return { status: true, tb, data: await baca(app, db, u, tb) };
}

/* ========== API PUBLIK: token tidak pernah dibaca ========== */
async function apiPublik(ctx) {
  const { app, db, skema, b, data, auth, info } = ctx, { mod } = b;
  if (mod === 'katalog') {
    const hasil = {};
    for (const tb of b.t ? [b.t] : app.publik.tabel) {
      wajib(app.publik.tabel.includes(tb), 'Tabel tidak publik');
      hasil[tb] = await baca(app, db, null, tb);
    }
    return { status: true, data: hasil };
  }
  if (mod === 'register' && app.publik.aksi.includes(mod)) {
    const email = String(data.email || '').trim().toLowerCase(), nama = String(data.nama || '').trim();
    cekIsian(email, nama, data.password ?? '');
    wajib(!await one(auth, 'SELECT 1 FROM pengguna WHERE lower(email) = ?', email) && !await one(db, 'SELECT 1 FROM pengguna WHERE lower(email) = ?', email), 'Email sudah terdaftar', 409);
    await beriAkses(auth, db, info, app, { email, nama, password: data.password });
    return { status: true };
  }
  if (app.publik.aksi.includes(mod)) return { status: true, ...await app.aksi[mod](db, null, data) };
  if (mod === 'boot') return { status: true, ...await app.boot(db, null, skema) };
  if (BACA.includes(mod)) return bacaTabel(ctx, null);
  throw new Tolak('Silakan masuk', 401);
}

/* ========== API PRIVAT: token db-auth DAN akses ke database tujuan ========== */
async function apiPrivat(ctx, akun) {
  const { app, db, skema, b, data, auth, info } = ctx, { mod } = b;
  const u = await penggunaLokal(auth, db, app, akun, info.id);
  if (mod === 'akses_beri' || mod === 'akses_cabut') {
    wajib(u.peran === app.admin, 'Tidak berhak');
    if (mod === 'akses_beri') return { status: true, ...await beriAkses(auth, db, info, app, data) };
    wajib(Number(data.pengguna_id) !== u.id, 'Tidak bisa mencabut akses sendiri', 400);
    await run(auth, 'DELETE FROM akses WHERE basisdata_id = ? AND lokal_id = ?', info.id, Number(data.pengguna_id));
    return { status: true };
  }
  if (mod === 'boot') return { status: true, ...await app.boot(db, u, skema) };
  if (Object.hasOwn(app.aksi, mod)) return { status: true, ...await app.aksi[mod](db, u, data) };
  if (mod === 'read' || mod === 'table') return bacaTabel(ctx, u);
  wajib(['create', 'update', 'delete'].includes(mod), 'mod tidak dikenal', 400);
  wajib(Object.hasOwn(skema.SKEMA, b.t), 'Tabel tidak ada', 404);
  return { status: true, tb: b.t, ...await app.tulis(db, u, b.t, mod, b.id, b.data, skema) };
}

/* ========== AKUN: cukup db-auth ========== */
async function apiAkun(req, env, auth, b, data, kode) {
  if (b.mod === 'login') {
    const { token, id, nama } = await masuk(auth, data.email, data.password);
    const database = await milik(env, auth, id), kini = database.find(x => x.kode === kode);
    return { status: true, token, id: kini?.pengguna_id ?? null, nama, peran: kini?.peran ?? null, database };
  }
  const a = await akunSesi(req, auth);
  wajib(a, 'Silakan masuk', 401);
  if (b.mod === 'logout') await run(auth, 'DELETE FROM sesi WHERE token = ?', await sha(bearer(req)));
  if (b.mod === 'password') {
    const k = await one(auth, 'SELECT * FROM akun WHERE pengguna_id = ?', a.id);
    wajib(k && await hashSandi(String(data.lama || ''), k.salt) === k.hash, 'Sandi lama salah', 400);
    await setelSandi(auth, a.id, data.password);
  }
  if (b.mod !== 'me') return { status: true };
  const database = await milik(env, auth, a.id), kini = database.find(x => x.kode === kode);
  let izin = [];
  if (kini) { const { info, db, app } = await bukaDb(env, auth, kode); izin = (await penggunaLokal(auth, db, app, a, info.id)).izin; }
  return { status: true, data: { id: kini?.pengguna_id ?? null, nama: a.nama, email: a.email, peran: kini?.peran ?? null, izin, database } };
}

/* ========== GERBANG ========== */
async function api(req, env) {
  const url = new URL(req.url), jalur = url.pathname;
  wajib(req.method === 'POST', 'Gunakan POST', 405);
  wajib((req.headers.get('Content-Type') || '').includes('json'), 'Content-Type harus application/json', 415);
  const teks = await req.text();
  wajib(teks.length <= 250000, 'Data terlalu besar', 413);
  let b; try { b = JSON.parse(teks); } catch { throw new Tolak('JSON tidak sah', 400); }
  wajib(b && typeof b === 'object', 'JSON tidak sah', 400);
  const asal = req.headers.get('Origin');
  wajib(!asal || asal === url.origin || daftarAsal(env).includes(asal), 'Asal tidak diizinkan');
  const data = b.data || {}, auth = env.DB_AUTH, kode = b.db ?? BAWAAN, { mod } = b;
  wajib(auth, 'Database belum dikonfigurasi', 500);
  if (jalur === '/api' && ['login', 'me', 'logout', 'password'].includes(mod)) return apiAkun(req, env, auth, b, data, kode);

  const { info, db, app } = await bukaDb(env, auth, kode);
  if (jalur === '/api/setup' || jalur === '/api/migrasi') {
    wajib(env.SETUP_KEY && req.headers.get('x-setup-key') === env.SETUP_KEY, 'Tidak berhak');
    if (jalur === '/api/migrasi') return { status: true, ...await migrasi(auth, db, info, b.dari) };
    return { status: true, ...await beriAkses(auth, db, info, app, { ...data, peran: app.admin }) };
  }
  wajib(jalur === '/api', 'Tidak ditemukan', 404);

  const ctx = { app, db, info, auth, b, data, skema: await muatSkema(db) };
  if (mod === 'katalog' || app.publik.aksi.includes(mod) || (!bearer(req) && BACA.includes(mod))) return apiPublik(ctx);
  const a = await akunSesi(req, auth);
  wajib(a, 'Silakan masuk', 401);
  return apiPrivat(ctx, a);
}

function cors(req, env, res) {
  const asal = req.headers.get('Origin');
  if (!asal || !daftarAsal(env).includes(asal)) return res;
  const r = new Response(res.body, res);
  r.headers.set('Access-Control-Allow-Origin', asal);
  r.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  r.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  r.headers.append('Vary', 'Origin');
  return r;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), { pathname } = url;
    if (pathname !== '/api' && !pathname.startsWith('/api/')) return json({ status: false, msg: 'Tidak ditemukan' }, 404);
    if (req.method === 'OPTIONS') return cors(req, env, new Response(null, { status: 204 }));
    try {
      const f = req.method === 'GET' && /^\/api\/foto\/([0-9a-f]{16,64})$/.exec(pathname);
      if (f) {
        const { db, app } = await bukaDb(env, env.DB_AUTH, url.searchParams.get('db') ?? BAWAAN);
        wajib(app.foto, 'Tidak ditemukan', 404);
        return await app.foto(db, f[1]);
      }
      return cors(req, env, json(await api(req, env)));
    } catch (e) {
      const [msg, kode] = e instanceof Tolak ? [e.message, e.kode]
        : /UNIQUE/i.test(e.message) ? ['Data sudah ada', 409]
        : /CHECK constraint/i.test(e.message) ? ['Nilai di luar batas, misalnya stok tidak cukup', 409]
        : (console.error(e), ['Kesalahan server', 500]);
      return cors(req, env, json({ status: false, msg }, kode));
    }
  },
};
