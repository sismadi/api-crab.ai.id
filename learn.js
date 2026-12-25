// Aplikasi "learn" (LMS): hanya aturan khusus LMS
import { Tolak, wajib, wib, acak, all, one, run, setelSandi, baca as bacaInti, bersih, sisip, ubah, slugUnik } from './inti.js';
const FOTO_MAKS = 100 * 1024;                                              // batas foto profil (byte setelah didekode)
const FOTO_JENIS = { 'image/jpeg': [0xff, 0xd8, 0xff], 'image/png': [0x89, 0x50, 0x4e, 0x47], 'image/webp': [0x52, 0x49, 0x46, 0x46] };
const DIRI = ['nama', 'bio', 'profil', 'slug', 'email_publik', 'telepon', 'website', 'instagram', 'facebook', 'x', 'linkedin', 'youtube', 'tiktok', 'github', 'terima_pesan'];
const UMUM = ['id', 'nama', 'peran', 'slug', 'profil', 'terima_pesan'];       // kolom pengguna lain yang boleh dilihat
const DELEGASI = { Pengguna: ['pengguna'], Peserta: ['peserta'], Kursus: ['kursus', 'materi'], Soal: ['soal'], Sertifikat: ['sertifikat'] };

const PUBLIK = ['id', 'peran', 'status', 'foto', ...DIRI];
const pilih = (r, k) => Object.fromEntries(k.map(x => [x, r[x]]));
const MILIK = 'kursus_id IN (SELECT id FROM kursus WHERE pengguna_id = ?)';
const IKUT = 'kursus_id IN (SELECT kursus_id FROM peserta WHERE pengguna_id = ?)';
// [syarat SQL, parameter] baris yang boleh dibaca; null = tidak boleh sama sekali
function lingkup(u, tb) {
  if (tb === 'unduhan') return ['1', []];                                    // berkas unduhan terbuka untuk semua; menulis tetap admin (lihat tulis)
  if (!u) return tb === 'kursus' ? ["status = 'Terbit'", []] : null;
  if (u.peran === 'admin' || u.delegasi(tb)) return ['1', []];
  if (tb === 'pengguna') return ['1', []];                                    // kolomnya disaring di bawah
  if (tb === 'pesan') return ['(pengirim_id = ? OR penerima_id = ?)', [u.id, u.id]];
  if (tb === 'delegasi') return ['pengguna_id = ?', [u.id]];
  if (u.peran === 'dosen') {
    if (tb === 'kursus') return ["(pengguna_id = ? OR status = 'Terbit')", [u.id]];
    return [MILIK, [u.id]];
  }
  if (u.peran !== 'mahasiswa') return null;
  if (tb === 'kursus') return ["(status = 'Terbit' OR id IN (SELECT kursus_id FROM peserta WHERE pengguna_id = ?))", [u.id]];
  if (tb === 'materi' || tb === 'soal') return [IKUT, [u.id]];
  return ['pengguna_id = ?', [u.id]];                                         // peserta, sertifikat
}
const baca = (db, u, tb) => bacaInti(learn, db, u, tb);

// seluruh data yang boleh dilihat pengguna ini, dalam bentuk `dataset` DonatJS
async function boot(db, u, { SKEMA, TIPE }) {
  const tabel = {};
  for (const tb of Object.keys(SKEMA)) tabel[tb] = { tipe: TIPE[tb], data: lingkup(u, tb) ? await baca(db, u, tb) : [] };
  if (!u || u.peran !== 'admin') {
    // pelengkap untuk katalog dan profil publik: hanya kolom yang aman, kolom lain dikosongkan
    const tambah = async (tb, sql) => {
      const ada = new Set(tabel[tb].data.map(r => r.id)), kosong = Object.fromEntries(SKEMA[tb].map(c => [c.k, '']));
      (await all(db, sql)).forEach(r => { if (!ada.has(r.id)) tabel[tb].data.push({ ...kosong, ...r }); });
    };
    const TERBIT = "kursus_id IN (SELECT id FROM kursus WHERE status = 'Terbit')";
    await tambah('materi', `SELECT id, kursus_id, nama, urut FROM materi WHERE ${TERBIT}`);
    await tambah('peserta', `SELECT id, kursus_id FROM peserta WHERE ${TERBIT}`);
    await tambah('sertifikat', "SELECT s.id, s.nomor, s.nama, s.pengguna_id, s.kursus_id, s.tgl, s.status FROM sertifikat s JOIN pengguna p ON p.id = s.pengguna_id WHERE p.profil = 'Publik' AND p.status != 'Nonaktif' AND s.status = 'Berlaku'");
    if (!u) {
      const rows = await all(db, "SELECT * FROM pengguna WHERE status != 'Nonaktif' AND (profil = 'Publik' OR id IN (SELECT pengguna_id FROM kursus WHERE status = 'Terbit'))");
      tabel.pengguna.data = rows.map(r => pilih(r, r.profil === 'Publik' ? PUBLIK : UMUM));
    }
  }
  return { dataset: tabel, user: u ? { id: u.id, nama: u.nama, email: u.email } : null };
}

