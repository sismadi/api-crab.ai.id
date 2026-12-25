// Membentuk aplikasi dari kolom basisdata.konfig. MODUL hanya untuk aplikasi lama yang masih berupa kode.
import { buatApp } from './mesin.js';
import learn from './learn.js';

const MODUL = { learn };
export function ambilApp(info) {
  const k = JSON.parse(info.konfig || '{}');
  return k.modul ? MODUL[k.modul] : buatApp(k);
}
