const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Transaction = require('../models/Transaction');
const Inventory = require('../models/Inventory');
const User = require('../models/User');

const router = express.Router();

// @route   GET /api/reports/patients
// @desc    Generate patient reports
// @access  Private
router.get('/patients', auth, authorize('admin', 'hr', 'doctor'), async (req, res) => {
  try {
    const { startDate, endDate, department, gender } = req.query;
    
    const query = { isActive: true };
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }
    
    if (gender) query.gender = gender;

    const patients = await Patient.find(query).sort({ createdAt: -1 });
    
    // Generate statistics
    const stats = {
      total: patients.length,
      male: patients.filter(p => p.gender === 'male').length,
      female: patients.filter(p => p.gender === 'female').length,
      ageGroups: {
        '0-17': patients.filter(p => p.age < 18).length,
        '18-30': patients.filter(p => p.age >= 18 && p.age <= 30).length,
        '31-50': patients.filter(p => p.age >= 31 && p.age <= 50).length,
        '51-70': patients.filter(p => p.age >= 51 && p.age <= 70).length,
        '70+': patients.filter(p => p.age > 70).length
      }
    };

    res.json({
      patients,
      stats,
      generatedAt: new Date(),
      filters: { startDate, endDate, gender }
    });
  } catch (error) {
    console.error('Patient report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reports/appointments
// @desc    Generate appointment reports
// @access  Private
router.get('/appointments', auth, authorize('admin', 'doctor', 'receptionist'), async (req, res) => {
  try {
    const { startDate, endDate, department, doctor, status } = req.query;
    
    const query = {};
    
    if (startDate || endDate) {
      query.appointmentDate = {};
      if (startDate) query.appointmentDate.$gte = new Date(startDate);
      if (endDate) query.appointmentDate.$lte = new Date(endDate);
    }
    
    if (department) query.department = department;
    if (doctor) query.doctor = doctor;
    if (status) query.status = status;

    const appointments = await Appointment.find(query)
      .populate('patient', 'firstName lastName patientId')
      .populate('doctor', 'firstName lastName department')
      .sort({ appointmentDate: -1 });

    // Generate statistics
    const stats = {
      total: appointments.length,
      byStatus: {},
      byDepartment: {},
      byType: {},
      completed: appointments.filter(a => a.status === 'completed').length,
      cancelled: appointments.filter(a => a.status === 'cancelled').length,
      noShow: appointments.filter(a => a.status === 'no_show').length
    };

    // Count by status
    appointments.forEach(apt => {
      stats.byStatus[apt.status] = (stats.byStatus[apt.status] || 0) + 1;
      stats.byDepartment[apt.department] = (stats.byDepartment[apt.department] || 0) + 1;
      stats.byType[apt.type] = (stats.byType[apt.type] || 0) + 1;
    });

    res.json({
      appointments,
      stats,
      generatedAt: new Date(),
      filters: { startDate, endDate, department, doctor, status }
    });
  } catch (error) {
    console.error('Appointment report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reports/financial
// @desc    Generate financial reports
// @access  Private
router.get('/financial', auth, authorize('admin', 'accountant'), async (req, res) => {
  try {
    const { startDate, endDate, type, category } = req.query;
    
    const query = { status: 'completed' };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    
    if (type) query.type = type;
    if (category) query.category = category;

    const transactions = await Transaction.find(query)
      .populate('patient', 'firstName lastName patientId')
      .populate('appointment', 'appointmentId')
      .sort({ date: -1 });

    // Calculate totals
    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const profit = income - expense;

    // Group by category
    const incomeByCategory = {};
    const expenseByCategory = {};
    
    transactions.forEach(t => {
      if (t.type === 'income') {
        incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + t.amount;
      } else if (t.type === 'expense') {
        expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
      }
    });

    res.json({
      transactions,
      summary: {
        totalIncome: income,
        totalExpense: expense,
        profit,
        transactionCount: transactions.length
      },
      incomeByCategory,
      expenseByCategory,
      generatedAt: new Date(),
      filters: { startDate, endDate, type, category }
    });
  } catch (error) {
    console.error('Financial report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reports/inventory
// @desc    Generate inventory reports
// @access  Private
router.get('/inventory', auth, authorize('admin', 'inventory_manager'), async (req, res) => {
  try {
    const { category, status, lowStock } = req.query;
    
    const query = {};
    
    if (category) query.category = category;
    if (status) query.status = status;
    if (lowStock === 'true') {
      query.$expr = { $lte: ['$currentStock', '$minimumStock'] };
    }

    const items = await Inventory.find(query).sort({ name: 1 });

    // Calculate statistics
    const stats = {
      totalItems: items.length,
      totalValue: items.reduce((sum, item) => sum + (item.currentStock * item.unitCost), 0),
      lowStockItems: items.filter(item => item.currentStock <= item.minimumStock).length,
      outOfStockItems: items.filter(item => item.currentStock === 0).length,
      byCategory: {},
      byStatus: {}
    };

    items.forEach(item => {
      stats.byCategory[item.category] = (stats.byCategory[item.category] || 0) + 1;
      stats.byStatus[item.status] = (stats.byStatus[item.status] || 0) + 1;
    });

    res.json({
      items,
      stats,
      generatedAt: new Date(),
      filters: { category, status, lowStock }
    });
  } catch (error) {
    console.error('Inventory report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reports/employees
// @desc    Generate employee reports
// @access  Private
router.get('/employees', auth, authorize('admin', 'hr'), async (req, res) => {
  try {
    const { department, role, isActive } = req.query;
    
    const query = {};
    
    if (department) query.department = department;
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const employees = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });

    // Calculate statistics
    const stats = {
      total: employees.length,
      active: employees.filter(e => e.isActive).length,
      inactive: employees.filter(e => !e.isActive).length,
      byRole: {},
      byDepartment: {},
      averageSalary: employees.reduce((sum, e) => sum + e.salary, 0) / employees.length || 0
    };

    employees.forEach(emp => {
      stats.byRole[emp.role] = (stats.byRole[emp.role] || 0) + 1;
      stats.byDepartment[emp.department] = (stats.byDepartment[emp.department] || 0) + 1;
    });

    res.json({
      employees,
      stats,
      generatedAt: new Date(),
      filters: { department, role, isActive }
    });
  } catch (error) {
    console.error('Employee report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reports/dashboard
// @desc    Generate dashboard summary report
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    // Get counts
    const [
      totalPatients,
      totalEmployees,
      totalAppointments,
      todayAppointments,
      monthlyAppointments,
      lowStockItems,
      pendingTransactions
    ] = await Promise.all([
      Patient.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: true }),
      Appointment.countDocuments(),
      Appointment.countDocuments({
        appointmentDate: {
          $gte: new Date(today.setHours(0, 0, 0, 0)),
          $lte: new Date(today.setHours(23, 59, 59, 999))
        }
      }),
      Appointment.countDocuments({ appointmentDate: { $gte: startOfMonth } }),
      Inventory.countDocuments({
        $expr: { $lte: ['$currentStock', '$minimumStock'] },
        status: 'active'
      }),
      Transaction.countDocuments({ status: 'pending' })
    ]);

    // Get financial data
    const [monthlyIncome, monthlyExpense, yearlyIncome, yearlyExpense] = await Promise.all([
      Transaction.aggregate([
        { $match: { type: 'income', date: { $gte: startOfMonth }, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Transaction.aggregate([
        { $match: { type: 'expense', date: { $gte: startOfMonth }, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Transaction.aggregate([
        { $match: { type: 'income', date: { $gte: startOfYear }, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Transaction.aggregate([
        { $match: { type: 'expense', date: { $gte: startOfYear }, status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    res.json({
      overview: {
        totalPatients,
        totalEmployees,
        totalAppointments,
        todayAppointments,
        monthlyAppointments,
        lowStockItems,
        pendingTransactions
      },
      financial: {
        monthlyIncome: monthlyIncome[0]?.total || 0,
        monthlyExpense: monthlyExpense[0]?.total || 0,
        yearlyIncome: yearlyIncome[0]?.total || 0,
        yearlyExpense: yearlyExpense[0]?.total || 0,
        monthlyProfit: (monthlyIncome[0]?.total || 0) - (monthlyExpense[0]?.total || 0),
        yearlyProfit: (yearlyIncome[0]?.total || 0) - (yearlyExpense[0]?.total || 0)
      },
      generatedAt: new Date()
    });
  } catch (error) {
    console.error('Dashboard report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;