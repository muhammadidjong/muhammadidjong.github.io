const express = require('express');
const { body, validationResult } = require('express-validator');
const Inventory = require('../models/Inventory');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/inventory
// @desc    Get all inventory items
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const category = req.query.category || '';
    const status = req.query.status || '';

    const query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { itemCode: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (category) query.category = category;
    if (status) query.status = status;

    const items = await Inventory.find(query)
      .sort({ name: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Inventory.countDocuments(query);

    res.json({
      items,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/inventory/:id
// @desc    Get inventory item by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.json(item);
  } catch (error) {
    console.error('Get inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/inventory
// @desc    Create new inventory item
// @access  Private
router.post('/', auth, authorize('admin', 'inventory_manager'), [
  body('name').notEmpty().withMessage('Item name is required'),
  body('category').isIn(['medication', 'medical_supplies', 'equipment', 'consumables', 'furniture', 'other']).withMessage('Valid category is required'),
  body('unit').isIn(['piece', 'box', 'bottle', 'vial', 'tablet', 'capsule', 'ml', 'mg', 'gram', 'liter', 'meter', 'set']).withMessage('Valid unit is required'),
  body('currentStock').isNumeric().withMessage('Current stock must be a number'),
  body('minimumStock').isNumeric().withMessage('Minimum stock must be a number'),
  body('maximumStock').isNumeric().withMessage('Maximum stock must be a number'),
  body('unitCost').isNumeric().withMessage('Unit cost must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const itemCode = `ITM${Date.now().toString().slice(-6)}`;
    
    const item = new Inventory({
      ...req.body,
      itemCode,
      updatedBy: req.user._id
    });

    await item.save();

    res.status(201).json({
      message: 'Inventory item created successfully',
      item
    });
  } catch (error) {
    console.error('Create inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/inventory/:id
// @desc    Update inventory item
// @access  Private
router.put('/:id', auth, authorize('admin', 'inventory_manager'), [
  body('name').optional().notEmpty().withMessage('Item name cannot be empty'),
  body('currentStock').optional().isNumeric().withMessage('Current stock must be a number'),
  body('minimumStock').optional().isNumeric().withMessage('Minimum stock must be a number'),
  body('maximumStock').optional().isNumeric().withMessage('Maximum stock must be a number'),
  body('unitCost').optional().isNumeric().withMessage('Unit cost must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedBy: req.user._id },
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.json({
      message: 'Inventory item updated successfully',
      item
    });
  } catch (error) {
    console.error('Update inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/inventory/:id
// @desc    Delete inventory item
// @access  Private
router.delete('/:id', auth, authorize('admin', 'inventory_manager'), async (req, res) => {
  try {
    const item = await Inventory.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    console.error('Delete inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/inventory/low-stock
// @desc    Get low stock items
// @access  Private
router.get('/low-stock', auth, async (req, res) => {
  try {
    const items = await Inventory.find({
      $expr: { $lte: ['$currentStock', '$minimumStock'] },
      status: 'active'
    }).sort({ currentStock: 1 });

    res.json(items);
  } catch (error) {
    console.error('Get low stock error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/inventory/stats/overview
// @desc    Get inventory statistics
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const totalItems = await Inventory.countDocuments();
    const lowStockItems = await Inventory.countDocuments({
      $expr: { $lte: ['$currentStock', '$minimumStock'] },
      status: 'active'
    });
    const outOfStockItems = await Inventory.countDocuments({
      currentStock: 0,
      status: 'active'
    });

    const categoryStats = await Inventory.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, totalValue: { $sum: { $multiply: ['$currentStock', '$unitCost'] } } } }
    ]);

    const totalValue = await Inventory.aggregate([
      { $group: { _id: null, total: { $sum: { $multiply: ['$currentStock', '$unitCost'] } } } }
    ]);

    res.json({
      totalItems,
      lowStockItems,
      outOfStockItems,
      categoryStats,
      totalValue: totalValue[0]?.total || 0
    });
  } catch (error) {
    console.error('Get inventory stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;