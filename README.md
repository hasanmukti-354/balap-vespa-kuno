# Balap Skuter Kuno

Game balap skuter klasik di browser: tiga sirkuit, tujuh lawan, tiga putaran.

**Main:** https://balap-skuter-kuno.rils.web.id/

| Aksi | Laptop | HP |
|---|---|---|
| Belok | ← → atau A D | Tombol panah |
| Gas | ↑ atau W | Otomatis |
| Rem | ↓ atau S | Rem |
| Gas pol | Spasi | Gas pol |
| Klakson | H | - |
| Jeda | P | Jeda |

Tingkat kesulitan (Santai, Normal, Ngebut) mengatur laju lawan dan jumlah angkot serta becak. Rekor disimpan terpisah per tingkat.

Kode game ada di folder `rils/` (`index.html`, `gaya.css`, `sprite.js`, `game.js`), tanpa proses build, dan terbit di Rils. Mengubah folder ini tidak otomatis mengubah game yang terbit. `index.html` di tingkat atas hanya mengalihkan link GitHub Pages lama.

Papan skor memakai tabel `skor` di Rils: pemain hanya bisa melihat dan menambah.

Data skuter, sirkuit, dan lawan ada di konstanta `SCOOTS`, `TRACKS`, `LEVELS`, dan `RIVALS`.
