// Reference catalog for the mock QA dataset.
// Division -> departments -> product types -> product names.

export const DIVISIONS = [
  {
    name: 'PV Virus',
    weight: 47,
    departments: [
      {
        name: 'PV Polio',
        weight: 60,
        productTypes: [
          {
            name: 'Bulk Product',
            weight: 55,
            products: ['Polio Monovalen Bulk 1', 'Polio Monovalen Bulk 2', 'Polio Trivalen Bulk'],
          },
          {
            name: 'Single Harvest Product',
            weight: 45,
            products: ['Single Harvest Polio Tipe 1', 'Single Harvest Polio Tipe 2'],
          },
        ],
      },
      {
        name: 'PV Campak',
        weight: 40,
        productTypes: [
          {
            name: 'Bulk Product',
            weight: 50,
            products: ['Campak Bulk A', 'Campak Bulk B'],
          },
          {
            name: 'Finish Product',
            weight: 50,
            products: ['Vaksin Campak Vial 10 Dosis', 'Vaksin Campak Vial 1 Dosis'],
          },
        ],
      },
    ],
  },
  {
    name: 'PPOT',
    weight: 38,
    departments: [
      {
        name: 'Bahan Baku',
        weight: 55,
        productTypes: [
          {
            name: 'Raw Material',
            weight: 100,
            products: ['Bahan Baku Antigen', 'Bahan Baku Adjuvant', 'Bahan Baku Eksipien'],
          },
        ],
      },
      {
        name: 'Ekstraksi',
        weight: 45,
        productTypes: [
          {
            name: 'Bulk Product',
            weight: 70,
            products: ['DPT Bulk', 'Hepatitis B Bulk'],
          },
          {
            name: 'Finish Product',
            weight: 30,
            products: ['Vaksin DPT-HB-Hib Vial'],
          },
        ],
      },
    ],
  },
  {
    name: 'Bioline',
    weight: 6.5,
    departments: [
      {
        name: 'QC Bioline',
        weight: 100,
        productTypes: [
          {
            name: 'Finish Product',
            weight: 100,
            products: ['Reagen Diagnostik Bioline', 'Rapid Test Bioline'],
          },
        ],
      },
    ],
  },
  {
    name: 'Import',
    weight: 4.3,
    departments: [
      {
        name: 'Import QC',
        weight: 100,
        productTypes: [
          {
            name: 'Finish Product',
            weight: 100,
            products: ['Vaksin Import Terminasi', 'Produk Import Repacking'],
          },
        ],
      },
    ],
  },
  {
    name: 'PV Bakteri',
    weight: 0.65,
    departments: [
      {
        name: 'PV BCG',
        weight: 50,
        productTypes: [
          { name: 'Bulk Product', weight: 100, products: ['BCG Bulk'] },
        ],
      },
      {
        name: 'PV TT',
        weight: 50,
        productTypes: [
          { name: 'Bulk Product', weight: 100, products: ['TT Bulk'] },
        ],
      },
    ],
  },
]

export const REVIEWERS = [
  'Aisyah Putri',
  'Bagas Dwi Nugroho',
  'Citra Ramadhani',
  'Dimas Aji Saputra',
  'Elvina Sari',
  'Farhan Maulana',
  'Gita Anggraeni',
  'Hendra Wijaya',
]

export const REJECT_TYPES = [
  'Hasil Uji Tidak Memenuhi Syarat',
  'Kontaminasi Mikroba',
  'Deviasi Proses Produksi',
  'Kerusakan Kemasan',
]

export const QUARANTINE_TYPES = [
  'Menunggu Hasil Uji Lab',
  'Menunggu Kelengkapan Dokumen',
  'Menunggu Review QA',
  'Investigasi Deviasi',
]

// Decided statuses only — used for duration/aggregate charts that don't apply to Pending.
export const STATUS_MUTU = ['Release', 'Reject', 'Karantina']

// All statuses a batch can be in, including the pre-decision state.
export const ALL_STATUS_MUTU = ['Pending', 'Release', 'Reject', 'Karantina']

export const STATUS_COLORS = {
  Pending: '#64748b',
  Release: '#1f9d55',
  Reject: '#e0393e',
  Karantina: '#e8a90b',
}
