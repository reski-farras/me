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
      ['Git', 'Melacak perubahan kode dan membandingkan revisi.'],
      ['SQL', 'Menggabungkan tabel dan merangkum hasil pengukuran.'],
    ],
  },
  {
    name: 'Data & ML',
    skills: [
      ['pandas', 'Membersihkan data dan merangkum pengamatan per interval.'],
      ['NumPy', 'Menghitung statistik dasar dari sampel sinyal.'],
      ['scikit-learn', 'Melatih model klasifikasi dan mengevaluasi prediksinya.'],
      ['Matplotlib', 'Membuat grafik trafik dan menandai lonjakan paket.'],
      ['Jupyter', 'Mendokumentasikan eksperimen bersama kode dan hasilnya.'],
    ],
  },
];

export const iconName = name => name.toLowerCase().replace(/[^a-z0-9]/g, '');
