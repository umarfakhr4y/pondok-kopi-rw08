-- =============================================================================
-- Seed Data Awal — Portal RW 08 Pondok Kopi
-- Jalankan setelah schema.sql di Supabase SQL Editor
-- =============================================================================

-- 1. Pengaturan & Profil RW 08 Pondok Kopi
insert into public.rw_settings (
  id,
  rw_name,
  kelurahan,
  kecamatan,
  kota,
  tagline,
  vision,
  mission,
  history,
  rules_summary,
  secretariat_address,
  official_whatsapp,
  official_email,
  rt_list
) values (
  1,
  'RW 08 Pondok Kopi',
  'Pondok Kopi',
  'Duren Sawit',
  'Jakarta Timur',
  'Guyub, Transparan, Aman, dan Melayani Warga',
  'Mewujudkan lingkungan RW 08 Pondok Kopi yang aman, bersih, guyub, religius, dan transparan melalui pelayanan publik berbasis digital.',
  E'1. Memberikan pelayanan administrasi warga yang cepat, ramah, dan akuntabel.\n2. Menjaga transparansi pengelolaan keuangan dan program kerja pengurus.\n3. Memperkuat keamanan lingkungan dan kesiapsiagaan darurat 24 jam.\n4. Mendorong pemberdayaan ekonomi UMKM, pemuda Karang Taruna, PKK, Posyandu, dan kegiatan DKM.',
  'RW 08 Kelurahan Pondok Kopi, Kecamatan Duren Sawit, Jakarta Timur merupakan kawasan pemukiman warga yang terdiri dari beberapa Rukun Tetangga dengan semangat gotong royong dan kebersamaan antarwarga.',
  E'• Tamu wajib lapor ke Pos Security / Ketua RT setempat bila menginap lebih dari 1x24 jam.\n• Jam tenang lingkungan berlaku mulai pukul 22.00 WIB hingga 05.00 WIB.\n• Kebersihan saluran air dan pemilahan sampah rumah tangga menjadi tanggung jawab bersama.\n• Pekerjaan renovasi bangunan wajib menginformasikan kepada Ketua RT dan tetangga sekitar.',
  'Jl. Pondok Kopi Raya No. 8, Kel. Pondok Kopi, Kec. Duren Sawit, Jakarta Timur 13460',
  '6281200000008',
  'sekretariat@rw08pondokkopi.id',
  array['01','02','03','04','05','06','07','08','09','10','11','12']
)
on conflict (id) do nothing;

-- 2. Struktur Kepengurusan Lengkap (7 Lembaga)
insert into public.organization_members (category, name, position, rt_scope, period, phone, display_order) values
  -- Pengurus RW
  ('rw', 'H. Ahmad Suryadi', 'Ketua RW 08', 'RW 08', '2024 - 2029', '6281211110001', 1),
  ('rw', 'Budi Santoso', 'Wakil Ketua RW', 'RW 08', '2024 - 2029', '6281211110002', 2),
  ('rw', 'Rina Hartati', 'Sekretaris RW', 'RW 08', '2024 - 2029', '6281211110003', 3),
  ('rw', 'Hendra Wijaya', 'Bendahara RW', 'RW 08', '2024 - 2029', '6281211110004', 4),
  ('rw', 'Slamet Riyadi', 'Seksi Keamanan & Ketertiban', 'RW 08', '2024 - 2029', '6281211110005', 5),
  -- Para Ketua RT
  ('rt', 'Agus Salim', 'Ketua RT 01', 'RT 01', '2024 - 2029', '6281222220001', 1),
  ('rt', 'Dedi Kurniawan', 'Ketua RT 02', 'RT 02', '2024 - 2029', '6281222220002', 2),
  ('rt', 'Eko Prasetyo', 'Ketua RT 03', 'RT 03', '2024 - 2029', '6281222220003', 3),
  ('rt', 'Fajar Nugroho', 'Ketua RT 04', 'RT 04', '2024 - 2029', '6281222220004', 4),
  ('rt', 'Gunawan Wibisono', 'Ketua RT 05', 'RT 05', '2024 - 2029', '6281222220005', 5),
  ('rt', 'Hariyanto', 'Ketua RT 06', 'RT 06', '2024 - 2029', '6281222220006', 6),
  -- Karang Taruna
  ('karang_taruna', 'Dimas Pratama', 'Ketua Karang Taruna RW 08', 'RW 08', '2024 - 2027', '6281233330001', 1),
  ('karang_taruna', 'Nadia Putri', 'Sekretaris Karang Taruna', 'RW 08', '2024 - 2027', '6281233330002', 2),
  -- PKK
  ('pkk', 'Ibu Siti Aminah', 'Ketua TP PKK RW 08', 'RW 08', '2024 - 2029', '6281244440001', 1),
  ('pkk', 'Ibu Dewi Lestari', 'Ketua Pokja III (Pangan & Sandang)', 'RW 08', '2024 - 2029', '6281244440002', 2),
  -- Posyandu
  ('posyandu', 'Ibu Ratna Sari', 'Koordinator Kader Posyandu Melati', 'RW 08', '2024 - 2029', '6281255550001', 1),
  ('posyandu', 'Ibu Yanti Kusuma', 'Kader Posyandu Lansia', 'RW 08', '2024 - 2029', '6281255550002', 2),
  -- DKM
  ('dkm', 'Ust. H. Fauzi Rahman', 'Ketua DKM Masjid Al-Ikhlas RW 08', 'RW 08', '2024 - 2028', '6281266660001', 1),
  ('dkm', 'H. Yusuf Mansurudin', 'Bendahara DKM', 'RW 08', '2024 - 2028', '6281266660002', 2),
  -- Tim Security
  ('security', 'Bapak Sutrisno', 'Komandan Regu Security RW 08', 'Pos Utama RW 08', 'Aktif', '6281277770001', 1),
  ('security', 'Bapak Wahyudi', 'Anggota Security Shift Pagi/Malam', 'Pos Utama RW 08', 'Aktif', '6281277770002', 2);

