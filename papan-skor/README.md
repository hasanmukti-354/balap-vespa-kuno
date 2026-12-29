# Papan skor

Skor disimpan di Google Sheets lewat Google Apps Script.

1. Buat spreadsheet baru di https://sheets.new dan beri nama, misalnya "Skor Balap Vespa".
2. Buka **Ekstensi > Apps Script**, hapus isi `Code.gs`, tempel seluruh isi `Kode.gs`, lalu simpan.
3. Klik **Deploy > New deployment**, pilih jenis **Web app**.
4. **Execute as**: Me. **Who has access**: Anyone. Klik **Deploy** dan beri izin.
5. Salin **Web app URL** yang berakhiran `/exec` ke `SKOR_URL` di `index.html`.

Setelah mengubah `Kode.gs`: **Deploy > Manage deployments > Edit > New version**, supaya URL tetap sama.

- Hapus skor: hapus barisnya di lembar **Skor**.
- Isi papan skor (nama, skuter, waktu) bisa dibaca siapa saja; spreadsheet tetap privat.
- Waktu dihitung di browser pemain, jadi orang yang paham teknis bisa memalsukannya. Untuk lomba berhadiah, verifikasi pemenang secara langsung.
