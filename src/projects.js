export const projects = [
  {
    id: 'sdn', color: 'blue', field: 'Networking', title: 'SDN Topology',
    description: 'Merancang topologi jaringan di Mininet dan mengatur aliran trafik dengan aturan kustom pada Ryu Controller.',
    detail: 'Load balancing dikendalikan dari satu controller agar kebijakan trafik dapat diubah tanpa mengonfigurasi setiap switch secara terpisah.',
    tools: ['Mininet', 'Ryu', 'Python'], node: 'Switch', protocol: 'SDN', symbol: '⇄'
  },
  {
    id: 'monitor', color: 'green', field: 'Infrastructure', title: 'Network Dev Final Project',
    description: 'Membangun layanan jaringan dalam container Docker dan menyatukan pemantauannya lewat dashboard Django.',
    detail: 'Layanan yang terpisah mengirimkan data jaringan ke satu dashboard sehingga kondisi infrastruktur dapat dipantau dari satu tempat.',
    tools: ['Docker', 'Django', 'SDN'], node: 'Server', protocol: 'Cloud', symbol: '▤'
  },
  {
    id: 'health', color: 'red', field: 'Machine learning', title: 'Heart Attack Risk Analysis',
    description: 'Mengolah data medis dengan Random Forest untuk mempelajari pola yang berkaitan dengan risiko serangan jantung.',
    detail: 'Eksplorasi menggunakan fitur seperti detak jantung dan tipe nyeri dada dalam alur analisis berbasis Python.',
    tools: ['Python', 'Pandas', 'Scikit-learn'], node: 'Model', protocol: 'ML', symbol: '⌘'
  }
];