-- 3. Kontak Darurat & Layanan Publik Terdekat (Pondok Kopi / Duren Sawit)
insert into public.emergency_contacts (name, category, phone, whatsapp, description, is_24h, display_order) values
  ('Posko Security RW 08 Pondok Kopi', 'Keamanan RW', '081277770001', '6281277770001', 'Penjagaan gerbang utama & patroli lingkungan RW 08 (sesuaikan nomor di Panel Admin)', true, 1),
  ('Jakarta Siaga (Darurat Terpadu)', 'Darurat Terpadu', '112', null, 'Layanan darurat terpadu Pemprov DKI Jakarta (kebakaran, ambulans kritis, kriminalitas, banjir) — Bebas Pulsa', true, 2),
  ('RS Islam Jakarta Pondok Kopi (IGD)', 'Rumah Sakit', '(021) 8610471', null, 'Jl. Raya Pondok Kopi, Duren Sawit, Jakarta Timur (Alternatif: 021-8630654 / 021-29809000)', true, 3),
  ('RSUD Duren Sawit', 'Rumah Sakit', '(021) 8628686', null, 'Jl. Duren Sawit Baru No. 2, Pondok Bambu, Kec. Duren Sawit, Jakarta Timur', true, 4),
  ('Ambulans Gawat Darurat (AGD) Dinkes DKI', 'Rumah Sakit', '118', null, 'Evakuasi & ambulans medis darurat DKI Jakarta (Alternatif: 119 / 021-65303118)', true, 5),
  ('Puskesmas Kel. Pondok Kopi I', 'Puskesmas', '(021) 86904054', null, 'Jl. Robusta Raya No. 1 / Jl. Bina Karya (Rawadas), Pondok Kopi, Duren Sawit', false, 6),
  ('Puskesmas Kel. Pondok Kopi II', 'Puskesmas', '(021) 86608162', null, 'Jl. Robusta Blok Q VIII, Pondok Kopi, Duren Sawit', false, 7),
  ('Polsek Duren Sawit (Yanmas)', 'Kepolisian', '(021) 8616138', null, 'Jl. Raya Kalimalang, Duren Sawit, Jakarta Timur (Kapolsek: 021-8616139)', true, 8),
  ('Polisi Darurat Nasional', 'Kepolisian', '110', null, 'Panggilan cepat darurat Kepolisian Republik Indonesia', true, 9),
  ('Sudin Gulkarmat Jaktim (Damkar Duren Sawit)', 'Pemadam Kebakaran', '(021) 85904904', null, 'Call Center Pemadam Kebakaran Jakarta Timur (membawahi Sektor Duren Sawit & Pos Pondok Kopi)', true, 10),
  ('Pemadam Kebakaran Nasional', 'Pemadam Kebakaran', '113', null, 'Nomor panggilan darurat cepat pemadam kebakaran', true, 11),
  ('Kantor Kelurahan Pondok Kopi', 'Pemerintah', '(021) 8614772', null, 'Jl. Arabika III Blok W.7, Pondok Kopi, Duren Sawit (Senin–Jumat 07.30–16.00 WIB)', false, 12),
  ('PLN Contact Center (Gangguan Listrik)', 'Utilitas', '123', null, 'Pelaporan mati lampu & gangguan jaringan listrik (dari HP bisa hubungi 021-123)', true, 13),
  ('PAM JAYA (Gangguan Air Bersih)', 'Utilitas', '1500223', '6281212222423', 'Call Center & WhatsApp layanan pengaduan air bersih wilayah DKI Jakarta', true, 14);

