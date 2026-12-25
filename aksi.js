// Kemampuan bersama yang bukan CRUD; dinyalakan lewat kunci "aksi" di data aplikasi
import { wajib, wib, acak, one } from './inti.js';

export const AKSI = {
  // harga dan stok selalu dibaca di server; data: { items: [{ produk_id, jumlah }] }
  checkout: tb => async (db, u, d) => {
    wajib(Object.values(tb).every(n => /^[A-Za-z_]\w*$/.test(n)), 'Konfigurasi aplikasi tidak sah', 500);
    wajib(u, 'Silakan masuk', 401);
    wajib(Array.isArray(d.items) && d.items.length && d.items.length <= 30, 'Keranjang tidak sah', 400);
    const baris = [];
    for (const it of d.items) {
      const n = Number(it?.jumlah);
      wajib(Number.isInteger(n) && n > 0 && n <= 1000, 'Jumlah tidak sah', 400);
      const p = await one(db, `SELECT id, nama, harga FROM ${tb.produk} WHERE id = ? AND status = 'Aktif'`, Number(it.produk_id));
      wajib(p, 'Produk tidak tersedia', 404);
      baris.push({ ...p, n });
    }
    const kode = 'ORD-' + acak(8).toUpperCase(), total = baris.reduce((s, b) => s + b.harga * b.n, 0);
    // batch D1 = satu transaksi; CHECK (stok >= 0) membatalkan semuanya bila stok kurang
    await db.batch([
      db.prepare(`INSERT INTO ${tb.pesanan} (kode, pengguna_id, tgl, total, status) VALUES (?, ?, ?, ?, 'Baru')`).bind(kode, u.id, wib().slice(0, 10), total),
      ...baris.flatMap(b => [
        db.prepare(`UPDATE ${tb.produk} SET stok = stok - ? WHERE id = ?`).bind(b.n, b.id),
        db.prepare(`INSERT INTO ${tb.item} (pesanan_id, produk_id, nama, harga, jumlah) VALUES ((SELECT id FROM ${tb.pesanan} WHERE kode = ?), ?, ?, ?, ?)`).bind(kode, b.id, b.nama, b.harga, b.n),
      ]),
    ]);
    return { kode, total };
  },
};
