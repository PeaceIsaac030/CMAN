const db = require('../database/connection');

class Announcement {
  // Get all announcements
  static async findAll() {
    return await db('announcements')
      .orderBy('created_at', 'desc');
  }

  // Find announcement by ID
  static async findById(id) {
    return await db('announcements').where({ id }).first();
  }

  // Create new announcement
  static async create(announcementData) {
    const [announcementId] = await db('announcements').insert({
      ...announcementData,
      created_at: new Date()
    });
    
    return this.findById(announcementId);
  }

  // Update announcement
  static async update(id, announcementData) {
    await db('announcements').where({ id }).update({
      ...announcementData,
      updated_at: new Date()
    });
    
    return this.findById(id);
  }

  // Delete announcement
  static async delete(id) {
    return await db('announcements').where({ id }).del();
  }

  // Get active announcements
  static async getActive() {
    const now = new Date();
    return await db('announcements')
      .where('is_active', true)
      .where(function() {
        this.whereNull('start_date')
          .orWhere('start_date', '<=', now);
      })
      .where(function() {
        this.whereNull('end_date')
          .orWhere('end_date', '>=', now);
      })
      .orderBy('priority', 'desc')
      .orderBy('created_at', 'desc');
  }

  // Get announcements by priority
  static async findByPriority(priority) {
    return await db('announcements')
      .where({ priority })
      .orderBy('created_at', 'desc');
  }

  // Get urgent announcements
  static async getUrgent() {
    return await db('announcements')
      .where('priority', 'high')
      .where('is_active', true)
      .orderBy('created_at', 'desc');
  }

  // Search announcements
  static async search(searchTerm) {
    return await db('announcements')
      .where('title', 'like', `%${searchTerm}%`)
      .orWhere('content', 'like', `%${searchTerm}%`)
      .orderBy('created_at', 'desc');
  }

  // Get announcements by date range
  static async findByDateRange(startDate, endDate) {
    return await db('announcements')
      .whereBetween('created_at', [startDate, endDate])
      .orderBy('created_at', 'desc');
  }

  // Archive old announcements
  static async archiveOld(daysOld = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);
    
    return await db('announcements')
      .where('created_at', '<', cutoffDate)
      .update({ is_active: false, updated_at: new Date() });
  }

  // Toggle announcement status
  static async toggleStatus(id) {
    const announcement = await this.findById(id);
    if (!announcement) return null;
    
    await db('announcements')
      .where({ id })
      .update({ 
        is_active: !announcement.is_active,
        updated_at: new Date()
      });
    
    return this.findById(id);
  }
}

module.exports = Announcement;