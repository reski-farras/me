# Portofolio Astro dan React

## Jalankan di PowerShell

Dari folder proyek, jalankan `npm.cmd ci` untuk memasang versi paket dari lockfile. Jalankan `npm.cmd run dev` dan buka alamat yang dicetak terminal dengan path `/webporto/`. Tekan Ctrl+C untuk berhenti.

## Latihan pertama

1. Buka `src/pages/index.astro`, cari bagian Featured Projects, dan ubah deskripsi salah satu proyek. Simpan lalu lihat hasilnya di browser.
2. Buka `src/components/Navigation.jsx`. State `open` menentukan apakah menu HP terbuka. Astro memasang komponen ini dengan `client:load` agar tombol bisa merespons klik. Coba perkecil lebar browser dan pilih Projects dari menu.
3. Untuk memperbarui CV, ganti `public/cv-reski.pdf`. Foto profil dan favicon ada di `public/images/`. Gaya halaman ada di `src/styles/portfolio.css`.
4. Jalankan `npm.cmd run build`, lalu `npm.cmd run preview` untuk memeriksa hasil produksi. Buka CV dan portofolio PDF dari halaman preview.

## Git dan publikasi

Pekerjaan migrasi ada di branch `feat/astro-react-portfolio`. Periksa `git status` dan `git log -1 --oneline`. Untuk mengirim branch ini sendiri, jalankan `git push -u origin feat/astro-react-portfolio`, lalu buka pull request ke main.

Saat siap mengganti situs publik, pilih **Settings → Pages → Build and deployment → Source → GitHub Actions** di repo. Setelah PR masuk ke main, workflow pages.yml membangun Astro dan menerbitkan folder dist ke GitHub Pages. Cek hasil proses di tab Actions. Untuk perubahan berikutnya, buat branch baru dari main yang sudah diperbarui.
