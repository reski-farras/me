export const projects = [
  {
    id: 'sdn', color: 'blue', field: 'Networking', title: 'SDN Topology',
    description: 'Merancang topologi jaringan di Mininet dan mengatur aliran trafik dengan aturan kustom pada Ryu Controller.',
    detail: 'Load balancing dikendalikan dari satu controller agar kebijakan trafik dapat diubah tanpa mengonfigurasi setiap switch secara terpisah.',
    tools: ['Mininet', 'Ryu', 'Python'], protocol: 'SDN',
    diagram: { source: 'Host A', paths: ['Switch 1', 'Switch 2'], target: 'Host B', action: 'Alihkan jalur' }
  },
  {
    id: 'monitor', color: 'green', field: 'Network Development', title: 'Dashboard SDN untuk Topologi & Load Balancing',
    github: 'https://github.com/shrlyza22/Final-Project-Netdev',
    image: 'images/deployment-netdev.webp',
    description: 'Dasbor untuk menampilkan topologi Mininet dan memantau pembagian trafik yang diatur Ryu Controller.',
    contributions: [
      'Memimpin kelompok, membagi pekerjaan, dan memastikan tiap komponen siap saat integrasi.',
      'Menyiapkan VM dan memasang dependensi awal untuk controller, emulator jaringan, dan website.',
      'Menghubungkan kedua VM agar switch di Mininet dapat berkomunikasi dengan Ryu Controller.',
      'Menerapkan aplikasi web pemantauan dan menghubungkannya ke REST API untuk mengambil data topologi.',
      'Menyiapkan koneksi WebSocket agar dasbor dapat menerima pembaruan jaringan saat berjalan.',
    ],
    detail: 'Layanan yang terpisah mengirimkan data jaringan ke satu dashboard sehingga kondisi infrastruktur dapat dipantau dari satu tempat.',
    tools: ['Mininet', 'Ryu', 'REST API', 'WebSocket'], protocol: 'NetDev',
    diagram: { source: 'Docker', paths: ['Layanan A', 'Layanan B'], target: 'Django', action: 'Pilih layanan lain' }
  },
  {
    id: 'health', color: 'red', field: 'Machine learning', title: 'Heart Attack Risk Analysis',
    description: 'Mengolah data medis dengan Random Forest untuk mempelajari pola yang berkaitan dengan risiko serangan jantung.',
    detail: 'Eksplorasi menggunakan fitur seperti detak jantung dan tipe nyeri dada dalam alur analisis berbasis Python.',
    tools: ['Python', 'Pandas', 'Scikit-learn'], protocol: 'ML',
    diagram: { source: 'Dataset', paths: ['Detak jantung', 'Nyeri dada'], target: 'Model', action: 'Sorot fitur lain' }
  },
  {
    id: 'finops', color: 'gold', field: 'FinOps', title: 'Cloud Cost Prediction',
    github: 'https://github.com/reski-farras/ml_webproject',
    description: 'Mengestimasi biaya komputasi cloud dari pemakaian sumber daya melalui aplikasi Django.',
    detail: 'Aplikasi membandingkan jam CPU yang dipakai dengan yang diminta. Nilai efisiensi ini digabungkan dengan data penyimpanan dan input lain sebelum diproses oleh model prediksi.',
    tools: ['Python', 'Django', 'pandas'], protocol: 'FinOps',
    diagram: { source: 'Input', paths: ['Jam CPU', 'Storage (GB)'], target: 'Estimasi', action: 'Sorot input lain' }
  }
];