-- 4. Jenis Surat Pengantar
insert into public.letter_types (name, description, requirements, display_order) values
  (
    'Surat Pengantar KTP / KK / Akta',
    'Pengantar dari RT/RW untuk pengurusan dokumen kependudukan di Kelurahan/Dukcapil.',
    array['Foto KTP pemohon / orang tua', 'Foto Kartu Keluarga (KK)', 'Pengantar RT (jika ada)'],
    1
  ),
  (
    'Surat Keterangan Domisili',
    'Keterangan tempat tinggal resmi bagi warga menetap atau kontrak di wilayah RW 08.',
    array['Foto KTP pemohon', 'Foto Kartu Keluarga (KK)'],
    2
  ),
  (
    'Surat Pengantar SKCK / Nikah',
    'Pengantar untuk pembuatan SKCK di Polsek atau pengurusan administrasi pernikahan di KUA.',
    array['Foto KTP pemohon', 'Foto Kartu Keluarga (KK)'],
    3
  ),
  (
    'Surat Keterangan Tidak Mampu (SKTM)',
    'Pengantar keringanan biaya pendidikan, kesehatan, atau bantuan sosial.',
    array['Foto KTP pemohon', 'Foto Kartu Keluarga (KK)', 'Keterangan singkat keperluan'],
    4
  ),
  (
    'Surat Izin Keramaian / Kegiatan / Renovasi',
    'Pemberitahuan & izin lingkungan untuk hajatan, acara warga, atau renovasi rumah.',
    array['Foto KTP penanggung jawab', 'Denah/lokasi kegiatan atau rumah'],
    5
  ),
  (
    'Surat Keterangan Usaha (SKU)',
    'Keterangan domisili usaha mikro/kecil warga di lingkungan RW 08 Pondok Kopi.',
    array['Foto KTP pemilik usaha', 'Foto tempat/produk usaha'],
    6
  );

-- 5. Berita, Pengumuman & Agenda Awal
insert into public.posts (type, category, title, slug, content, event_date, event_location, is_pinned, is_published) values
  (
    'pengumuman',
    'Umum',
    'Peluncuran Portal Digital & Aplikasi PWA RW 08 Pondok Kopi',
    'peluncuran-portal-digital-rw-08-pondok-kopi',
    E'Assalamu''alaikum Wr. Wb. dan Salam Sejahtera untuk seluruh warga RW 08 Pondok Kopi.\n\nKini informasi pengurus, kontak darurat, pengajuan surat pengantar, laporan warga, transparansi kas RW, hingga direktori UMKM warga dapat diakses melalui satu aplikasi PWA di HP Android maupun iPhone.\n\nSilakan pasang aplikasi ini ke Layar Utama (Home Screen) ponsel Anda agar lebih cepat diakses kapan saja.',
    null,
    null,
    true,
    true
  ),
  (
    'agenda',
    'Kesehatan',
    'Jadwal Posyandu Balita & Lansia Melati RW 08',
    'jadwal-posyandu-balita-lansia-rw-08',
    E'Mengundang seluruh ibu balita dan warga lansia di lingkungan RW 08 Pondok Kopi untuk hadir pada kegiatan penimbangan, imunisasi, dan pemeriksaan kesehatan rutin.\n\nHarap membawa buku KIA / KMS masing-masing.',
    now() + interval '7 days',
    'Balai Warga RW 08 Pondok Kopi',
    false,
    true
  ),
  (
    'agenda',
    'Lingkungan',
    'Kerja Bakti Pembersihan Saluran Air & Fogging Bersama',
    'kerja-bakti-saluran-air-rw-08',
    E'Dalam rangka menjaga kebersihan lingkungan dan mencegah genangan serta DBD, pengurus RW mengajak seluruh warga tiap RT bergotong royong membersihkan selokan di blok masing-masing.',
    now() + interval '12 days',
    'Lingkungan RT 01 s.d. RT 12 RW 08',
    false,
    true
  ),
  (
    'berita',
    'Keamanan',
    'Peningkatan Patroli Malam & Pemasangan CCTV Titik Rawan',
    'peningkatan-patroli-malam-cctv-rw-08',
    E'Tim Security RW 08 bersama Seksi Keamanan telah melakukan pemeliharaan kamera CCTV di beberapa persimpangan jalan utama serta menertibkan sistem tamu wajib lapor demi kenyamanan bersama.',
    null,
    null,
    false,
    true
  );