async function kirimPesan(db, u, ke, data, siaran) {
  const r = await one(db, 'SELECT id, terima_pesan FROM pengguna WHERE id = ?', Number(ke));
  wajib(r && r.id !== u.id, 'Penerima tidak sah', 400);
  if (!siaran && u.peran !== 'admin' && r.terima_pesan === 'Tidak') {
    wajib(await one(db, 'SELECT 1 FROM pesan WHERE pengirim_id = ? AND penerima_id = ?', r.id, u.id), 'Pengguna ini tidak menerima pesan');
  }
  const nama = String(data?.nama || '').trim(), isi = String(data?.isi || '').trim(), now = wib();
  wajib(nama && isi && nama.length <= 100 && isi.length <= 2000, 'Subjek (maks. 100) dan pesan (maks. 2000) wajib diisi', 400);
  return sisip(db, 'pesan', { pengirim_id: u.id, penerima_id: r.id, nama, isi, tgl: now.slice(0, 10), jam: now.slice(11, 16), status: 'Belum dibaca' });
}
async function tulis(db, u, tb, mod, id, data, { SKEMA }) {
  wajib(u, 'Silakan masuk', 401);
  const admin = u.peran === 'admin';
  const lama = mod === 'create' ? null : await one(db, `SELECT * FROM ${tb} WHERE id = ?`, Number(id));
  wajib(mod === 'create' || lama, 'Data tidak ditemukan', 404);

  if (tb === 'pesan' && mod === 'create') return { id: await kirimPesan(db, u, data?.penerima_id, data) };
  if (tb === 'pesan' && !admin) {
    wajib(mod === 'update' && lama.penerima_id === u.id, 'Tidak berhak');
    await ubah(db, tb, lama.id, { status: 'Dibaca' });
    return { id: lama.id };
  }

  let o = mod === 'delete' ? {} : bersih(SKEMA, tb, data);
  const penuh = admin || u.delegasi(tb);
  if (tb === 'pengguna' && lama && lama.id === u.id) {
    // diri sendiri: tidak bisa hapus akun atau mengubah peran dan status
    wajib(mod === 'update', 'Tidak bisa menghapus akun sendiri');
    o = Object.fromEntries(Object.entries(o).filter(([k]) => DIRI.includes(k)));
  } else if (tb === 'pengguna' && !admin) {
    wajib(penuh && (!lama || lama.peran === 'mahasiswa') && (mod === 'delete' || (o.peran ?? lama?.peran) === 'mahasiswa'), 'Tidak berhak');
  } else if (!penuh) {
    // dosen: hanya kursus miliknya beserta materi dan soal
    wajib(u.peran === 'dosen' && ['kursus', 'materi', 'soal'].includes(tb), 'Tidak berhak');
    const punya = async kid => !!await one(db, 'SELECT 1 FROM kursus WHERE id = ? AND pengguna_id = ?', kid, u.id);
    if (tb === 'kursus') {
      wajib(!lama || lama.pengguna_id === u.id, 'Bukan kursus Anda');
      if (mod !== 'delete') o.pengguna_id = u.id;
    } else {
      if (lama) wajib(await punya(lama.kursus_id), 'Bukan kursus Anda');
      if (mod !== 'delete') wajib(await punya(o.kursus_id ?? lama?.kursus_id), 'Bukan kursus Anda');
    }
  }

  if (mod === 'delete') {
    await run(db, `DELETE FROM ${tb} WHERE id = ?`, lama.id);
    if (tb === 'pengguna') { for (const t of ['akun', 'sesi', 'foto_profil']) await run(db, `DELETE FROM ${t} WHERE pengguna_id = ?`, lama.id); }
    return { id: lama.id };
  }
  if ((tb === 'pengguna' || tb === 'kursus') && (mod === 'create' || 'slug' in o)) o.slug = await slugUnik(db, tb, o.slug || o.nama || lama?.nama, lama?.id);
  if (mod === 'create') {
    if (tb === 'pengguna') { wajib(o.email, 'Email wajib diisi', 400); o.peran ||= 'mahasiswa'; o.profil ||= 'Privat'; o.status ||= 'Aktif'; }
    return { id: await sisip(db, tb, o) };
  }
  await ubah(db, tb, lama.id, o);
  return { id: lama.id };
}

