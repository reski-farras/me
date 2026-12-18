import { projects } from './projects.js';

export const skillGroups = [
  {
    name: 'Jaringan',
    skills: [
      ['Mininet', 'Membangun topologi virtual untuk menguji rute antarswitch.'],
      ['Ryu Controller', 'Mengatur aliran paket melalui controller OpenFlow berbasis Python.'],
      ['Wireshark', 'Membaca rekaman paket untuk menelusuri masalah koneksi.'],
      ['OSPF', 'Menguji perpindahan rute saat salah satu jalur terputus.'],
      ['VLAN', 'Memisahkan segmen jaringan pada switch.'],
    ],
  },
  {
    name: 'Infrastruktur',
    skills: [
      ['Linux', 'Mengelola proses, izin berkas, dan layanan jaringan.'],
      ['Docker', 'Mengemas aplikasi dan dependensinya ke dalam container.'],
      ['Docker Compose', 'Menjalankan aplikasi, basis data, dan pemantauan dalam satu konfigurasi.'],
      ['Nginx', 'Meneruskan permintaan ke beberapa replika aplikasi.'],
      ['Prometheus', 'Mengumpulkan metrik layanan untuk memantau kondisi server.'],
    ],
  },
  {
    name: 'Pengembangan',
    skills: [
      ['Python', 'Menulis skrip otomasi dan mengolah hasil eksperimen.'],
      ['Django', 'Membangun dashboard untuk menampilkan data jaringan.'],
      ['JavaScript', 'Menghubungkan kontrol antarmuka dengan data pada peramban.'],
      ['REST API', 'Mengambil data topologi dari pengendali jaringan untuk ditampilkan pada dasbor.'],
      ['WebSocket', 'Mengirim pembaruan kondisi jaringan ke dasbor melalui koneksi yang persisten.'],
      ['Git', 'Melacak perubahan kode dan membandingkan revisi.'],
      ['SQL', 'Menggabungkan tabel dan merangkum hasil pengukuran.'],
    ],
  },
  {
    name: 'Data & ML',
    skills: [
      ['Pembelajaran mesin', 'Memilih fitur, melatih model, dan mengevaluasi hasil prediksi.'],
      ['pandas', 'Membersihkan data dan merangkum pengamatan per interval.'],
      ['NumPy', 'Menghitung statistik dasar dari sampel sinyal.'],
      ['scikit-learn', 'Melatih model klasifikasi dan mengevaluasi prediksinya.'],
      ['Matplotlib', 'Membuat grafik trafik dan menandai lonjakan paket.'],
      ['Jupyter', 'Mendokumentasikan eksperimen bersama kode dan hasilnya.'],
    ],
  },
];

export function skillKey(name) {
  const key = name.trim().toLowerCase();
  return key === 'ryu' ? 'ryu controller' : key;
}

const known = new Set(skillGroups.flatMap(group => group.skills.map(([name]) => skillKey(name))));
const additions = [];
for (const project of projects) {
  for (const name of project.tools) {
    const key = skillKey(name);
    if (known.has(key)) continue;
    additions.push([name, 'Digunakan dalam proyek ' + project.title + '.']);
    known.add(key);
  }
}
if (additions.length) skillGroups.push({ name:'Teknologi proyek', skills:additions });

export const iconName = name => name.toLowerCase().replace(/[^a-z0-9]/g, '');
