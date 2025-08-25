const express = require('express');
const Announcement = require('../models/Announcement');
const { requireAuth, requirePastorOrAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// GET /api/announcements - Get all announcements
router.get('/', async (req, res) => {
  try {
    const announcements = await Announcement.findAll();
    
    res.json({
      success: true,
      data: announcements
    });
  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/announcements/active - Get active announcements
router.get('/active', async (req, res) => {
  try {
    const announcements = await Announcement.getActive();
    
    res.json({
      success: true,
      data: announcements
    });
  } catch (error) {
    console.error('Get active announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/announcements/urgent - Get urgent announcements
router.get('/urgent', async (req, res) => {
  try {
    const announcements = await Announcement.getUrgent();
    
    res.json({
      success: true,
      data: announcements
    });
  } catch (error) {
    console.error('Get urgent announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/announcements/search - Search announcements
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const announcements = await Announcement.search(q);
    
    res.json({
      success: true,
      data: announcements
    });
  } catch (error) {
    console.error('Search announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/announcements/priority/:priority - Get announcements by priority
router.get('/priority/:priority', async (req, res) => {
  try {
    const { priority } = req.params;
    const announcements = await Announcement.findByPriority(priority);
    
    res.json({
      success: true,
      data: announcements
    });
  } catch (error) {
    console.error('Get announcements by priority error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/announcements/range - Get announcements by date range
router.get('/range', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }
    
    const announcements = await Announcement.findByDateRange(start_date, end_date);
    
    res.json({
      success: true,
      data: announcements
    });
  } catch (error) {
    console.error('Get announcements by range error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/announcements/:id - Get announcement by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const announcement = await Announcement.findById(id);
    
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.json({
      success: true,
      data: announcement
    });
  } catch (error) {
    console.error('Get announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/announcements - Create new announcement
router.post('/', requirePastorOrAdmin, async (req, res) => {
  try {
    const announcementData = req.body;

    // Validation
    if (!announcementData.title || !announcementData.content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required'
      });
    }

    const announcement = await Announcement.create(announcementData);
    
    res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      data: announcement
    });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/announcements/:id - Update announcement
router.put('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const announcementData = req.body;

    const announcement = await Announcement.update(id, announcementData);
    
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.json({
      success: true,
      message: 'Announcement updated successfully',
      data: announcement
    });
  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/announcements/:id/toggle - Toggle announcement status
router.put('/:id/toggle', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const announcement = await Announcement.toggleStatus(id);
    
    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.json({
      success: true,
      message: `Announcement ${announcement.is_active ? 'activated' : 'deactivated'} successfully`,
      data: announcement
    });
  } catch (error) {
    console.error('Toggle announcement status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/announcements/archive-old - Archive old announcements
router.post('/archive-old', requirePastorOrAdmin, async (req, res) => {
  try {
    const { days = 30 } = req.body;

    const archivedCount = await Announcement.archiveOld(days);
    
    res.json({
      success: true,
      message: `${archivedCount} announcements archived successfully`
    });
  } catch (error) {
    console.error('Archive old announcements error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// DELETE /api/announcements/:id - Delete announcement
router.delete('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Announcement.delete(id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.json({
      success: true,
      message: 'Announcement deleted successfully'
    });
  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;