const express = require('express');
const Event = require('../models/Event');
const { requireAuth, requirePastorOrAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// GET /api/events - Get all events
router.get('/', async (req, res) => {
  try {
    const events = await Event.findAll();
    
    res.json({
      success: true,
      data: events
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/events/upcoming - Get upcoming events
router.get('/upcoming', async (req, res) => {
  try {
    const events = await Event.getUpcoming();
    
    res.json({
      success: true,
      data: events
    });
  } catch (error) {
    console.error('Get upcoming events error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/events/past - Get past events
router.get('/past', async (req, res) => {
  try {
    const events = await Event.getPast();
    
    res.json({
      success: true,
      data: events
    });
  } catch (error) {
    console.error('Get past events error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/events/member/:memberId - Get events by member participation
router.get('/member/:memberId', async (req, res) => {
  try {
    const { memberId } = req.params;
    const events = await Event.findByMember(memberId);
    
    res.json({
      success: true,
      data: events
    });
  } catch (error) {
    console.error('Get events by member error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/events/range - Get events by date range
router.get('/range', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }
    
    const events = await Event.findByDateRange(start_date, end_date);
    
    res.json({
      success: true,
      data: events
    });
  } catch (error) {
    console.error('Get events by range error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/events/:id - Get event by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/events - Create new event
router.post('/', requirePastorOrAdmin, async (req, res) => {
  try {
    const eventData = req.body;

    // Validation
    if (!eventData.title || !eventData.event_date) {
      return res.status(400).json({
        success: false,
        message: 'Title and event date are required'
      });
    }

    const event = await Event.create(eventData);
    
    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/events/:id - Update event
router.put('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const eventData = req.body;

    const event = await Event.update(id, eventData);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      message: 'Event updated successfully',
      data: event
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// DELETE /api/events/:id - Delete event
router.delete('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Event.delete(id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/events/:id/participants - Add participant to event
router.post('/:id/participants', async (req, res) => {
  try {
    const { id } = req.params;
    const { member_id, attendance_status } = req.body;

    if (!member_id) {
      return res.status(400).json({
        success: false,
        message: 'Member ID is required'
      });
    }

    const event = await Event.addParticipant(id, member_id, attendance_status);
    
    res.json({
      success: true,
      message: 'Participant added to event successfully',
      data: event
    });
  } catch (error) {
    console.error('Add participant to event error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// DELETE /api/events/:id/participants/:memberId - Remove participant from event
router.delete('/:id/