const db = require('../database/connection');

class Member {
  // Get all members with their family info
  static async findAll() {
    return await db('members')
      .leftJoin('families', 'members.family_id', 'families.id')
      .select(
        'members.*',
        'families.family_name',
        'families.head_of_household'
      )
      .orderBy('members.last_name');
  }

  // Find member by ID
  static async findById(id) {
    return await db('members')
      .leftJoin('families', 'members.family_id', 'families.id')
      .where('members.id', id)
      .select(
        'members.*',
        'families.family_name',
        'families.head_of_household'
      )
      .first();
  }

  // Create new member
  static async create(memberData) {
    const [memberId] = await db('members').insert({
      ...memberData,
      created_at: new Date()
    });
    
    return this.findById(memberId);
  }

  // Update member
  static async update(id, memberData) {
    await db('members').where({ id }).update({
      ...memberData,
      updated_at: new Date()
    });
    
    return this.findById(id);
  }

  // Delete member
  static async delete(id) {
    return await db('members').where({ id }).del();
  }

  // Search members by name
  static async searchByName(searchTerm) {
    return await db('members')
      .leftJoin('families', 'members.family_id', 'families.id')
      .where('members.first_name', 'like', `%${searchTerm}%`)
      .orWhere('members.last_name', 'like', `%${searchTerm}%`)
      .select(
        'members.*',
        'families.family_name',
        'families.head_of_household'
      )
      .orderBy('members.last_name');
  }

  // Get members by status
  static async findByStatus(status) {
    return await db('members')
      .leftJoin('families', 'members.family_id', 'families.id')
      .where('members.membership_status', status)
      .select(
        'members.*',
        'families.family_name',
        'families.head_of_household'
      )
      .orderBy('members.last_name');
  }

  // Get members by family
  static async findByFamily(familyId) {
    return await db('members')
      .where({ family_id: familyId })
      .orderBy('date_of_birth');
  }

  // Get member statistics
  static async getStats() {
    const totalMembers = await db('members').count('* as count').first();
    const activeMembers = await db('members')
      .where('membership_status', 'active')
      .count('* as count')
      .first();
    
    const membersByStatus = await db('members')
      .select('membership_status')
      .count('* as count')
      .groupBy('membership_status');

    return {
      total: totalMembers.count,
      active: activeMembers.count,
      byStatus: membersByStatus
    };
  }
}

module.exports = Member;