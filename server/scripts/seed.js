const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Patient = require('../models/Patient');
const Inventory = require('../models/Inventory');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rsudp_ntb_erp');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Patient.deleteMany({});
    await Inventory.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const adminUser = new User({
      employeeId: 'EMP001',
      username: 'admin',
      email: 'admin@rsudpntb.go.id',
      password: 'admin123',
      firstName: 'System',
      lastName: 'Administrator',
      role: 'admin',
      department: 'IT',
      position: 'System Administrator',
      phone: '081234567890',
      address: 'Jl. Selaparang No. 1, Mataram, NTB',
      dateOfBirth: new Date('1980-01-01'),
      hireDate: new Date('2020-01-01'),
      salary: 15000000,
      permissions: [
        { module: 'patients', actions: ['create', 'read', 'update', 'delete'] },
        { module: 'appointments', actions: ['create', 'read', 'update', 'delete'] },
        { module: 'employees', actions: ['create', 'read', 'update', 'delete'] },
        { module: 'inventory', actions: ['create', 'read', 'update', 'delete'] },
        { module: 'finance', actions: ['create', 'read', 'update', 'delete'] },
        { module: 'reports', actions: ['read'] }
      ]
    });

    // Create doctor user
    const doctorUser = new User({
      employeeId: 'EMP002',
      username: 'doctor1',
      email: 'doctor1@rsudpntb.go.id',
      password: 'doctor123',
      firstName: 'Dr. Ahmad',
      lastName: 'Rizki',
      role: 'doctor',
      department: 'Internal Medicine',
      position: 'General Practitioner',
      phone: '081234567891',
      address: 'Jl. Selaparang No. 1, Mataram, NTB',
      dateOfBirth: new Date('1985-05-15'),
      hireDate: new Date('2021-03-01'),
      salary: 12000000,
      permissions: [
        { module: 'patients', actions: ['read', 'update'] },
        { module: 'appointments', actions: ['create', 'read', 'update'] }
      ]
    });

    // Create nurse user
    const nurseUser = new User({
      employeeId: 'EMP003',
      username: 'nurse1',
      email: 'nurse1@rsudpntb.go.id',
      password: 'nurse123',
      firstName: 'Siti',
      lastName: 'Nurhaliza',
      role: 'nurse',
      department: 'Internal Medicine',
      position: 'Senior Nurse',
      phone: '081234567892',
      address: 'Jl. Selaparang No. 1, Mataram, NTB',
      dateOfBirth: new Date('1990-08-20'),
      hireDate: new Date('2021-06-01'),
      salary: 8000000,
      permissions: [
        { module: 'patients', actions: ['read', 'update'] },
        { module: 'appointments', actions: ['read', 'update'] }
      ]
    });

    await adminUser.save();
    await doctorUser.save();
    await nurseUser.save();
    console.log('Created users');

    // Create sample patients
    const patients = [
      {
        patientId: 'P000001',
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: new Date('1990-01-15'),
        gender: 'male',
        phone: '081234567893',
        email: 'john.doe@email.com',
        address: {
          street: 'Jl. Gatot Subroto No. 10',
          city: 'Mataram',
          province: 'Nusa Tenggara Barat',
          postalCode: '83115'
        },
        emergencyContact: {
          name: 'Jane Doe',
          relationship: 'Wife',
          phone: '081234567894'
        },
        bloodType: 'O+',
        medicalHistory: [
          {
            condition: 'Hypertension',
            diagnosisDate: new Date('2022-01-01'),
            status: 'active',
            notes: 'Controlled with medication'
          }
        ],
        allergies: [
          {
            allergen: 'Penicillin',
            severity: 'moderate',
            notes: 'Causes skin rash'
          }
        ]
      },
      {
        patientId: 'P000002',
        firstName: 'Maria',
        lastName: 'Santoso',
        dateOfBirth: new Date('1985-06-20'),
        gender: 'female',
        phone: '081234567895',
        email: 'maria.santoso@email.com',
        address: {
          street: 'Jl. Pejanggik No. 25',
          city: 'Mataram',
          province: 'Nusa Tenggara Barat',
          postalCode: '83116'
        },
        emergencyContact: {
          name: 'Budi Santoso',
          relationship: 'Husband',
          phone: '081234567896'
        },
        bloodType: 'A+',
        medicalHistory: [],
        allergies: []
      }
    ];

    for (const patientData of patients) {
      const patient = new Patient(patientData);
      await patient.save();
    }
    console.log('Created patients');

    // Create sample inventory items
    const inventoryItems = [
      {
        itemCode: 'ITM000001',
        name: 'Paracetamol 500mg',
        description: 'Pain reliever and fever reducer',
        category: 'medication',
        subcategory: 'analgesic',
        unit: 'tablet',
        currentStock: 1000,
        minimumStock: 100,
        maximumStock: 2000,
        unitCost: 500,
        sellingPrice: 1000,
        supplier: {
          name: 'PT. Kimia Farma',
          contact: '081234567897',
          address: 'Jakarta',
          email: 'supplier@kimiafarma.co.id'
        },
        location: {
          building: 'A',
          floor: '1',
          room: 'Pharmacy',
          shelf: 'A1'
        },
        isControlled: false,
        requiresPrescription: false
      },
      {
        itemCode: 'ITM000002',
        name: 'Surgical Gloves',
        description: 'Disposable surgical gloves',
        category: 'medical_supplies',
        subcategory: 'surgical',
        unit: 'box',
        currentStock: 50,
        minimumStock: 20,
        maximumStock: 100,
        unitCost: 25000,
        sellingPrice: 50000,
        supplier: {
          name: 'PT. Medika Sukses',
          contact: '081234567898',
          address: 'Surabaya',
          email: 'supplier@medika.co.id'
        },
        location: {
          building: 'B',
          floor: '1',
          room: 'Storage',
          shelf: 'B2'
        },
        isControlled: false,
        requiresPrescription: false
      },
      {
        itemCode: 'ITM000003',
        name: 'Blood Pressure Monitor',
        description: 'Digital blood pressure monitor',
        category: 'equipment',
        subcategory: 'diagnostic',
        unit: 'piece',
        currentStock: 5,
        minimumStock: 2,
        maximumStock: 10,
        unitCost: 500000,
        sellingPrice: 750000,
        supplier: {
          name: 'PT. Alat Kesehatan',
          contact: '081234567899',
          address: 'Bandung',
          email: 'supplier@alkes.co.id'
        },
        location: {
          building: 'A',
          floor: '2',
          room: 'Equipment Room',
          shelf: 'A3'
        },
        isControlled: true,
        requiresPrescription: false
      }
    ];

    for (const itemData of inventoryItems) {
      const item = new Inventory({
        ...itemData,
        updatedBy: adminUser._id
      });
      await item.save();
    }
    console.log('Created inventory items');

    console.log('Database seeded successfully!');
    console.log('\nTest accounts:');
    console.log('Admin: admin / admin123');
    console.log('Doctor: doctor1 / doctor123');
    console.log('Nurse: nurse1 / nurse123');

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
};

seedDatabase();