const db = require('../database/connection');

class Visitor {
  // Get all visitors
  static async findAll(page = 1, limit = 50) {
    const offset = (page - 1) * limit;
    
    return await db('visitors')
      .orderBy('visit_date', 'desc')
      .limit(limit)
      .offset(offset);
  }

  // Find visitor by ID
  static async findById(id) {
    return await db('visitors').where({ id }).first();
  }

  // Create new visitor
  static async create(visitorData) {
    const [visitorId] = await db('visitors').insert({
      ...visitorData,
      created_at: new Date()
    });
    
    return this.findById(visitorId);
  }

  // Update visitor
  static async update(id, visitorData) {
    await db('visitors').where({ id }).update({
      ...visitorData,
      updated_at: new Date()
    });
    
    return this.findById(id);
  }

  // Delete visitor
  static async delete(id) {
    return await db('visitors').where({ id }).del();
  }

  // Search visitors by name
  static async searchByName(searchTerm) {
    return await db('visitors')
      .where('first_name', 'like', `%${searchTerm}%`)
      .orWhere('last_name', 'like', `%${searchTerm}%`)
      .orderBy('visit_date', 'desc');
  }

  // Get visitors by date range
  static async findByDateRange(startDate, endDate) {
    return await db('visitors')
      .whereBetween('visit_date', [startDate, endDate])
      .orderBy('visit_date', 'desc');
  }

  // Get recent visitors (last 30 days)
  static async getRecent() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    return await db('visitors')
      .where('visit_date', '>=', thirtyDaysAgo)
      .orderBy('visit_date', 'desc');
  }

  // Get first-time visitors
  static async getFirstTime() {
    return await db('visitors')
      .where('is_first_time', true)
      .orderBy('visit_date', 'desc');
  }

  // Get visitors who need follow-up
  static async getNeedingFollowup() {
    return await db('visitors')
      .where('follow_up_needed', true)
      .where('follow_up_completed', false)
      .orderBy('visit_date', 'asc');
  }

  // Mark follow-up as completed
  static async markFollowupCompleted(id, followupNotes = '') {
    await db('visitors').where({ id }).update({
      follow_up_completed: true,
      follow_up_date: new Date(),
      follow_up_notes: followupNotes,
      updated_at: new Date()
    });
    
    return this.findById(id);
  }

  // Get visitor statistics
  static async getStats(startDate = null, endDate = null) {
    let query = db('visitors');
    
    if (startDate && endDate) {
      query = query.whereBetween('visit_date', [startDate, endDate]);
    }
    
    const totalVisitors = await query.clone().count('* as count').first();
    const firstTimeVisitors = await query.clone().where('is_first_time', true).count('* as count').first();
    const needingFollowup = await query.clone().where('follow_up_needed', true).where('follow_up_completed', false).count('* as count').first();
    
    // Visitors by month
    const byMonth = await query.clone()
      .select(
        db.raw('YEAR(visit_date) as year'),
        db.raw('MONTH(visit_date) as month'),
        db.raw('COUNT(*) as count')
      )
      .groupBy(
        db.raw('YEAR(visit_date)'),
        db.raw('MONTH(visit_date)')
      )
      .orderBy('year')
      .orderBy('month');
    
    return {
      total: totalVisitors.count,
      firstTime: firstTimeVisitors.count,
      needingFollowup: needingFollowup.count,
      byMonth
    };
  }
}

module.exports = Visitor;