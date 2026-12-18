export const projects = [
  {
    id: 'sdn', color: 'blue', field: 'Networking', title: 'SDN Topology',
    image: 'images/sdn-topologi-3.png',
    visual: { title:'Topologi nomor 3', caption:'Skenario perutean searah pada Soal Tipe B.', alt:'Diagram acuan skenario ketiga dengan jalur H1 ke H3 melalui S1, S3, dan S2.', width:781, height:665 },
    description: 'Mengatur jalur paket pada topologi Mininet melalui aturan OpenFlow di Ryu Controller.',
    contributions: [
      'Menyiapkan Mininet dan Ryu Controller pada dua mesin virtual Ubuntu 20.04.',
      'Membangun topologi nomor 3 di Mininet sesuai diagram pada Soal Tipe B.',
      'Menulis aturan penerusan agar trafik mengikuti arah jarum jam, termasuk jalur H1 menuju H3 melalui S1, S3, lalu S2.',
      'Memeriksa catatan Open vSwitch untuk memverifikasi jalur paket terhadap aturan pengendali.',
    ],
    tools: ['Mininet', 'Ryu', 'Python'], protocol: 'SDN',
    diagram: { source: 'Host A', paths: ['Switch 1', 'Switch 2'], target: 'Host B', action: 'Alihkan jalur' }
  },
  {
    id: 'monitor', color: 'green', field: 'Network Development', title: 'Dashboard SDN untuk Topologi & Load Balancing',
    github: 'https://github.com/shrlyza22/Final-Project-Netdev',
    image: 'images/deployment-netdev.webp',
    visual: { title:'Deployment awal', caption:'Topologi Mininet terhubung ke Ryu Controller.', alt:'Dasbor dengan empat switch, empat host, dan status API Connected.', width:1919, height:929 },
    description: 'Dasbor untuk menampilkan topologi Mininet dan memantau pembagian trafik yang diatur Ryu Controller.',
    contributions: [
      'Memimpin kelompok, membagi pekerjaan, dan memastikan tiap komponen siap saat integrasi.',
      'Menyiapkan VM dan memasang dependensi awal untuk controller, emulator jaringan, dan website.',
      'Menghubungkan kedua VM agar switch di Mininet dapat berkomunikasi dengan Ryu Controller.',
      'Menerapkan aplikasi web pemantauan dan menghubungkannya ke REST API untuk mengambil data topologi.',
      'Menyiapkan koneksi WebSocket agar dasbor dapat menerima pembaruan jaringan saat berjalan.',
    ],
    tools: ['Mininet', 'Ryu', 'REST API', 'WebSocket'], protocol: 'NetDev',
    diagram: { source: 'Docker', paths: ['Layanan A', 'Layanan B'], target: 'Django', action: 'Pilih layanan lain' }
  },
  {
    id: 'health', color: 'red', field: 'Machine learning', title: 'Heart Attack Risk Analysis',
    description: 'Mengolah data medis dengan Random Forest untuk mempelajari pola yang berkaitan dengan risiko serangan jantung.',
    contributions: ['Mengolah data medis menggunakan Python dan pandas.', 'Menelaah fitur seperti detak jantung dan tipe nyeri dada sebagai masukan model.', 'Menggunakan Random Forest untuk mengklasifikasikan risiko berdasarkan fitur yang tersedia.'],
    tools: ['Python', 'Pandas', 'Scikit-learn'], protocol: 'ML',
    diagram: { source: 'Dataset', paths: ['Detak jantung', 'Nyeri dada'], target: 'Model', action: 'Sorot fitur lain' }
  },
  {
    id: 'finops', color: 'gold', field: 'FinOps', title: 'CloudCost AI',
    github: 'https://github.com/alfazri-hub/ai-bigdata-dashboard',
    image: 'images/cloudcost-ai.webp',
    visual: { title: 'Tim CloudCost AI', caption: 'Halaman tim pada aplikasi estimasi biaya cloud.', alt: 'Halaman tim CloudCost AI yang menampilkan anggota kelompok, termasuk Reski.', width: 1917, height: 1037 },
    description: 'Aplikasi estimasi biaya cloud berdasarkan penggunaan sumber daya. Saya bertanggung jawab atas pengembangan model pembelajaran mesin.',
    contributions: [
      'Menentukan kolom masukan dan target prediksi biaya cloud.',
      'Menyiapkan data pelatihan dan memilih algoritma yang sesuai untuk memperkirakan biaya.',
      'Melatih model dan mengevaluasi hasil prediksinya sebelum digunakan pada aplikasi.',
      'Meninjau perkembangan situs web, laporan, dan materi presentasi agar selaras dengan cara kerja dan hasil model.',
    ],
    tools: ['Python', 'Pembelajaran mesin'], protocol: 'FinOps',
  }
];
