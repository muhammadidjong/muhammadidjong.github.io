const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const User = require('../server/models/User');
const Patient = require('../server/models/Patient');
const Appointment = require('../server/models/Appointment');
const Inventory = require('../server/models/Inventory');
const Transaction = require('../server/models/Transaction');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rsudp_ntb_erp';

async function initializeDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Create admin user if not exists
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const adminUser = new User({
        employeeId: 'EMP001',
        username: 'admin',
        email: 'admin@rsudpntb.go.id',
        password: 'admin123', // Will be hashed by pre-save middleware
        firstName: 'Administrator',
        lastName: 'System',
        role: 'admin',
        department: 'IT',
        position: 'System Administrator',
        phone: '081234567890',
        address: 'Jl. Selaparang No. 1, Mataram, Nusa Tenggara Barat',
        dateOfBirth: new Date('1990-01-01'),
        hireDate: new Date(),
        salary: 10000000,
        isActive: true,
        permissions: [
          { module: 'patients', actions: ['create', 'read', 'update', 'delete'] },
          { module: 'appointments', actions: ['create', 'read', 'update', 'delete'] },
          { module: 'employees', actions: ['create', 'read', 'update', 'delete'] },
          { module: 'inventory', actions: ['create', 'read', 'update', 'delete'] },
          { module: 'finance', actions: ['create', 'read', 'update', 'delete'] },
          { module: 'reports', actions: ['read'] },
        ]
      });

      await adminUser.save();
      console.log('✅ Admin user created');
      console.log('   Username: admin');
      console.log('   Password: admin123');
    }

    // Create sample doctor user
    const doctorExists = await User.findOne({ role: 'doctor' });
    if (!doctorExists) {
      const doctorUser = new User({
        employeeId: 'EMP002',
        username: 'dr.surya',
        email: 'dr.surya@rsudpntb.go.id',
        password: 'doctor123',
        firstName: 'Dr. Surya',
        lastName: 'Wijaya',
        role: 'doctor',
        department: 'Poli Umum',
        position: 'Dokter Umum',
        phone: '081234567891',
        address: 'Jl. Selaparang No. 1, Mataram, Nusa Tenggara Barat',
        dateOfBirth: new Date('1985-05-15'),
        hireDate: new Date('2020-01-01'),
        salary: 15000000,
        isActive: true,
        permissions: [
          { module: 'patients', actions: ['create', 'read', 'update'] },
          { module: 'appointments', actions: ['create', 'read', 'update'] },
          { module: 'reports', actions: ['read'] },
        ]
      });

      await doctorUser.save();
      console.log('✅ Doctor user created');
      console.log('   Username: dr.surya');
      console.log('   Password: doctor123');
    }

    // Create sample inventory items
    const inventoryCount = await Inventory.countDocuments();
    if (inventoryCount === 0) {
      const sampleItems = [
        {
          itemCode: 'ITM000001',
          name: 'Paracetamol 500mg',
          description: 'Obat penurun demam dan pereda nyeri',
          category: 'medication',
          subcategory: 'analgesic',
          unit: 'tablet',
          currentStock: 1000,
          minimumStock: 100,
          maximumStock: 2000,
          unitCost: 500,
          sellingPrice: 1000,
          supplier: {
            name: 'PT. Farmasi Sehat',
            contact: '081234567892',
            address: 'Jl. Industri No. 10, Jakarta',
            email: 'info@farmasisehat.com'
          },
          location: {
            building: 'Gedung A',
            floor: '1',
            room: 'Gudang Obat',
            shelf: 'A1'
          },
          status: 'active',
          isControlled: false,
          requiresPrescription: true,
          updatedBy: adminExists ? adminExists._id : (await User.findOne({ role: 'admin' }))._id
        },
        {
          itemCode: 'ITM000002',
          name: 'Masker Medis',
          description: 'Masker bedah sekali pakai',
          category: 'medical_supplies',
          subcategory: 'ppe',
          unit: 'piece',
          currentStock: 5000,
          minimumStock: 500,
          maximumStock: 10000,
          unitCost: 2000,
          sellingPrice: 5000,
          supplier: {
            name: 'CV. Alat Medis',
            contact: '081234567893',
            address: 'Jl. Medis No. 5, Surabaya',
            email: 'sales@alatmedis.com'
          },
          location: {
            building: 'Gedung B',
            floor: '1',
            room: 'Gudang Alat',
            shelf: 'B1'
          },
          status: 'active',
          isControlled: false,
          requiresPrescription: false,
          updatedBy: adminExists ? adminExists._id : (await User.findOne({ role: 'admin' }))._id
        },
        {
          itemCode: 'ITM000003',
          name: 'Suntikan 5ml',
          description: 'Suntikan steril sekali pakai 5ml',
          category: 'medical_supplies',
          subcategory: 'injection',
          unit: 'piece',
          currentStock: 200,
          minimumStock: 50,
          maximumStock: 1000,
          unitCost: 1500,
          sellingPrice: 3000,
          supplier: {
            name: 'PT. Medis Indonesia',
            contact: '081234567894',
            address: 'Jl. Kesehatan No. 20, Bandung',
            email: 'info@medisindonesia.com'
          },
          location: {
            building: 'Gedung A',
            floor: '2',
            room: 'Gudang Alat Kecil',
            shelf: 'A2'
          },
          status: 'active',
          isControlled: false,
          requiresPrescription: false,
          updatedBy: adminExists ? adminExists._id : (await User.findOne({ role: 'admin' }))._id
        }
      ];

      await Inventory.insertMany(sampleItems);
      console.log('✅ Sample inventory items created');
    }

    console.log('✅ Database initialization completed');
    console.log('\n📋 Default Login Credentials:');
    console.log('   Admin: admin / admin123');
    console.log('   Doctor: dr.surya / doctor123');
    console.log('\n🚀 You can now start the application!');

  } catch (error) {
    console.error('❌ Database initialization failed:', error);
  } finally {
    await mongoose.disconnect();
  }
}

// Run initialization
initializeDatabase();