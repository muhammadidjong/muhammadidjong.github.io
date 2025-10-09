# 🚀 Panduan Deployment RSUDP NTB ERP

Panduan lengkap untuk deployment aplikasi ERP RSUDP NTB ke lingkungan production.

## 📋 Prasyarat

### Server Requirements
- **OS**: Ubuntu 20.04+ / CentOS 7+ / RHEL 7+
- **RAM**: Minimum 4GB, Recommended 8GB+
- **Storage**: Minimum 20GB, Recommended 50GB+
- **CPU**: Minimum 2 cores, Recommended 4 cores+

### Software Requirements
- **Node.js**: v16.0.0 atau lebih baru
- **MongoDB**: v4.4 atau lebih baru
- **Nginx**: v1.18 atau lebih baru (untuk reverse proxy)
- **PM2**: Untuk process management (opsional)

## 🛠️ Instalasi Manual

### 1. Setup Server

```bash
# Update sistem
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Install Nginx
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 2. Deploy Aplikasi

```bash
# Clone repository
git clone <repository-url>
cd rsudp-ntb-erp

# Install dependencies
npm install
cd client && npm install && cd ..

# Setup environment
cp .env.example .env
nano .env  # Edit sesuai kebutuhan

# Build frontend
cd client
npm run build
cd ..

# Initialize database
node database/init.js

# Create uploads directory
mkdir -p uploads
chmod 755 uploads
```

### 3. Setup Nginx

Buat file konfigurasi Nginx:

```bash
sudo nano /etc/nginx/sites-available/rsudp-ntb-erp
```

Isi dengan konfigurasi berikut:

```nginx
server {
    listen 80;
    server_name your-domain.com;  # Ganti dengan domain Anda

    # Frontend static files
    location / {
        root /path/to/rsudp-ntb-erp/client/build;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # API backend
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # File uploads
    location /uploads {
        alias /path/to/rsudp-ntb-erp/uploads;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

Aktifkan konfigurasi:

```bash
sudo ln -s /etc/nginx/sites-available/rsudp-ntb-erp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 4. Setup SSL (Opsional)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Generate SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Tambahkan: 0 12 * * * /usr/bin/certbot renew --quiet
```

## 🚀 Deployment Otomatis

### Menggunakan Script Deploy

```bash
# Jalankan script deployment
./scripts/deploy.sh
```

### Menggunakan PM2 (Process Manager)

```bash
# Install PM2
npm install -g pm2

# Create PM2 ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'rsudp-ntb-erp',
    script: 'server/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
EOF

# Start application
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 🔧 Konfigurasi Production

### Environment Variables

```env
# Production settings
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/rsudp_ntb_erp_prod

# JWT (Gunakan secret yang kuat!)
JWT_SECRET=your_very_strong_secret_key_here
JWT_EXPIRE=7d

# Hospital Information
HOSPITAL_NAME=RSUDP NTB
HOSPITAL_ADDRESS=Jl. Selaparang No. 1, Mataram, Nusa Tenggara Barat
HOSPITAL_PHONE=(0370) 123456
HOSPITAL_EMAIL=info@rsudpntb.go.id

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# Email (Sesuaikan dengan SMTP server Anda)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

### MongoDB Security

```bash
# Enable authentication
sudo nano /etc/mongod.conf

# Tambahkan:
security:
  authorization: enabled

# Restart MongoDB
sudo systemctl restart mongod

# Create admin user
mongo
use admin
db.createUser({
  user: "admin",
  pwd: "your_strong_password",
  roles: [ { role: "userAdminAnyDatabase", db: "admin" } ]
})
```

## 📊 Monitoring & Maintenance

### Health Check

```bash
# Check application status
curl http://localhost:5000/api/health

# Check database connection
mongo --eval "db.adminCommand('ismaster')"
```

### Log Management

```bash
# View application logs
pm2 logs rsudp-ntb-erp

# View Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Backup Database

```bash
# Create backup script
cat > backup.sh << EOF
#!/bin/bash
DATE=\$(date +%Y%m%d_%H%M%S)
mongodump --db rsudp_ntb_erp --out /backup/mongodb/\$DATE
tar -czf /backup/mongodb/\$DATE.tar.gz /backup/mongodb/\$DATE
rm -rf /backup/mongodb/\$DATE
EOF

chmod +x backup.sh

# Schedule daily backup
crontab -e
# Tambahkan: 0 2 * * * /path/to/backup.sh
```

## 🔒 Security Checklist

- [ ] Ganti password default admin dan user
- [ ] Setup SSL/HTTPS
- [ ] Enable MongoDB authentication
- [ ] Setup firewall (ufw/iptables)
- [ ] Regular security updates
- [ ] Setup monitoring dan alerting
- [ ] Backup database secara berkala
- [ ] Setup log rotation
- [ ] Disable unnecessary services

## 🚨 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   sudo lsof -i :5000
   sudo kill -9 <PID>
   ```

2. **MongoDB connection failed**
   ```bash
   sudo systemctl status mongod
   sudo systemctl restart mongod
   ```

3. **Nginx 502 Bad Gateway**
   ```bash
   sudo nginx -t
   sudo systemctl reload nginx
   ```

4. **Permission denied on uploads**
   ```bash
   sudo chown -R www-data:www-data uploads/
   sudo chmod -R 755 uploads/
   ```

### Performance Optimization

1. **Enable Gzip compression**
   ```nginx
   gzip on;
   gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
   ```

2. **Setup caching**
   ```nginx
   location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
       expires 1y;
       add_header Cache-Control "public, immutable";
   }
   ```

3. **Database indexing**
   ```javascript
   // Add indexes for better performance
   db.patients.createIndex({ "patientId": 1 })
   db.appointments.createIndex({ "appointmentDate": 1, "status": 1 })
   db.inventory.createIndex({ "itemCode": 1 })
   ```

## 📞 Support

Jika mengalami masalah dengan deployment, silakan hubungi:

- **Email**: it@rsudpntb.go.id
- **Phone**: (0370) 123456
- **Documentation**: [Internal Wiki](https://wiki.rsudpntb.go.id)

---

**RSUDP NTB ERP System v1.0.0** - Deployment Guide