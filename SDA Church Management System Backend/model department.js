const db = require('../database/connection');

class Department {
  // Get all departments with member count
  static async findAll() {
    return await db('church_departments')
      .leftJoin('department_members', 'church_departments.id', 'department_members.department_id')
      .select(
        'church_departments.*',
        db.raw('COUNT(department_members.member_id) as member_count')
      )
      .groupBy('church_departments.id')
      .orderBy('church_departments.name');
  }

  // Find department by ID with members
  static async findById(id) {
    const department = await db('church_departments').where({ id }).first();
    
    if (department) {
      const members = await db('department_members')
        .join('members', 'department_members.member_id', 'members.id')
        .where('department_members.department_id', id)
        .select(
          'members.id',
          'members.first_name',
          'members.last_name',
          'department_members.position',
          'department_members.joined_date'
        );
      
      department.members = members;
    }
    
    return department;
  }

  // Create new department
  static async create(departmentData) {
    const [departmentId] = await db('church_departments').insert({
      ...departmentData,
      created_at: new Date()
    });
    
    return this.findById(departmentId);
  }

  // Update department
  static async update(id, departmentData) {
    await db('church_departments').where({ id }).update({
      ...departmentData,
      updated_at: new Date()
    });
    
    return this.findById(id);
  }

  // Delete department
  static async delete(id) {
    // First remove all department members
    await db('department_members').where({ department_id: id }).del();
    return await db('church_departments').where({ id }).del();
  }

  // Add member to department
  static async addMember(departmentId, memberId, position = 'Member') {
    await db('department_members').insert({
      department_id: departmentId,
      member_id: memberId,
      position,
      joined_date: new Date()
    });
    
    return this.findById(departmentId);
  }

  // Remove member from department
  static async removeMember(departmentId, memberId) {
    await db('department_members')
      .where({ department_id: departmentId, member_id: memberId })
      .del();
    
    return this.findById(departmentId);
  }

  // Update member position in department
  static async updateMemberPosition(departmentId, memberId, position) {
    await db('department_members')
      .where({ department_id: departmentId, member_id: memberId })
      .update({ position });
    
    return this.findById(departmentId);
  }

  // Get departments by member
  static async findByMember(memberId) {
    return await db('department_members')
      .join('church_departments', 'department_members.department_id', 'church_departments.id')
      .where('department_members.member_id', memberId)
      .select(
        'church_departments.*',
        'department_members.position',
        'department_members.joined_date'
      );
  }
}

module.exports = Department;