-- 6. Contoh Transparansi Keuangan Awal
insert into public.finance_transactions (type, category, amount, transaction_date, description) values
  ('income', 'Saldo Awal / Kas', 15000000, date_trunc('month', current_date)::date, 'Saldo kas awal bulan RW 08 Pondok Kopi'),
  ('income', 'Iuran Warga / IPL', 8500000, (date_trunc('month', current_date) + interval '4 days')::date, 'Setoran iuran kebersihan & keamanan kolektif RT 01 - RT 06'),
  ('income', 'Iuran Warga / IPL', 7800000, (date_trunc('month', current_date) + interval '6 days')::date, 'Setoran iuran kebersihan & keamanan kolektif RT 07 - RT 12'),
  ('expense', 'Keamanan (Security)', 6400000, (date_trunc('month', current_date) + interval '7 days')::date, 'Honorarium & operasional tim security posko RW 08'),
  ('expense', 'Kebersihan & Lingkungan', 3200000, (date_trunc('month', current_date) + interval '8 days')::date, 'Retribusi pengangkutan sampah & perawatan taman RW'),
  ('expense', 'Operasional & Listrik', 950000, (date_trunc('month', current_date) + interval '9 days')::date, 'Token listrik PJU gang, balai warga & ATK sekretariat');

-- 7. Contoh Direktori UMKM Warga (Approved)
insert into public.umkm_listings (business_name, category, description, price_range, owner_name, whatsapp, rt_number, address, status) values
  (
    'Dapur Ibu Siti — Nasi Uduk & Katering Harian',
    'Kuliner',
    'Menerima pesanan nasi uduk pagi, nasi kotak pengajian/arisan, dan lauk rumahan higienis.',
    'Rp 15.000 - Rp 35.000',
    'Ibu Siti',
    '6281299990001',
    '03',
    'Blok C2 No. 14',
    'approved'
  ),
  (
    'Berkah Jaya Service AC & Elektronik',
    'Jasa & Servis',
    'Cuci AC, isi freon, perbaikan mesin cuci & kulkas khusus area Pondok Kopi dan sekitarnya.',
    'Mulai Rp 75.000',
    'Pak Joko',
    '6281299990002',
    '05',
    'Jl. Pondok Kopi Selatan No. 9',
    'approved'
  ),
  (
    'Klinik Jahit & Permak Rapih',
    'Fashion & Jasa',
    'Menerima permak celana/baju, jahit seragam sekolah, dan kebaya.',
    'Rp 15.000 - Rp 150.000',
    'Ibu Yuli',
    '6281299990003',
    '02',
    'Gang Melati RT 02',
    'approved'
  );

-- 8. Contoh Galeri Kegiatan RW 08
insert into public.gallery_posts (title, slug, category, description, image_urls, activity_date, is_published) values
  (
    'Kerja Bakti Pembersihan Saluran Air & Lingkungan RW 08',
    'kerja-bakti-saluran-air-rw-08-dokumentasi',
    'Kerja Bakti',
    'Dokumentasi kegiatan gotong royong warga RT 01 hingga RT 12 bersama pengurus RW 08 membersihkan selokan, memangkas ranting pohon, dan menjaga kebersihan lingkungan.',
    array['/images/gallery/kerja-bakti.png'],
    current_date - interval '10 days',
    true
  ),
  (
    'Kegiatan Posyandu Balita & Lansia Melati RW 08',
    'kegiatan-posyandu-melati-rw-08-dokumentasi',
    'Posyandu',
    'Pelayanan penimbangan balita, pemberian vitamin, serta cek tekanan darah rutin bagi warga lansia oleh kader Posyandu dan PKK RW 08.',
    array['/images/gallery/posyandu.png'],
    current_date - interval '5 days',
    true
  ),
  (
    'Turnamen Olahraga & Bakti Sosial Karang Taruna RW 08',
    'turnamen-olahraga-karang-taruna-rw-08',
    'Karang Taruna',
    'Rangkaian kegiatan pemuda Karang Taruna RW 08 Pondok Kopi dalam mempererat silaturahmi antar-RT melalui olahraga bersama.',
    array['/images/gallery/karang-taruna.png'],
    current_date - interval '2 days',
    true
  );
