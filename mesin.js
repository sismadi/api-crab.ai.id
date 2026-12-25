// Mesin aplikasi bersama: membentuk akses baca, tulis, dan aksi dari data aplikasi
import { wajib, one, baca, bersih, sisip, ubah, slugUnik } from './inti.js';
import { AKSI } from './aksi.js';

// "pengguna_id" = kolom berisi id pengguna; "pesanan_id.pengguna_id" = lewat tabel induk (kolom x_id menunjuk tabel x)
const aman = n => { wajib(/^[A-Za-z_]\w*$/.test(n), 'Konfigurasi aplikasi tidak sah', 500); return n; };
function milik(jalur, id) {
  const [kolom, ...sisa] = jalur.split('.').map(aman);
  if (!sisa.length) return [`${kolom} = ?`, [id]];
  const [syarat, p] = milik(sisa.join('.'), id);
  return [`${kolom} IN (SELECT id FROM ${kolom.replace(/_id$/, '')} WHERE ${syarat})`, p];
}
const sama = o => [Object.keys(o).map(k => `${aman(k)} = ?`).join(' AND ') || '1', Object.values(o)];

export function buatApp(konfig) {
  const data = { admin: 'admin', peran: ['pengguna', 'admin'], publik: {}, aturan: {}, tulis: {}, aksi: {}, ...konfig };
  const app = {
    admin: data.admin, peran: data.peran,
    publik: { tabel: Object.keys(data.publik), aksi: data.daftar ? ['register'] : [] },
    profilBaru: async () => ({ ...data.profil }),
    lingkup(u, tb) {
      if (u?.peran === data.admin) return ['1', []];
      const atur = u && data.aturan[u.peran], jalur = atur?.milik?.[tb] ?? atur?.lihat?.[tb];
      const umum = Object.hasOwn(data.publik, tb) ? sama(data.publik[tb]) : null;
      if (!jalur) return umum;                                   // null = ditolak
      const sendiri = milik(jalur, u.id);
      return umum ? [`(${sendiri[0]}) OR (${umum[0]})`, [...sendiri[1], ...umum[1]]] : sendiri;
    },
    async boot(db, u, { SKEMA, TIPE }) {
      const dataset = {};
      for (const tb of Object.keys(SKEMA)) dataset[tb] = { tipe: TIPE[tb], data: app.lingkup(u, tb) ? await baca(app, db, u, tb) : [] };
      return { dataset, user: u ? { id: u.id, nama: u.nama, email: u.email } : null };
    },
    async tulis(db, u, tb, mod, id, isi, { SKEMA }) {
      wajib(u, 'Silakan masuk', 401);
      const admin = u.peran === data.admin, jalur = !admin && data.aturan[u.peran]?.milik?.[tb];
      const a = (Object.hasOwn(data.tulis, tb) && data.tulis[tb]) || ((jalur || (admin && data.adminSemua)) && { mod: ['create', 'update', 'delete'] });
      wajib(a && a.mod.includes(mod) && (admin || jalur), 'Tidak berhak');
      const lama = mod === 'create' ? null : await one(db, `SELECT * FROM ${tb} WHERE id = ?`, Number(id));
      wajib(mod === 'create' || lama, 'Data tidak ditemukan', 404);
      if (jalur && lama) {
        const [s, p] = milik(jalur, u.id);
        wajib(await one(db, `SELECT 1 FROM ${tb} WHERE id = ? AND ${s}`, lama.id, ...p), 'Bukan data Anda');
      }
      if (mod === 'delete') {                     // "arsip": ubah status agar riwayat tetap utuh
        if (a.arsip) await ubah(db, tb, lama.id, a.arsip);
        else await db.prepare(`DELETE FROM ${tb} WHERE id = ?`).bind(lama.id).run();
        return { id: lama.id };
      }
      let o = bersih(SKEMA, tb, isi);
      if (a.kolom) o = Object.fromEntries(Object.entries(o).filter(([k]) => a.kolom.includes(k)));
      if (jalur) {                                // pemilik data baru tidak boleh dipalsukan
        const [kolom, ...sisa] = jalur.split('.');
        if (!sisa.length) o[kolom] = u.id;
        else if (mod === 'create' || kolom in o) {
          const [s, p] = milik(sisa.join('.'), u.id);
          wajib(await one(db, `SELECT 1 FROM ${kolom.replace(/_id$/, '')} WHERE id = ? AND ${s}`, Number(o[kolom]), ...p), 'Bukan data Anda');
        }
      }
      if (a.slug && (mod === 'create' || 'slug' in o)) o.slug = await slugUnik(db, tb, o.slug || o.nama || lama?.nama, lama?.id);
      if (mod === 'create') return { id: await sisip(db, tb, { ...a.baru, ...o }) };
      await ubah(db, tb, lama.id, o);
      return { id: lama.id };
    },
    aksi: Object.fromEntries(Object.entries(data.aksi).map(([nama, opsi]) => [nama, AKSI[nama](opsi)])),
  };
  return app;
}