/* ---------- alur belajar (dinilai di server) ---------- */
async function ikutan(db, u, kid) {
  wajib(u && u.peran === 'mahasiswa', 'Khusus mahasiswa', u ? 403 : 401);
  const c = await one(db, 'SELECT * FROM kursus WHERE id = ?', Number(kid));
  wajib(c, 'Kursus tidak ditemukan', 404);
  return { c, p: await one(db, 'SELECT * FROM peserta WHERE pengguna_id = ? AND kursus_id = ?', u.id, c.id) };
}
const AKSI = {
  async daftar(db, u, d) {
    const { c, p } = await ikutan(db, u, d.kursus_id);
    wajib(c.status === 'Terbit', 'Kursus belum terbit', 400);
    if (!p) await sisip(db, 'peserta', { pengguna_id: u.id, kursus_id: c.id, tgl: wib().slice(0, 10), nama: u.nama, status: 'Belajar' });
    return {};
  },
  async tandai(db, u, d) {
    const { c, p } = await ikutan(db, u, d.kursus_id);
    wajib(p && await one(db, 'SELECT 1 FROM materi WHERE id = ? AND kursus_id = ?', Number(d.materi_id), c.id), 'Materi tidak sah', 400);
    const s = new Set(String(p.selesai).split(',').filter(Boolean)); s.add(String(Number(d.materi_id)));
    await ubah(db, 'peserta', p.id, { selesai: [...s].join(',') });
    return {};
  },
  async ujian(db, u, d) {
    const { c, p } = await ikutan(db, u, d.kursus_id);
    wajib(p, 'Belum terdaftar');
    const s = String(p.selesai).split(',');
    wajib((await all(db, 'SELECT id FROM materi WHERE kursus_id = ?', c.id)).every(m => s.includes(String(m.id))), 'Selesaikan semua materi dulu');
    wajib(!await one(db, 'SELECT 1 FROM sertifikat WHERE pengguna_id = ? AND kursus_id = ?', u.id, c.id), 'Sertifikat sudah terbit', 409);
    const soal = await all(db, 'SELECT id, kunci FROM soal WHERE kursus_id = ?', c.id);
    wajib(soal.length, 'Ujian belum tersedia', 400);
    const nilai = Math.round(soal.filter(x => d.jawaban?.[x.id] === x.kunci).length * 100 / soal.length), lulus = nilai >= Number(c.lulus);
    await ubah(db, 'peserta', p.id, { nilai, status: lulus ? 'Lulus' : 'Belajar' });
    let nomor = '';
    if (lulus) {
      nomor = 'LMS-' + acak(5).toUpperCase();
      await sisip(db, 'sertifikat', { nomor, nama: u.nama, pengguna_id: u.id, kursus_id: c.id, tgl: wib().slice(0, 10), nilai, status: 'Berlaku' });
    }
    return { nilai, lulus, nomor };
  },
  async siaran(db, u, d) {
    wajib(u && u.peran !== 'mahasiswa', 'Tidak berhak', u ? 403 : 401);
    const c = await one(db, 'SELECT * FROM kursus WHERE id = ?', Number(d.kursus_id));
    wajib(c && (u.peran === 'admin' || c.pengguna_id === u.id), 'Bukan kursus Anda');
    const ke = await all(db, 'SELECT pengguna_id FROM peserta WHERE kursus_id = ? AND pengguna_id != ?', c.id, u.id);
    for (const r of ke) await kirimPesan(db, u, r.pengguna_id, d, true);
    return { jumlah: ke.length };
  },
  async verifikasi(db, u, d) {
    const r = await one(db, 'SELECT s.id, s.nomor, s.nama, s.pengguna_id, s.kursus_id, s.tgl, s.nilai, s.status FROM sertifikat s WHERE upper(s.nomor) = ?', String(d.nomor || '').toUpperCase());
    return { data: r || null };
  },
  // foto profil disimpan di D1 (tabel foto_profil), maksimum FOTO_MAKS; pengguna.foto berisi kode acak untuk alamat /api/foto/<kode>
  async foto_simpan(db, u, d) {
    wajib(u, 'Silakan masuk', 401);
    const id = Number(d.id || u.id);
    wajib(id === u.id || u.peran === 'admin', 'Tidak berhak');
    wajib(await one(db, 'SELECT 1 FROM pengguna WHERE id = ?', id), 'Pengguna tidak ditemukan', 404);
    if (d.gambar === '') {                                                    // hapus foto
      await db.batch([db.prepare('DELETE FROM foto_profil WHERE pengguna_id = ?').bind(id), db.prepare("UPDATE pengguna SET foto = '' WHERE id = ?").bind(id)]);
      return { foto: '' };
    }
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(typeof d.gambar === 'string' ? d.gambar : '');
    wajib(m, 'Foto harus berformat JPEG, PNG, atau WebP', 400);
    let bin; try { bin = atob(m[2]); } catch { throw new Tolak('Data foto tidak sah', 400); }
    wajib(bin.length <= FOTO_MAKS, `Foto terlalu besar, maksimum ${FOTO_MAKS / 1024} KB`, 413);
    wajib(FOTO_JENIS[m[1]].every((x, i) => bin.charCodeAt(i) === x), 'Isi berkas bukan gambar yang sah', 400);   // cek tanda berkas, bukan hanya tipe yang diklaim
    const kode = acak(12);
    await db.batch([
      db.prepare('INSERT INTO foto_profil (pengguna_id, kode, tipe, data, ukuran, ubah) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT(pengguna_id) DO UPDATE SET kode = ?2, tipe = ?3, data = ?4, ukuran = ?5, ubah = ?6').bind(id, kode, m[1], m[2], bin.length, Date.now()),
      db.prepare('UPDATE pengguna SET foto = ? WHERE id = ?').bind(kode, id),
    ]);
    return { foto: kode };
  },
  async profil_publik(db, u, d) {
    const r = await one(db, "SELECT * FROM pengguna WHERE slug = ? AND profil = 'Publik' AND status != 'Nonaktif'", String(d.slug || ''));
    wajib(r, 'Profil tidak tersedia', 404);
    return { data: Object.fromEntries(['id', 'foto', ...DIRI, 'peran'].map(k => [k, r[k]])) };
  },
};

