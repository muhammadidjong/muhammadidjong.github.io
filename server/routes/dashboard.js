const express = require('express');
const { auth } = require('../middleware/auth');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Transaction = require('../models/Transaction');
const Inventory = require('../models/Inventory');
const User = require('../models/User');

const router = express.Router();

// @route   GET /api/dashboard/overview
// @desc    Get dashboard overview data
// @access  Private
router.get('/overview', auth, async (req, res) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    // Get basic counts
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
      }
    });
  } catch (error) {
    console.error('Dashboard overview error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/dashboard/recent-activities
// @desc    Get recent activities
// @access  Private
router.get('/recent-activities', auth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    // Get recent appointments
    const recentAppointments = await Appointment.find()
      .populate('patient', 'firstName lastName patientId')
      .populate('doctor', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(5);

    // Get recent patients
    const recentPatients = await Patient.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('firstName lastName patientId createdAt');

    // Get recent transactions
    const recentTransactions = await Transaction.find({ status: 'completed' })
      .populate('patient', 'firstName lastName patientId')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('type amount description date patient');

    res.json({
      recentAppointments,
      recentPatients,
      recentTransactions
    });
  } catch (error) {
    console.error('Recent activities error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/dashboard/charts/appointments
// @desc    Get appointment chart data
// @access  Private
router.get('/charts/appointments', auth, async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    let startDate, groupFormat;

    if (period === 'week') {
      startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
      groupFormat = '%Y-%m-%d';
    } else if (period === 'month') {
      startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
      groupFormat = '%Y-%m-%d';
    } else {
      startDate = new Date();
      startDate.setFullYear(startDate.getFullYear() - 1);
      groupFormat = '%Y-%m';
    }

    const appointmentData = await Appointment.aggregate([
      {
        $match: {
          appointmentDate: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: groupFormat,
              date: '$appointmentDate'
            }
          },
          count: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(appointmentData);
  } catch (error) {
    console.error('Appointment chart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/dashboard/charts/financial
// @desc    Get financial chart data
// @access  Private
router.get('/charts/financial', auth, async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    let startDate, groupFormat;

    if (period === 'week') {
      startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
      groupFormat = '%Y-%m-%d';
    } else if (period === 'month') {
      startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
      groupFormat = '%Y-%m-%d';
    } else {
      startDate = new Date();
      startDate.setFullYear(startDate.getFullYear() - 1);
      groupFormat = '%Y-%m';
    }

    const financialData = await Transaction.aggregate([
      {
        $match: {
          date: { $gte: startDate },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: {
            date: {
              $dateToString: {
                format: groupFormat,
                date: '$date'
              }
            },
            type: '$type'
          },
          amount: { $sum: '$amount' }
        }
      },
      {
        $group: {
          _id: '$_id.date',
          income: {
            $sum: {
              $cond: [{ $eq: ['$_id.type', 'income'] }, '$amount', 0]
            }
          },
          expense: {
            $sum: {
              $cond: [{ $eq: ['$_id.type', 'expense'] }, '$amount', 0]
            }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(financialData);
  } catch (error) {
    console.error('Financial chart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/dashboard/charts/patients
// @desc    Get patient chart data
// @access  Private
router.get('/charts/patients', auth, async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    let startDate, groupFormat;

    if (period === 'week') {
      startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
      groupFormat = '%Y-%m-%d';
    } else if (period === 'month') {
      startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
      groupFormat = '%Y-%m-%d';
    } else {
      startDate = new Date();
      startDate.setFullYear(startDate.getFullYear() - 1);
      groupFormat = '%Y-%m';
    }

    const patientData = await Patient.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          isActive: true
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: groupFormat,
              date: '$createdAt'
            }
          },
          count: { $sum: 1 },
          male: {
            $sum: { $cond: [{ $eq: ['$gender', 'male'] }, 1, 0] }
          },
          female: {
            $sum: { $cond: [{ $eq: ['$gender', 'female'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(patientData);
  } catch (error) {
    console.error('Patient chart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;