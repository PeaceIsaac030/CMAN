const express = require('express');
const Department = require('../models/Department');
const { requireAuth, requirePastorOrAdmin } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// GET /api/departments - Get all departments
router.get('/', async (req, res) => {
  try {
    const departments = await Department.findAll();
    
    res.json({
      success: true,
      data: departments
    });
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/departments/:id - Get department by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const department = await Department.findById(id);
    
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      data: department
    });
  } catch (error) {
    console.error('Get department error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// GET /api/departments/member/:memberId - Get departments by member
router.get('/member/:memberId', async (req, res) => {
  try {
    const { memberId } = req.params;
    const departments = await Department.findByMember(memberId);
    
    res.json({
      success: true,
      data: departments
    });
  } catch (error) {
    console.error('Get departments by member error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/departments - Create new department
router.post('/', requirePastorOrAdmin, async (req, res) => {
  try {
    const departmentData = req.body;

    // Validation
    if (!departmentData.name) {
      return res.status(400).json({
        success: false,
        message: 'Department name is required'
      });
    }

    const department = await Department.create(departmentData);
    
    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: department
    });
  } catch (error) {
    console.error('Create department error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/departments/:id - Update department
router.put('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const departmentData = req.body;

    const department = await Department.update(id, departmentData);
    
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      message: 'Department updated successfully',
      data: department
    });
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// DELETE /api/departments/:id - Delete department
router.delete('/:id', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Department.delete(id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    res.json({
      success: true,
      message: 'Department deleted successfully'
    });
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// POST /api/departments/:id/members - Add member to department
router.post('/:id/members', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { member_id, position } = req.body;

    if (!member_id) {
      return res.status(400).json({
        success: false,
        message: 'Member ID is required'
      });
    }

    const department = await Department.addMember(id, member_id, position);
    
    res.json({
      success: true,
      message: 'Member added to department successfully',
      data: department
    });
  } catch (error) {
    console.error('Add member to department error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// DELETE /api/departments/:id/members/:memberId - Remove member from department
router.delete('/:id/members/:memberId', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id, memberId } = req.params;

    const department = await Department.removeMember(id, memberId);
    
    res.json({
      success: true,
      message: 'Member removed from department successfully',
      data: department
    });
  } catch (error) {
    console.error('Remove member from department error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// PUT /api/departments/:id/members/:memberId - Update member position
router.put('/:id/members/:memberId', requirePastorOrAdmin, async (req, res) => {
  try {
    const { id, memberId } = req.params;
    const { position } = req.body;

    if (!position) {
      return res.status(400).json({
        success: false,
        message: 'Position is required'
      });
    }

    const department = await Department.updateMemberPosition(id, memberId, position);
    
    res.json({
      success: true,
      message: 'Member position updated successfully',
      data: department
    });
  } catch (error) {
    console.error('Update member position error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

module.exports = router;