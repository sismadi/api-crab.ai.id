INSERT INTO basisdata (kode, nama, binding, konfig) VALUES ('db-shop', 'Toko', 'DB_SHOP', '
{
 "peran": [
  "pembeli",
  "penjual",
  "kasir",
  "kurir",
  "admin"
 ],
 "admin": "admin",
 "adminSemua": true,
 "daftar": true,
 "profil": {
  "profil": "Privat"
 },
 "publik": {
  "produk": {
   "status": "Aktif"
  },
  "toko": {
   "status": "Aktif"
  },
  "unduhan": {}
 },
 "aturan": {
  "pembeli": {
   "milik": {
    "alamat": "pengguna_id"
   },
   "lihat": {
    "pengguna": "id",
    "pesanan": "pengguna_id",
    "pesanan_item": "pesanan_id.pengguna_id"
   }
  },
  "penjual": {
   "milik": {
    "alamat": "pengguna_id",
    "toko": "pengguna_id",
    "produk": "toko_id.pengguna_id"
   },
   "lihat": {
    "pengguna": "id",
    "pesanan": "toko_id.pengguna_id",
    "pesanan_item": "pesanan_id.toko_id.pengguna_id"
   }
  },
  "kasir": {
   "milik": {
    "alamat": "pengguna_id"
   },
   "lihat": {
    "pengguna": "id"
   }
  },
  "kurir": {
   "milik": {
    "alamat": "pengguna_id"
   },
   "lihat": {
    "pengguna": "id",
    "pesanan": "kurir_id"
   }
  }
 }
}
')
ON CONFLICT(kode) DO UPDATE SET konfig = excluded.konfig;
