-- Skema dan data contoh LMS, hasil konversi lms.data.js. Aman dijalankan ulang.

CREATE TABLE IF NOT EXISTS pengguna (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "nama" TEXT NOT NULL DEFAULT '',
  "email" TEXT NOT NULL DEFAULT '',
  "peran" TEXT NOT NULL DEFAULT '',
  "slug" TEXT NOT NULL DEFAULT '',
  "bio" TEXT NOT NULL DEFAULT '',
  "profil" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT '',
  "email_publik" TEXT NOT NULL DEFAULT '',
  "telepon" TEXT NOT NULL DEFAULT '',
  "website" TEXT NOT NULL DEFAULT '',
  "instagram" TEXT NOT NULL DEFAULT '',
  "facebook" TEXT NOT NULL DEFAULT '',
  "x" TEXT NOT NULL DEFAULT '',
  "linkedin" TEXT NOT NULL DEFAULT '',
  "youtube" TEXT NOT NULL DEFAULT '',
  "tiktok" TEXT NOT NULL DEFAULT '',
  "github" TEXT NOT NULL DEFAULT '',
  "terima_pesan" TEXT NOT NULL DEFAULT 'Ya',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS kursus (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "kode" TEXT NOT NULL DEFAULT '',
  "nama" TEXT NOT NULL DEFAULT '',
  "slug" TEXT NOT NULL DEFAULT '',
  "pengguna_id" NUMERIC NOT NULL DEFAULT '',
  "deskripsi" TEXT NOT NULL DEFAULT '',
  "lulus" NUMERIC NOT NULL DEFAULT '',
  "durasi" NUMERIC NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT '',
  "periode" TEXT NOT NULL DEFAULT '',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS materi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "kursus_id" NUMERIC NOT NULL DEFAULT '',
  "nama" TEXT NOT NULL DEFAULT '',
  "urut" NUMERIC NOT NULL DEFAULT '',
  "isi" TEXT NOT NULL DEFAULT '',
  "pdf" TEXT NOT NULL DEFAULT '',
  "youtube" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT '',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS soal (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "kursus_id" NUMERIC NOT NULL DEFAULT '',
  "nama" TEXT NOT NULL DEFAULT '',
  "a" TEXT NOT NULL DEFAULT '',
  "b" TEXT NOT NULL DEFAULT '',
  "c" TEXT NOT NULL DEFAULT '',
  "d" TEXT NOT NULL DEFAULT '',
  "kunci" TEXT NOT NULL DEFAULT '',
  "pdf" TEXT NOT NULL DEFAULT '',
  "youtube" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT '',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS peserta (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "pengguna_id" NUMERIC NOT NULL DEFAULT '',
  "nama" TEXT NOT NULL DEFAULT '',
  "kursus_id" NUMERIC NOT NULL DEFAULT '',
  "tgl" TEXT NOT NULL DEFAULT '',
  "selesai" TEXT NOT NULL DEFAULT '',
  "nilai" NUMERIC NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT '',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS sertifikat (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "nomor" TEXT NOT NULL DEFAULT '',
  "nama" TEXT NOT NULL DEFAULT '',
  "pengguna_id" NUMERIC NOT NULL DEFAULT '',
  "kursus_id" NUMERIC NOT NULL DEFAULT '',
  "tgl" TEXT NOT NULL DEFAULT '',
  "nilai" NUMERIC NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT '',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS pesan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "pengirim_id" NUMERIC NOT NULL DEFAULT '',
  "penerima_id" NUMERIC NOT NULL DEFAULT '',
  "nama" TEXT NOT NULL DEFAULT '',
  "isi" TEXT NOT NULL DEFAULT '',
  "tgl" TEXT NOT NULL DEFAULT '',
  "jam" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT '',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS delegasi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "pengguna_id" NUMERIC NOT NULL DEFAULT '',
  "nama" TEXT NOT NULL DEFAULT '',
  "izin" TEXT NOT NULL DEFAULT '',
  "sampai" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT '',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

CREATE UNIQUE INDEX IF NOT EXISTS u_pengguna_email ON pengguna(lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS u_pengguna_slug ON pengguna(slug);
CREATE UNIQUE INDEX IF NOT EXISTS u_kursus_slug ON kursus(slug);
CREATE UNIQUE INDEX IF NOT EXISTS u_peserta ON peserta(pengguna_id, kursus_id);
CREATE UNIQUE INDEX IF NOT EXISTS u_sertifikat ON sertifikat(pengguna_id, kursus_id);

CREATE TABLE IF NOT EXISTS akun (pengguna_id INTEGER PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL, gagal INTEGER NOT NULL DEFAULT 0, kunci_sampai INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sesi (token TEXT PRIMARY KEY, pengguna_id INTEGER NOT NULL, habis INTEGER NOT NULL);

-- definisi kolom (tipe form DonatJS)
CREATE TABLE IF NOT EXISTS _kolom (tb TEXT NOT NULL, urut INTEGER NOT NULL, kolom TEXT NOT NULL, tipe TEXT NOT NULL, arr TEXT NOT NULL, perlu TEXT NOT NULL, auto INTEGER NOT NULL, PRIMARY KEY (tb, kolom));
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 1, 'nama', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 2, 'email', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 3, 'peran', 'option', 'mahasiswa,dosen,admin', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 4, 'slug', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 5, 'bio', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 6, 'profil', 'option', 'Privat,Publik', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 7, 'status', 'option', 'Aktif,Nonaktif', '0', 1);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 8, 'email_publik', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 9, 'telepon', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 10, 'website', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 11, 'instagram', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 12, 'facebook', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 13, 'x', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 14, 'linkedin', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 15, 'youtube', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 16, 'tiktok', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 17, 'github', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 18, 'terima_pesan', 'option', 'Ya,Tidak', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pengguna', 19, 'keterangan', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('kursus', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('kursus', 1, 'kode', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('kursus', 2, 'nama', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('kursus', 3, 'slug', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('kursus', 4, 'pengguna_id', 'ref', 'pengguna', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('kursus', 5, 'deskripsi', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('kursus', 6, 'lulus', 'number', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('kursus', 7, 'durasi', 'number', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('kursus', 8, 'status', 'option', 'Draf,Terbit', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('kursus', 9, 'periode', 'option', 'Semester Ganjil 2026/2027,Semester Genap 2026/2027,Semester Ganjil 2027/2028,Semester Genap 2027/2028', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('kursus', 10, 'keterangan', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('materi', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('materi', 1, 'kursus_id', 'ref', 'kursus', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('materi', 2, 'nama', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('materi', 3, 'urut', 'number', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('materi', 4, 'isi', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('materi', 5, 'pdf', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('materi', 6, 'youtube', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('materi', 7, 'status', 'option', 'Aktif,Nonaktif', '0', 1);
INSERT OR REPLACE INTO _kolom VALUES ('materi', 8, 'keterangan', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('soal', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('soal', 1, 'kursus_id', 'ref', 'kursus', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('soal', 2, 'nama', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('soal', 3, 'a', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('soal', 4, 'b', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('soal', 5, 'c', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('soal', 6, 'd', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('soal', 7, 'kunci', 'option', 'A,B,C,D', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('soal', 8, 'pdf', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('soal', 9, 'youtube', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('soal', 10, 'status', 'option', 'Aktif,Nonaktif', '0', 1);
INSERT OR REPLACE INTO _kolom VALUES ('soal', 11, 'keterangan', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('peserta', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('peserta', 1, 'pengguna_id', 'ref', 'pengguna', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('peserta', 2, 'nama', 'text', '', '1', 1);
INSERT OR REPLACE INTO _kolom VALUES ('peserta', 3, 'kursus_id', 'ref', 'kursus', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('peserta', 4, 'tgl', 'date', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('peserta', 5, 'selesai', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('peserta', 6, 'nilai', 'number', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('peserta', 7, 'status', 'option', 'Belajar,Lulus', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('peserta', 8, 'keterangan', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('sertifikat', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('sertifikat', 1, 'nomor', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('sertifikat', 2, 'nama', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('sertifikat', 3, 'pengguna_id', 'ref', 'pengguna', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('sertifikat', 4, 'kursus_id', 'ref', 'kursus', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('sertifikat', 5, 'tgl', 'date', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('sertifikat', 6, 'nilai', 'number', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('sertifikat', 7, 'status', 'option', 'Berlaku,Dicabut', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('sertifikat', 8, 'keterangan', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 1, 'pengirim_id', 'ref', 'pengguna', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 2, 'penerima_id', 'ref', 'pengguna', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 3, 'nama', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 4, 'isi', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 5, 'tgl', 'date', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 6, 'jam', 'text', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 7, 'status', 'option', 'Belum dibaca,Dibaca', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('pesan', 8, 'keterangan', 'textarea', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('delegasi', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('delegasi', 1, 'pengguna_id', 'ref', 'pengguna', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('delegasi', 2, 'nama', 'text', '', '1', 1);
INSERT OR REPLACE INTO _kolom VALUES ('delegasi', 3, 'izin', 'option', 'Pengguna,Peserta,Kursus,Soal,Sertifikat', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('delegasi', 4, 'sampai', 'date', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('delegasi', 5, 'status', 'option', 'Aktif,Nonaktif', '0', 1);
INSERT OR REPLACE INTO _kolom VALUES ('delegasi', 6, 'keterangan', 'textarea', '', '0', 0);

-- data contoh (boleh dihapus)
INSERT OR IGNORE INTO pengguna ("id", "nama", "email", "peran", "slug", "bio", "profil", "status", "keterangan") VALUES (1, 'Admin Utama', 'admin@contoh.id', 'admin', 'admin-utama', 'Pengelola LMS.', 'Privat', 'Aktif', '');
INSERT OR IGNORE INTO pengguna ("id", "nama", "email", "peran", "slug", "bio", "profil", "status", "keterangan") VALUES (2, 'Rina Wijaya', 'dosen@contoh.id', 'dosen', 'rina-wijaya', 'Dosen pemrograman web.', 'Publik', 'Aktif', '');
INSERT OR IGNORE INTO pengguna ("id", "nama", "email", "peran", "slug", "bio", "profil", "status", "keterangan") VALUES (3, 'Budi Santoso', 'mahasiswa@contoh.id', 'mahasiswa', 'budi-santoso', 'Mahasiswa informatika.', 'Publik', 'Aktif', '');
INSERT OR IGNORE INTO pengguna ("id", "nama", "email", "peran", "slug", "bio", "profil", "status", "keterangan") VALUES (4, 'Sari Dewi', 'sari@contoh.id', 'mahasiswa', 'sari-dewi', 'Mahasiswa informatika.', 'Privat', 'Aktif', '');
INSERT OR IGNORE INTO pengguna ("id", "nama", "email", "peran", "slug", "bio", "profil", "status", "keterangan") VALUES (5, 'Andi Pratama', 'andi@contoh.id', 'mahasiswa', 'andi-pratama', 'Mahasiswa informatika.', 'Privat', 'Aktif', '');
INSERT OR IGNORE INTO kursus ("id", "kode", "nama", "slug", "pengguna_id", "deskripsi", "lulus", "durasi", "status", "periode", "keterangan") VALUES (1, 'WEB1', 'Dasar Pemrograman Web', 'dasar-web', 2, 'HTML dan CSS dari nol.', 70, 15, 'Terbit', 'Semester Ganjil 2026/2027', '');
INSERT OR IGNORE INTO kursus ("id", "kode", "nama", "slug", "pengguna_id", "deskripsi", "lulus", "durasi", "status", "periode", "keterangan") VALUES (2, 'BD1', 'Pengantar Basis Data', 'basis-data', 2, 'Tabel, relasi, dan kunci.', 60, 20, 'Draf', 'Semester Ganjil 2026/2027', '');
INSERT OR IGNORE INTO materi ("id", "kursus_id", "nama", "urut", "isi", "pdf", "youtube", "status", "keterangan") VALUES (1, 1, 'Mengenal HTML', 1, 'HTML menyusun struktur halaman memakai elemen seperti judul, paragraf, dan tautan.', 'https://www.w3.org/TR/html52/html52.pdf', 'https://www.youtube.com/watch?v=UB1O30fR-EE', 'Aktif', '');
INSERT OR IGNORE INTO materi ("id", "kursus_id", "nama", "urut", "isi", "pdf", "youtube", "status", "keterangan") VALUES (2, 1, 'Gaya dengan CSS', 2, 'CSS mengatur tampilan: warna, jarak, dan tata letak.', '', '', 'Aktif', '');
INSERT OR IGNORE INTO soal ("id", "kursus_id", "nama", "a", "b", "c", "d", "kunci", "pdf", "youtube", "status", "keterangan") VALUES (1, 1, 'Elemen HTML untuk judul tingkat pertama adalah', 'p', 'h1', 'div', 'title', 'B', '', '', 'Aktif', '');
INSERT OR IGNORE INTO soal ("id", "kursus_id", "nama", "a", "b", "c", "d", "kunci", "pdf", "youtube", "status", "keterangan") VALUES (2, 1, 'Properti CSS untuk warna teks adalah', 'color', 'font', 'background', 'margin', 'A', '', '', 'Aktif', '');
INSERT OR IGNORE INTO peserta ("id", "pengguna_id", "nama", "kursus_id", "tgl", "selesai", "nilai", "status", "keterangan") VALUES (1, 3, '', 1, '2026-09-01', '1,2', 85, 'Lulus', '');
INSERT OR IGNORE INTO peserta ("id", "pengguna_id", "nama", "kursus_id", "tgl", "selesai", "nilai", "status", "keterangan") VALUES (2, 4, '', 1, '2026-09-05', '1,2', 55, 'Belajar', '');
INSERT OR IGNORE INTO peserta ("id", "pengguna_id", "nama", "kursus_id", "tgl", "selesai", "nilai", "status", "keterangan") VALUES (3, 5, '', 1, '2026-09-10', '1', '', 'Belajar', '');
INSERT OR IGNORE INTO sertifikat ("id", "nomor", "nama", "pengguna_id", "kursus_id", "tgl", "nilai", "status", "keterangan") VALUES (1, 'LMS-A1B2C3D4E5', 'Budi Santoso', 3, 1, '2026-09-20', 85, 'Berlaku', '');
INSERT OR IGNORE INTO pesan ("id", "pengirim_id", "penerima_id", "nama", "isi", "tgl", "jam", "status", "keterangan") VALUES (1, 2, 3, 'Selamat, Anda lulus', 'Selamat Budi, Anda lulus kursus Dasar Pemrograman Web dengan nilai 85. Sertifikat sudah tersedia di menu Sertifikat Saya.', '2026-09-20', '10:15', 'Dibaca', '');
INSERT OR IGNORE INTO pesan ("id", "pengirim_id", "penerima_id", "nama", "isi", "tgl", "jam", "status", "keterangan") VALUES (2, 2, 4, 'Remedial ujian', 'Sari, nilai ujian Anda belum mencapai batas lulus. Silakan ulangi materi lalu ikuti ujian lagi.', '2026-09-21', '08:30', 'Belum dibaca', '');
INSERT OR IGNORE INTO pesan ("id", "pengirim_id", "penerima_id", "nama", "isi", "tgl", "jam", "status", "keterangan") VALUES (3, 1, 2, 'Pengumuman periode', 'Bu Rina, laporan kinerja semester ganjil dapat dicetak dari Dashboard.', '2026-12-10', '09:00', 'Belum dibaca', '');

-- Unduhan
CREATE TABLE IF NOT EXISTS unduhan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "nama" TEXT NOT NULL DEFAULT '',
  "jenis" TEXT NOT NULL DEFAULT '',
  "berkas" TEXT NOT NULL DEFAULT '',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

-- definisi kolom (tipe form DonatJS)
INSERT OR REPLACE INTO _kolom VALUES ('unduhan', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('unduhan', 1, 'nama', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('unduhan', 2, 'jenis', 'option', 'Template,Latar,Panduan', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('unduhan', 3, 'berkas', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('unduhan', 4, 'keterangan', 'textarea', '', '0', 0);

INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (1, 'Template PPT IPWIJA', 'Template', '/unduh/template/template-ppt-ipwija.pptx', '8 slide bertema biru dan emas dengan motif bar dan donut chart, siap diedit.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (2, 'Latar Meeting 1', 'Latar', '/unduh/latar/latar-1.png', 'PNG 1920x1080 untuk Zoom atau Google Meet. Biru gradasi dengan donut dan bar chart.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (3, 'Latar Meeting 2', 'Latar', '/unduh/latar/latar-2.png', 'PNG 1920x1080 untuk Zoom atau Google Meet. Navy gelap dengan donut besar di sisi kanan.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (4, 'Latar Meeting 3', 'Latar', '/unduh/latar/latar-3.png', 'PNG 1920x1080 untuk Zoom atau Google Meet. Putih kebiruan dengan donut dan bar biru muda.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (5, 'Latar Meeting 4', 'Latar', '/unduh/latar/latar-4.png', 'PNG 1920x1080 untuk Zoom atau Google Meet. Navy dengan donut dan bar beraksen emas.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (6, 'Latar Meeting 5', 'Latar', '/unduh/latar/latar-5.png', 'PNG 1920x1080 untuk Zoom atau Google Meet. Biru dengan donut tiga warna dan bar chart.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (7, 'Panduan Admin', 'Panduan', '/unduh/manual/manual-admin.pdf', 'PDF. Pengaturan awal, pengguna, kursus, delegasi, sertifikat, dan laporan.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (8, 'Panduan Dosen', 'Panduan', '/unduh/manual/manual-dosen.pdf', 'PDF. Menyusun kursus, materi, bank soal, memantau peserta, dan siaran pesan.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (9, 'Panduan Mahasiswa', 'Panduan', '/unduh/manual/manual-mahasiswa.pdf', 'PDF. Daftar akun, ikut kursus, ujian, sertifikat, dan verifikasi.');
-- Jalankan di database learn HANYA jika tabel/kolom ini belum ada.
CREATE TABLE IF NOT EXISTS foto_profil (pengguna_id INTEGER PRIMARY KEY, kode TEXT NOT NULL UNIQUE, tipe TEXT NOT NULL, data TEXT NOT NULL, ukuran INTEGER NOT NULL, ubah INTEGER NOT NULL);
ALTER TABLE pengguna ADD COLUMN foto TEXT NOT NULL DEFAULT '';
