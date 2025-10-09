const express = require('express');
const { body, validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Generate transaction ID
const generateTransactionId = async () => {
  const count = await Transaction.countDocuments();
  return `TXN${String(count + 1).padStart(8, '0')}`;
};

// @route   GET /api/finance/transactions
// @desc    Get all transactions
// @access  Private
router.get('/transactions', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const type = req.query.type || '';
    const category = req.query.category || '';
    const status = req.query.status || '';
    const startDate = req.query.startDate || '';
    const endDate = req.query.endDate || '';

    const query = {};
    
    if (type) query.type = type;
    if (category) query.category = category;
    if (status) query.status = status;
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query)
      .populate('patient', 'firstName lastName patientId')
      .populate('appointment', 'appointmentId')
      .populate('createdBy', 'firstName lastName')
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Transaction.countDocuments(query);

    res.json({
      transactions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/finance/transactions
// @desc    Create new transaction
// @access  Private
router.post('/transactions', auth, authorize('admin', 'accountant', 'receptionist'), [
  body('type').isIn(['income', 'expense', 'transfer']).withMessage('Valid transaction type is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('description').notEmpty().withMessage('Description is required'),
  body('paymentMethod').isIn(['cash', 'bank_transfer', 'credit_card', 'debit_card', 'check', 'insurance', 'other']).withMessage('Valid payment method is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('department').notEmpty().withMessage('Department is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const transactionId = await generateTransactionId();
    
    const transaction = new Transaction({
      ...req.body,
      transactionId,
      createdBy: req.user._id
    });

    await transaction.save();

    res.status(201).json({
      message: 'Transaction created successfully',
      transaction
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/finance/transactions/:id
// @desc    Get transaction by ID
// @access  Private
router.get('/transactions/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('patient', 'firstName lastName patientId')
      .populate('appointment', 'appointmentId')
      .populate('createdBy', 'firstName lastName')
      .populate('approvedBy', 'firstName lastName');
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json(transaction);
  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/finance/transactions/:id
// @desc    Update transaction
// @access  Private
router.put('/transactions/:id', auth, authorize('admin', 'accountant'), [
  body('amount').optional().isNumeric().withMessage('Amount must be a number'),
  body('description').optional().notEmpty().withMessage('Description cannot be empty'),
  body('status').optional().isIn(['pending', 'completed', 'cancelled', 'refunded']).withMessage('Valid status is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({
      message: 'Transaction updated successfully',
      transaction
    });
  } catch (error) {
    console.error('Update transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/finance/transactions/:id/approve
// @desc    Approve transaction
// @access  Private
router.put('/transactions/:id/approve', auth, authorize('admin', 'accountant'), async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { 
        status: 'completed',
        approvedBy: req.user._id,
        approvedAt: new Date()
      },
      { new: true }
    );

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({
      message: 'Transaction approved successfully',
      transaction
    });
  } catch (error) {
    console.error('Approve transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/finance/dashboard
// @desc    Get financial dashboard data
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    // Monthly income and expense
    const monthlyIncome = await Transaction.aggregate([
      { $match: { type: 'income', date: { $gte: startOfMonth }, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const monthlyExpense = await Transaction.aggregate([
      { $match: { type: 'expense', date: { $gte: startOfMonth }, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Yearly income and expense
    const yearlyIncome = await Transaction.aggregate([
      { $match: { type: 'income', date: { $gte: startOfYear }, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const yearlyExpense = await Transaction.aggregate([
      { $match: { type: 'expense', date: { $gte: startOfYear }, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    // Pending transactions
    const pendingTransactions = await Transaction.countDocuments({ status: 'pending' });

    // Category-wise income
    const incomeByCategory = await Transaction.aggregate([
      { $match: { type: 'income', status: 'completed' } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } }
    ]);

    // Category-wise expense
    const expenseByCategory = await Transaction.aggregate([
      { $match: { type: 'expense', status: 'completed' } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } }
    ]);

    res.json({
      monthlyIncome: monthlyIncome[0]?.total || 0,
      monthlyExpense: monthlyExpense[0]?.total || 0,
      yearlyIncome: yearlyIncome[0]?.total || 0,
      yearlyExpense: yearlyExpense[0]?.total || 0,
      pendingTransactions,
      incomeByCategory,
      expenseByCategory,
      monthlyProfit: (monthlyIncome[0]?.total || 0) - (monthlyExpense[0]?.total || 0),
      yearlyProfit: (yearlyIncome[0]?.total || 0) - (yearlyExpense[0]?.total || 0)
    });
  } catch (error) {
    console.error('Get financial dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;