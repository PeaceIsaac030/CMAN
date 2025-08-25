const express = require('express');
const Attendance = require('../models/Attendance');
const { requireAuth, requirePastorOrAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// GET /api/attendance - Get all attendance records
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const attendance = await Attendance.findAll(parseInt(page), parseInt(limit));
    
    res.json({
      success: true,
      data: attendance
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/attendance/stats - Get attendance statistics
router.get('/stats', requirePastorOrAdmin, async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const stats = await Attendance.getStats(start_date, end_date);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get attendance stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/attendance/date/:date - Get attendance by date
router.get('/date/:date', async (req, res) => {
  try {
    const { date } = req.params;
    const { service_type } = req.query;
    
    const attendance = service_type 
      ? await Attendance.findByServiceType(service_type, date)
      : await Attendance.getPresentMembers(date);
    
    res.json({
      success: true,
      data: attendance
    });
  } catch (error) {
    console.error('Get attendance by date error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/attendance/member/:memberId - Get attendance by member
router.get('/member/:memberId', async (req, res) => {
  try {
    const { memberId } = req.params;
    const { limit = 20 } = req.query;
    
    const attendance = await Attendance.findByMember(memberId, parseInt(limit));
    
    res.json({
      success: true,
      data: attendance
    });
  } catch (error) {
    console.error('Get attendance by member error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/attendance/service/:serviceType - Get attendance by service type
router.get('/service/:serviceType', async (req, res) => {
  try {
    const { serviceType } = req.params;
    const { date } = req.query;
    
    const attendance = await Attendance.findByServiceType(serviceType, date);
    
    res.json({
      success: true,
      data: attendance
    });
  } catch (error) {
    console.error('Get attendance by service error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/attendance/range - Get attendance by date range
router.get('/range', async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }
    
    const attendance = await Attendance.findByDateRange(start_date, end_date);
    
    res.json({
      success: true,
      data: attendance
    });
  } catch (error) {
    console.error('Get attendance by range error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/attendance/:id - Get attendance by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const attendance = await Attendance.findById(id);
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }

    res.json({
      success: true,
      data: attendance
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/attendance - Create attendance record
router.post('/', requirePastorOrAdmin, async (req, res) => {
  try {
    const attendanceData = req.body;

    // Validation
    if (!attendanceData.member_id || !attendanceData.date || !attendanceData.service_type) {
      return res.status(400).json({
        success: false,
        message: 'Member ID, date, and service type are required'
      });
    }

    const attendance = await Attendance.create(attendanceData);
    
    res.status(201).json({
      success: true,
      message: 'Attendance record created successfully',
      data: attendance
    });
  } catch (error) {
    console.error('Create attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/attendance/bulk - Create multiple attendance records
router.post('/bulk', requirePastorOrAdmin, async (req, res) => {
  try {
    const { attendance_records } = req.body;

    if (!attendance_records || !Array.isArray(attendance_records)) {
      return res.status(400).json({
        success: false,
        message: 'Attendance records array is required'
      });
    }

    await Attendance.markBulkAttendance(attendance_records);
    
    res.status(201).json({
      success: true,
      message: 'Bulk attendance records created successfully'
    });
  } catch (error) {
    console.error('Create bulk attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/attendance/:id - Update attendance record
router.put('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const attendanceData = req.body;

    const attendance = await Attendance.update(id, attendanceData);
    
    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }

    res.json({
      success: true,
      message: 'Attendance record updated successfully',
      data: attendance
    });
  } catch (error) {
    console.error('Update attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// DELETE /api/attendance/:id - Delete attendance record
router.delete('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Attendance.delete(id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found'
      });
    }

    res.json({
      success: true,
      message: 'Attendance record deleted successfully'
    });
  } catch (error) {
    console.error('Delete attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;