// alamat foto memakai kode acak (tidak bisa ditebak) dan tidak pernah berubah isinya, jadi aman di-cache lama
async function kirimFoto(db, kode) {
  const r = await one(db, 'SELECT tipe, data FROM foto_profil WHERE kode = ?', kode);
  if (!r) return new Response('Tidak ditemukan', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return new Response(Uint8Array.from(atob(r.data), c => c.charCodeAt(0)), { headers: {
    'Content-Type': r.tipe, 'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox",
  } });
}

const learn = {
  admin: 'admin', peran: ['mahasiswa', 'dosen', 'admin'],
  publik: { tabel: ['kursus', 'unduhan'], aksi: ['register', 'verifikasi', 'profil_publik'] },
  profilBaru: async (db, nama) => ({ slug: await slugUnik(db, 'pengguna', nama), profil: 'Privat', terima_pesan: 'Ya' }),
  async lengkapi(db, u) {
    if (u.peran === 'dosen') u.izin = (await all(db, 'SELECT izin FROM delegasi WHERE pengguna_id = ? AND sampai >= ?', u.id, wib().slice(0, 10))).map(r => r.izin);
    u.delegasi = tb => u.izin.some(k => (DELEGASI[k] || []).includes(tb));
  },
  lingkup,
  saring(u, tb, rows) {
    if (tb === 'soal' && u.peran === 'mahasiswa') rows.forEach(r => delete r.kunci);
    if (tb === 'pengguna' && u.peran !== 'admin' && !u.delegasi(tb)) return rows.map(r => r.id === u.id ? r : pilih(r, r.profil === 'Publik' ? PUBLIK : UMUM));
    return rows;
  },
  boot, tulis, aksi: AKSI, foto: kirimFoto,
};
export default learn;
