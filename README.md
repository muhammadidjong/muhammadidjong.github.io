# RSUDP NTB ERP System

A comprehensive Enterprise Resource Planning (ERP) system designed specifically for RSUDP NTB (Rumah Sakit Umum Daerah Provinsi Nusa Tenggara Barat).

## Features

### Core Modules
- **Patient Management**: Complete patient records, medical history, and demographics
- **Appointment Scheduling**: Doctor appointments, scheduling, and management
- **Employee Management**: Staff records, roles, and permissions
- **Inventory Management**: Medical supplies, equipment, and medication tracking
- **Financial Management**: Revenue, expenses, and financial reporting
- **Reports & Analytics**: Comprehensive reporting and dashboard analytics

### Key Features
- Modern, responsive web interface
- Role-based access control
- Real-time dashboard with charts and statistics
- Comprehensive search and filtering
- Data export capabilities
- Mobile-friendly design
- Secure authentication and authorization

## Technology Stack

### Backend
- Node.js with Express.js
- MongoDB with Mongoose ODM
- JWT for authentication
- Express validation
- Helmet for security
- Rate limiting

### Frontend
- React 18 with TypeScript
- Material-UI (MUI) for components
- React Router for navigation
- Axios for API calls
- Recharts for data visualization

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Backend Setup

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Update the `.env` file with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/rsudp_ntb_erp
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
```

4. Start the server:
```bash
npm run server
```

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

### Database Seeding

To populate the database with sample data:

```bash
node server/scripts/seed.js
```

This will create:
- Admin user (admin/admin123)
- Doctor user (doctor1/doctor123)
- Nurse user (nurse1/nurse123)
- Sample patients
- Sample inventory items

## Usage

### Default Login Credentials
- **Admin**: username: `admin`, password: `admin123`
- **Doctor**: username: `doctor1`, password: `doctor123`
- **Nurse**: username: `nurse1`, password: `nurse123`

### Accessing the Application
1. Open your browser and navigate to `http://localhost:3000`
2. Login with the provided credentials
3. Explore the different modules through the sidebar navigation

## API Documentation

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Patients
- `GET /api/patients` - Get all patients
- `POST /api/patients` - Create new patient
- `GET /api/patients/:id` - Get patient by ID
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Deactivate patient

### Appointments
- `GET /api/appointments` - Get all appointments
- `POST /api/appointments` - Create new appointment
- `GET /api/appointments/:id` - Get appointment by ID
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Cancel appointment

### Inventory
- `GET /api/inventory` - Get all inventory items
- `POST /api/inventory` - Create new inventory item
- `GET /api/inventory/:id` - Get inventory item by ID
- `PUT /api/inventory/:id` - Update inventory item
- `DELETE /api/inventory/:id` - Delete inventory item

### Finance
- `GET /api/finance/transactions` - Get all transactions
- `POST /api/finance/transactions` - Create new transaction
- `GET /api/finance/dashboard` - Get financial dashboard data

### Reports
- `GET /api/reports/patients` - Generate patient reports
- `GET /api/reports/appointments` - Generate appointment reports
- `GET /api/reports/financial` - Generate financial reports
- `GET /api/reports/inventory` - Generate inventory reports

## Development

### Running in Development Mode
```bash
# Install all dependencies
npm run install-all

# Start both backend and frontend
npm run dev
```

### Project Structure
```
rsudp-ntb-erp/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   └── utils/         # Utility functions
│   └── package.json
├── server/                 # Node.js backend
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   ├── scripts/           # Database scripts
│   └── index.js
├── uploads/               # File uploads
└── package.json
```

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting to prevent abuse
- Input validation and sanitization
- CORS configuration
- Helmet for security headers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions, please contact the development team at info@rsudpntb.go.id

## Hospital Information

**RSUDP NTB**
Jl. Selaparang No. 1, Mataram, Nusa Tenggara Barat
Phone: (0370) 123456
Email: info@rsudpntb.go.id

---

© 2024 RSUDP NTB. All rights reserved.