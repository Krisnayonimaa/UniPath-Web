# Graph Report - src  (2026-12-13)

## Corpus Check
- Corpus is ~43,195 words - fits in a single context window. You may not need a graph.

## Summary
- 465 nodes · 1150 edges · 24 communities (22 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Admin & Parent View
- Backend API Route Handlers
- Admin Validation & Data Helpers
- Dashboard & shadcn/ui Charts
- Deterministic Zone Engine
- Mongoose Schemas & Zod Validation
- Public Prodi Explorer & Sandbox
- Public Auth UI & Site Shell
- Auth Registration & Recovery
- AI Konsul & PII Filter
- Session Auth & DB Middleware
- Mandiri PTN Scheme View
- 71-Step Roadmap View
- Account Settings & Parent Share
- Student Profile & 7 Subtests
- OTP Verification UI
- Target Prodi Selector
- Prodi Comparison View
- Portfolio Editor View
- Wellbeing Check-in Form
- Root Layout & Global CSS
- Public Landing Page
- Account Ready Page
- F7 Privacy Consent Page

## God Nodes (most connected - your core abstractions)
1. `jsonOk()` - 33 edges
2. `connectDB()` - 31 edges
3. `jsonError()` - 29 edges
4. `ZoneBadge()` - 21 edges
5. `jsonZodError()` - 21 edges
6. `hitungStrategiZona()` - 18 edges
7. `requireStudent()` - 15 edges
8. `handleRouteError()` - 15 edges
9. `KrisnaAuthView()` - 13 edges
10. `CekZonaCepat()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `DaftarPage()` --calls--> `KrisnaAuthView()`  [EXTRACTED]
  app/(publik)/daftar/page.js → components/publik/KrisnaAuthView.jsx
- `LupaSandiPage()` --calls--> `KrisnaAuthView()`  [EXTRACTED]
  app/(publik)/lupa-sandi/page.js → components/publik/KrisnaAuthView.jsx
- `MasukPage()` --calls--> `KrisnaAuthView()`  [EXTRACTED]
  app/(publik)/masuk/page.js → components/publik/KrisnaAuthView.jsx
- `ProdiPublikPage()` --calls--> `ProdiExplorer()`  [EXTRACTED]
  app/(publik)/prodi/page.js → components/publik/ProdiExplorer.jsx
- `BandingkanPage()` --calls--> `BandingkanProdiView()`  [EXTRACTED]
  app/(siswa)/bandingkan/page.js → components/siswa/BandingkanProdiView.jsx

## Import Cycles
- None detected.

## Communities (24 total, 2 thin omitted)

### Community 0 - "Admin & Parent View"
Cohesion: 0.06
Nodes (52): AdminPage(), metadata, metadata, OrtuContent(), OrtuTokenPage(), PublikLayout(), HasilPage(), metadata (+44 more)

### Community 1 - "Backend API Route Handlers"
Cohesion: 0.12
Nodes (51): DELETE(), GET(), round2(), MODEL_BY_TIPE, POST(), PUT(), POST(), POST() (+43 more)

### Community 2 - "Admin Validation & Data Helpers"
Cohesion: 0.07
Nodes (22): adminPublicDataSchema, aturanPayload, mapelPayload, prodiPayload, roadmapPayload, checkinSchema, skorCheckin, konsulSchema (+14 more)

### Community 3 - "Dashboard & shadcn/ui Charts"
Cohesion: 0.16
Nodes (20): DashboardPage(), metadata, CHECKIN_CHART_CONFIG, CheckinTrendChart(), formatDelta(), getRangeCapsuleColor(), DashboardSiswa(), getBarColor() (+12 more)

### Community 4 - "Deterministic Zone Engine"
Cohesion: 0.22
Nodes (20): cekMapelTka(), evaluasiMandiri(), normalizeMapel(), susunCatatanPendamping(), DEFAULT_ATURAN_JALUR, SKEMA_MANDIRI_DEFAULT_BY_PTN, findMapelPendukung(), findProdiMatch() (+12 more)

### Community 5 - "Mongoose Schemas & Zod Validation"
Cohesion: 0.09
Nodes (14): aiUsageAggregateSchema, aturanJalurSchema, checkinSchema, mapelPendukungTkaSchema, pilihanProdiItemSchema, portfolioSchema, prodiSchema, riwayatSchema (+6 more)

### Community 6 - "Public Prodi Explorer & Sandbox"
Cohesion: 0.13
Nodes (16): metadata, ProdiPublikPage(), CekZonaCepat(), hapusProdi(), tambahProdi(), getItemKey(), formatAkreditasi(), formatUkt() (+8 more)

### Community 7 - "Public Auth UI & Site Shell"
Cohesion: 0.11
Nodes (4): btnOutline, btnPrimary, Button(), buttonVariants

### Community 8 - "Auth Registration & Recovery"
Cohesion: 0.15
Nodes (9): DaftarPage(), metadata, LupaSandiPage(), metadata, MasukPage(), metadata, DAFTAR_SEKOLAH_BALI, KrisnaAuthView() (+1 more)

### Community 9 - "AI Konsul & PII Filter"
Cohesion: 0.26
Nodes (11): buildAiContext(), SYSTEM_PROMPT, buildFallbackAnswer(), sanitizeDiagnosisWords(), jawabKonsulAi(), resolveAiConfig(), FORBIDDEN_KEYS, stripPii() (+3 more)

### Community 10 - "Session Auth & DB Middleware"
Cohesion: 0.24
Nodes (9): fromBase64Url(), getSessionSecret(), SESSION_COOKIE_NAME, SESSION_TTL_SECONDS, signData(), signSessionToken(), toBase64Url(), verifySessionToken() (+1 more)

### Community 11 - "Mandiri PTN Scheme View"
Cohesion: 0.25
Nodes (8): metadata, SkemaMandiriPage(), OpsiSkema(), PortalResmi(), PRODI_WAJIB_CBT_UNDIKSHA, SKEMA_UNDIKSHA, SKEMA_UNUD, SkemaMandiriView()

### Community 12 - "71-Step Roadmap View"
Cohesion: 0.24
Nodes (7): metadata, RoadmapPage(), bacaSelesai(), BERKAS_UMUM, JALUR_OPSI, PTN_OPSI, RoadmapView()

### Community 13 - "Account Settings & Parent Share"
Cohesion: 0.22
Nodes (3): metadata, PengaturanPage(), PengaturanAkun()

### Community 14 - "Student Profile & 7 Subtests"
Cohesion: 0.27
Nodes (7): metadata, ProfilPage(), EMPTY_SUBTES, JalurTag(), MAPEL_TKA_OPSI, ProfilWireframe(), SUBTES_FIELDS

### Community 15 - "OTP Verification UI"
Cohesion: 0.31
Nodes (4): metadata, VerifikasiPage(), AuthForm(), KodeOtp()

### Community 16 - "Target Prodi Selector"
Cohesion: 0.32
Nodes (5): metadata, PilihProdiPage(), PilihTargetProdi(), getKey(), togglePilihan()

### Community 17 - "Prodi Comparison View"
Cohesion: 0.43
Nodes (4): BandingkanPage(), metadata, BandingkanProdiView(), formatKeketatan()

### Community 18 - "Portfolio Editor View"
Cohesion: 0.43
Nodes (6): metadata, PortofolioPage(), PortofolioView(), hapusItem(), simpanPerubahan(), ubahUrutan()

### Community 19 - "Wellbeing Check-in Form"
Cohesion: 0.40
Nodes (3): CheckinPage(), metadata, CheckinAwal()

### Community 21 - "Public Landing Page"
Cohesion: 0.40
Nodes (3): FAQ, HERO_ZONA, LANGKAH

### Community 23 - "F7 Privacy Consent Page"
Cohesion: 0.67
Nodes (3): metadata, PersetujuanPage(), PersetujuanData()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `DEFAULT_ATURAN_JALUR` connect `Deterministic Zone Engine` to `Admin & Parent View`, `Backend API Route Handlers`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Admin & Parent View` be split into smaller, more focused modules?**
  _Cohesion score 0.05509518477043673 - nodes in this community are weakly interconnected._
- **Why does `PengaturanAkun()` connect `Account Settings & Parent Share` to `Admin & Parent View`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Backend API Route Handlers` be split into smaller, more focused modules?**
  _Cohesion score 0.1163963963963964 - nodes in this community are weakly interconnected._
- **Should `Admin Validation & Data Helpers` be split into smaller, more focused modules?**
  _Cohesion score 0.0735632183908046 - nodes in this community are weakly interconnected._
- **Should `Mongoose Schemas & Zod Validation` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._
- **Should `Public Prodi Explorer & Sandbox` be split into smaller, more focused modules?**
  _Cohesion score 0.12554112554112554 - nodes in this community are weakly interconnected._