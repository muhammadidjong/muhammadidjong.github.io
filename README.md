# RSUDP NTB ERP System

Sistem ERP (Enterprise Resource Planning) untuk Rumah Sakit Umum Daerah Provinsi Nusa Tenggara Barat (RSUDP NTB).

## 🏥 Tentang Aplikasi

Aplikasi ERP RSUDP NTB adalah sistem manajemen rumah sakit yang komprehensif yang mencakup:

- **Manajemen Pasien**: Pendaftaran, data medis, riwayat kunjungan
- **Manajemen Janji Temu**: Penjadwalan, konfirmasi, follow-up
- **Manajemen Karyawan**: Data pegawai, departemen, posisi
- **Manajemen Inventori**: Stok obat, alat medis, peralatan
- **Manajemen Keuangan**: Transaksi, laporan pendapatan/pengeluaran
- **Laporan**: Dashboard, statistik, export data

## 🚀 Teknologi yang Digunakan

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Web framework
- **MongoDB** - Database NoSQL
- **Mongoose** - ODM untuk MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **React Router** - Client-side routing
- **React Query** - Data fetching & caching
- **React Hook Form** - Form management
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

## 📋 Prasyarat

- Node.js (v16 atau lebih baru)
- MongoDB (v4.4 atau lebih baru)
- npm atau yarn

## 🛠️ Instalasi

### 1. Clone Repository
```bash
git clone <repository-url>
cd rsudp-ntb-erp
```

### 2. Install Dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 3. Setup Environment Variables
```bash
# Copy environment template
cp .env.example .env

# Edit .env file sesuai kebutuhan
nano .env
```

### 4. Setup Database
```bash
# Pastikan MongoDB berjalan
# Kemudian jalankan script inisialisasi database
node database/init.js
```

### 5. Start Application
```bash
# Development mode (menjalankan backend dan frontend bersamaan)
npm run dev

# Atau jalankan secara terpisah:
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

## 🔐 Login Default

Setelah inisialisasi database, gunakan kredensial berikut:

### Administrator
- **Username**: `admin`
- **Password**: `admin123`
- **Role**: Administrator penuh

### Dokter
- **Username**: `dr.surya`
- **Password**: `doctor123`
- **Role**: Dokter

## 📁 Struktur Project

```
rsudp-ntb-erp/
├── client/                 # Frontend React
│   ├── public/
│   ├── src/
│   │   ├── components/     # Komponen UI
│   │   ├── pages/         # Halaman aplikasi
│   │   ├── services/      # API services
│   │   ├── hooks/         # Custom hooks
│   │   └── utils/         # Utility functions
│   └── package.json
├── server/                 # Backend Express
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   └── index.js
├── database/              # Database scripts
│   └── init.js
├── uploads/               # File uploads
└── package.json
```

## 🔧 Konfigurasi

### Environment Variables

```env
# Database
MONGODB_URI=mongodb://localhost:27017/rsudp_ntb_erp
DB_NAME=rsudp_ntb_erp

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Email (opsional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# Hospital Info
HOSPITAL_NAME=RSUDP NTB
HOSPITAL_ADDRESS=Jl. Selaparang No. 1, Mataram, Nusa Tenggara Barat
HOSPITAL_PHONE=(0370) 123456
HOSPITAL_EMAIL=info@rsudpntb.go.id
```

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/register` - Register user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Patients
- `GET /api/patients` - Get all patients
- `GET /api/patients/:id` - Get patient by ID
- `POST /api/patients` - Create patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient

### Appointments
- `GET /api/appointments` - Get all appointments
- `GET /api/appointments/:id` - Get appointment by ID
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Inventory
- `GET /api/inventory` - Get all inventory items
- `GET /api/inventory/:id` - Get item by ID
- `POST /api/inventory` - Create item
- `PUT /api/inventory/:id` - Update item
- `DELETE /api/inventory/:id` - Delete item

### Finance
- `GET /api/finance/transactions` - Get all transactions
- `POST /api/finance/transactions` - Create transaction
- `GET /api/finance/dashboard` - Get financial dashboard

### Reports
- `GET /api/reports/patients` - Patient reports
- `GET /api/reports/appointments` - Appointment reports
- `GET /api/reports/financial` - Financial reports
- `GET /api/reports/inventory` - Inventory reports

## 🎨 Fitur UI/UX

- **Responsive Design** - Optimal di desktop, tablet, dan mobile
- **Dark/Light Mode** - Tema yang dapat disesuaikan
- **Real-time Updates** - Data terupdate secara real-time
- **Intuitive Navigation** - Navigasi yang mudah dipahami
- **Accessibility** - Mendukung screen reader dan keyboard navigation
- **Loading States** - Indikator loading yang jelas
- **Error Handling** - Penanganan error yang user-friendly

## 🔒 Keamanan

- **JWT Authentication** - Token-based authentication
- **Password Hashing** - Password di-hash dengan bcrypt
- **Input Validation** - Validasi input di backend dan frontend
- **CORS Protection** - Konfigurasi CORS yang aman
- **Rate Limiting** - Pembatasan request per IP
- **Helmet.js** - Security headers

## 📈 Monitoring & Logging

- **Health Check** - Endpoint `/api/health` untuk monitoring
- **Error Logging** - Log error ke console
- **Request Logging** - Log semua request API
- **Performance Monitoring** - Monitoring performa aplikasi

## 🚀 Deployment

### Production Build
```bash
# Build frontend
cd client
npm run build

# Start production server
cd ..
npm start
```

### Docker (Opsional)
```dockerfile
# Dockerfile untuk production
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🤝 Kontribusi

1. Fork repository
2. Buat feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## 📝 Lisensi

Distributed under the MIT License. See `LICENSE` for more information.

## 📞 Kontak

- **RSUDP NTB**: [Website](https://rsudpntb.go.id)
- **Email**: info@rsudpntb.go.id
- **Phone**: (0370) 123456

## 🙏 Acknowledgments

- Tim pengembang RSUDP NTB
- Komunitas open source
- Semua kontributor yang telah membantu

---

**RSUDP NTB ERP System v1.0.0** - Dibuat dengan ❤️ untuk RSUDP NTB