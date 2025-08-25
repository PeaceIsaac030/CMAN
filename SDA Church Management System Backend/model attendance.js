const db = require('../database/connection');

class Attendance {
  // Get all attendance records
  static async findAll(page = 1, limit = 50) {
    const offset = (page - 1) * limit;
    
    return await db('attendance')
      .join('members', 'attendance.member_id', 'members.id')
      .select(
        'attendance.*',
        'members.first_name',
        'members.last_name'
      )
      .orderBy('attendance.date', 'desc')
      .limit(limit)
      .offset(offset);
  }

  // Find attendance by ID
  static async findById(id) {
    return await db('attendance')
      .join('members', 'attendance.member_id', 'members.id')
      .where('attendance.id', id)
      .select(
        'attendance.*',
        'members.first_name',
        'members.last_name'
      )
      .first();
  }

  // Create attendance record
  static async create(attendanceData) {
    const [attendanceId] = await db('attendance').insert({
      ...attendanceData,
      created_at: new Date()
    });
    
    return this.findById(attendanceId);
  }

  // Update attendance record
  static async update(id, attendanceData) {
    await db('attendance').where({ id }).update({
      ...attendanceData,
      updated_at: new Date()
    });
    
    return this.findById(id);
  }

  // Delete attendance record
  static async delete(id) {
    return await db('attendance').where({ id }).del();
  }

  // Get attendance by date range
  static async findByDateRange(startDate, endDate) {
    return await db('attendance')
      .join('members', 'attendance.member_id', 'members.id')
      .whereBetween('attendance.date', [startDate, endDate])
      .select(
        'attendance.*',
        'members.first_name',
        'members.last_name'
      )
      .orderBy('attendance.date', 'desc');
  }

  // Get attendance by member
  static async findByMember(memberId, limit = 20) {
    return await db('attendance')
      .where({ member_id: memberId })
      .orderBy('date', 'desc')
      .limit(limit);
  }

  // Get attendance by service type
  static async findByServiceType(serviceType, date = null) {
    let query = db('attendance')
      .join('members', 'attendance.member_id', 'members.id')
      .where('attendance.service_type', serviceType)
      .select(
        'attendance.*',
        'members.first_name',
        'members.last_name'
      );
    
    if (date) {
      query = query.where('attendance.date', date);
    }
    
    return await query.orderBy('attendance.date', 'desc');
  }

  // Get attendance statistics
  static async getStats(startDate = null, endDate = null) {
    let query = db('attendance');
    
    if (startDate && endDate) {
      query = query.whereBetween('date', [startDate, endDate]);
    }
    
    const totalAttendance = await query.clone().count('* as count').first();
    
    const byServiceType = await query.clone()
      .select('service_type')
      .count('* as count')
      .groupBy('service_type');
    
    const averageByDate = await query.clone()
      .select('date')
      .count('* as count')
      .groupBy('date')
      .orderBy('date');
    
    return {
      total: totalAttendance.count,
      byServiceType,
      averageByDate
    };
  }

  // Mark attendance for multiple members
  static async markBulkAttendance(attendanceRecords) {
    const records = attendanceRecords.map(record => ({
      ...record,
      created_at: new Date()
    }));
    
    return await db('attendance').insert(records);
  }

  // Get members present on specific date
  static async getPresentMembers(date, serviceType = null) {
    let query = db('attendance')
      .join('members', 'attendance.member_id', 'members.id')
      .where('attendance.date', date)
      .where('attendance.present', true)
      .select(
        'members.id',
        'members.first_name',
        'members.last_name',
        'attendance.service_type',
        'attendance.notes'
      );
    
    if (serviceType) {
      query = query.where('attendance.service_type', serviceType);
    }
    
    return await query.orderBy('members.last_name');
  }
}

module.exports = Attendance;