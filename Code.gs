// 1) Ganti dengan ID spreadsheet dari URL Google Sheets.
// Contoh URL: https://docs.google.com/spreadsheets/d/ID_SPREADSHEET/edit
const SPREADSHEET_ID = 'GANTI_DENGAN_ID_SPREADSHEET';
const SHEET_NAME = 'Data Peserta Didik';

const FIELDS = [
  ['nama', 'Nama lengkap peserta didik'],
  ['nisn', 'Nomor Induk / NISN'],
  ['lahir', 'Tempat, tanggal lahir'],
  ['jenis_kelamin', 'Jenis kelamin'],
  ['agama', 'Agama'],
  ['status_keluarga', 'Status dalam keluarga'],
  ['anak_ke', 'Anak ke'],
  ['alamat_peserta', 'Alamat peserta didik'],
  ['telp_peserta', 'Nomor telepon peserta didik'],
  ['sekolah_asal', 'Sekolah asal'],
  ['diterima', 'Diterima di sekolah ini'],
  ['kelas', 'Di kelas'],
  ['tanggal_masuk', 'Tanggal diterima'],
  ['ayah', 'Nama ayah'],
  ['ibu', 'Nama ibu'],
  ['alamat_ortu', 'Alamat orang tua'],
  ['telp_ortu', 'Nomor telepon orang tua'],
  ['pekerjaan_ayah', 'Pekerjaan ayah'],
  ['pekerjaan_ibu', 'Pekerjaan ibu'],
  ['wali', 'Nama wali siswa'],
  ['alamat_wali', 'Alamat wali peserta didik'],
  ['telp_wali', 'Nomor telepon wali'],
  ['pekerjaan_wali', 'Pekerjaan wali peserta didik']
];

function doGet() {
  return jsonOutput_({ ok: true, message: 'Endpoint formulir aktif.' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  let locked = false;
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    if (!payload.nama || !payload.nisn) {
      return jsonOutput_({ ok: false, message: 'Nama dan NISN wajib diisi.' });
    }

    lock.waitLock(10000);
    locked = true;
    const sheet = getSheet_();
    const row = [new Date()].concat(FIELDS.map(([key]) => safeCell_(payload[key])));
    sheet.appendRow(row);
    return jsonOutput_({ ok: true, message: 'Data berhasil disimpan.' });
  } catch (error) {
    return jsonOutput_({ ok: false, message: String(error.message || error) });
  } finally {
    if (locked) lock.releaseLock();
  }
}

function getSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);

  const headers = ['Waktu disimpan'].concat(FIELDS.map(([, label]) => label));
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Mencegah teks yang dimulai karakter formula dijalankan sebagai formula Sheets.
function safeCell_(value) {
  const text = value == null ? '' : String(value).trim();
  return /^[\s]*[=+\-@]/.test(text) ? "'" + text : text;
}

function jsonOutput_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

