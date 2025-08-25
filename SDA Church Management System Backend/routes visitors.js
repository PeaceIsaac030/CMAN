const express = require('express');
const Visitor = require('../models/Visitor');
const { requireAuth, requirePastorOrAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// GET /api/visitors - Get all visitors
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const visitors = await Visitor.findAll(parseInt(page), parseInt(limit));
    
    res.json({
      success: true,
      data: visitors
    });
  } catch (error) {
    console.error('Get visitors error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/visitors/search - Search visitors
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const visitors = await Visitor.searchByName(q);
    
    res.json({
      success: true,
      data: visitors
    });
  } catch (error) {
    console.error('Search visitors error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/visitors/stats - Get visitor statistics
router.get('/stats', requirePastorOrAdmin, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const stats = await Visitor.getStats(start_date, end_date);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get visitor stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/visitors/recent - Get recent visitors
router.get('/recent', async (req, res) => {
  try {
    const visitors = await Visitor.getRecent();
    
    res.json({
      success: true,
      data: visitors
    });
  } catch (error) {
    console.error('Get recent visitors error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/visitors/first-time - Get first-time visitors
router.get('/first-time', async (req, res) => {
  try {
    const visitors = await Visitor.getFirstTime();
    
    res.json({
      success: true,
      data: visitors
    });
  } catch (error) {
    console.error('Get first-time visitors error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/visitors/followup-needed - Get visitors needing follow-up
router.get('/followup-needed', requirePastorOrAdmin, async (req, res) => {
  try {
    const visitors = await Visitor.getNeedingFollowup();
    
    res.json({
      success: true,
      data: visitors
    });
  } catch (error) {
    console.error('Get visitors needing followup error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/visitors/range - Get visitors by date range
router.get('/range', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }
    
    const visitors = await Visitor.findByDateRange(start_date, end_date);
    
    res.json({
      success: true,
      data: visitors
    });
  } catch (error) {
    console.error('Get visitors by range error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/visitors/:id - Get visitor by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const visitor = await Visitor.findById(id);
    
    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }

    res.json({
      success: true,
      data: visitor
    });
  } catch (error) {
    console.error('Get visitor error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/visitors - Create new visitor
router.post('/', async (req, res) => {
  try {
    const visitorData = req.body;

    // Validation
    if (!visitorData.first_name || !visitorData.last_name) {
      return res.status(400).json({
        success: false,
        message: 'First name and last name are required'
      });
    }

    const visitor = await Visitor.create(visitorData);
    
    res.status(201).json({
      success: true,
      message: 'Visitor created successfully',
      data: visitor
    });
  } catch (error) {
    console.error('Create visitor error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/visitors/:id - Update visitor
router.put('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const visitorData = req.body;

    const visitor = await Visitor.update(id, visitorData);
    
    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }

    res.json({
      success: true,
      message: 'Visitor updated successfully',
      data: visitor
    });
  } catch (error) {
    console.error('Update visitor error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/visitors/:id/followup - Mark follow-up as completed
router.put('/:id/followup', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { follow_up_notes } = req.body;

    const visitor = await Visitor.markFollowupCompleted(id, follow_up_notes);
    
    if (!visitor) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }

    res.json({
      success: true,
      message: 'Follow-up marked as completed',
      data: visitor
    });
  } catch (error) {
    console.error('Mark followup completed error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// DELETE /api/visitors/:id - Delete visitor
router.delete('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Visitor.delete(id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }

    res.json({
      success: true,
      message: 'Visitor deleted successfully'
    });
  } catch (error) {
    console.error('Delete visitor error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;