const express = require('express');
const Financial = require('../models/Financial');
const { requireAuth, requirePastorOrAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// GET /api/financial - Get all financial records
router.get('/', requirePastorOrAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const records = await Financial.findAll(parseInt(page), parseInt(limit));
    
    res.json({
      success: true,
      data: records
    });
  } catch (error) {
    console.error('Get financial records error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/financial/summary - Get financial summary
router.get('/summary', requirePastorOrAdmin, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const summary = await Financial.getSummary(start_date, end_date);
    
    res.json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Get financial summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/financial/tithes - Get tithe records
router.get('/tithes', requirePastorOrAdmin, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const tithes = await Financial.getTithes(start_date, end_date);
    
    res.json({
      success: true,
      data: tithes
    });
  } catch (error) {
    console.error('Get tithes error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/financial/offerings - Get offering records
router.get('/offerings', requirePastorOrAdmin, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const offerings = await Financial.getOfferings(start_date, end_date);
    
    res.json({
      success: true,
      data: offerings
    });
  } catch (error) {
    console.error('Get offerings error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/financial/type/:transactionType - Get records by transaction type
router.get('/type/:transactionType', requirePastorOrAdmin, async (req, res) => {
  try {
    const { transactionType } = req.params;
    const records = await Financial.findByTransactionType(transactionType);
    
    res.json({
      success: true,
      data: records
    });
  } catch (error) {
    console.error('Get records by transaction type error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/financial/member/:memberId - Get records by member
router.get('/member/:memberId', async (req, res) => {
  try {
    const { memberId } = req.params;
    
    // Users can only view their own financial records unless they're pastor/admin
    if (req.user.role !== 'admin' && req.user.role !== 'pastor') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    const records = await Financial.findByMember(memberId);
    
    res.json({
      success: true,
      data: records
    });
  } catch (error) {
    console.error('Get records by member error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/financial/range - Get records by date range
router.get('/range', requirePastorOrAdmin, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }
    
    const records = await Financial.findByDateRange(start_date, end_date);
    
    res.json({
      success: true,
      data: records
    });
  } catch (error) {
    console.error('Get records by range error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/financial/:id - Get financial record by ID
router.get('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const record = await Financial.findById(id);
    
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Financial record not found'
      });
    }

    res.json({
      success: true,
      data: record
    });
  } catch (error) {
    console.error('Get financial record error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/financial - Create financial record
router.post('/', requirePastorOrAdmin, async (req, res) => {
  try {
    const recordData = req.body;

    // Validation
    if (!recordData.amount || !recordData.transaction_type || !recordData.category) {
      return res.status(400).json({
        success: false,
        message: 'Amount, transaction type, and category are required'
      });
    }

    const record = await Financial.create(recordData);
    
    res.status(201).json({
      success: true,
      message: 'Financial record created successfully',
      data: record
    });
  } catch (error) {
    console.error('Create financial record error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/financial/:id - Update financial record
router.put('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const recordData = req.body;

    const record = await Financial.update(id, recordData);
    
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Financial record not found'
      });
    }

    res.json({
      success: true,
      message: 'Financial record updated successfully',
      data: record
    });
  } catch (error) {
    console.error('Update financial record error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// DELETE /api/financial/:id - Delete financial record
router.delete('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Financial.delete(id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Financial record not found'
      });
    }

    res.json({
      success: true,
      message: 'Financial record deleted successfully'
    });
  } catch (error) {
    console.error('Delete financial record error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;