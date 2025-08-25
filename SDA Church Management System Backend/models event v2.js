const db = require('../database/connection');

class Event {
  // Get all events with participant count
  static async findAll() {
    return await db('events')
      .leftJoin('event_participants', 'events.id', 'event_participants.event_id')
      .select(
        'events.*',
        db.raw('COUNT(event_participants.member_id) as participant_count')
      )
      .groupBy('events.id')
      .orderBy('events.event_date', 'desc');
  }

  // Find event by ID with participants
  static async findById(id) {
    const event = await db('events').where({ id }).first();
    
    if (event) {
      const participants = await db('event_participants')
        .join('members', 'event_participants.member_id', 'members.id')
        .where('event_participants.event_id', id)
        .select(
          'members.id',
          'members.first_name',
          'members.last_name',
          'event_participants.registration_date',
          'event_participants.attendance_status'
        );
      
      event.participants = participants;
    }
    
    return event;
  }

  // Create new event
  static async create(eventData) {
    const [eventId] = await db('events').insert({
      ...eventData,
      created_at: new Date()
    });
    
    return this.findById(eventId);
  }

  // Update event
  static async update(id, eventData) {
    await db('events').where({ id }).update({
      ...eventData,
      updated_at: new Date()
    });
    
    return this.findById(id);
  }

  // Delete event
  static async delete(id) {
    // First remove all event participants
    await db('event_participants').where({ event_id: id }).del();
    return await db('events').where({ id }).del();
  }

  // Add participant to event
  static async addParticipant(eventId, memberId, attendanceStatus = 'registered') {
    await db('event_participants').insert({
      event_id: eventId,
      member_id: memberId,
      registration_date: new Date(),
      attendance_status: attendanceStatus
    });
    
    return this.findById(eventId);
  }

  // Remove participant from event
  static async removeParticipant(eventId, memberId) {
    await db('event_participants')
      .where({ event_id: eventId, member_id: memberId })
      .del();
    
    return this.findById(eventId);
  }

  // Update participant attendance status
  static async updateParticipantStatus(eventId, memberId, attendanceStatus) {
    await db('event_participants')
      .where({ event_id: eventId, member_id: memberId })
      .update({ attendance_status: attendanceStatus });
    
    return this.findById(eventId);
  }

  // Get upcoming events
  static async getUpcoming() {
    return await db('events')
      .leftJoin('event_participants', 'events.id', 'event_participants.event_id')
      .where('events.event_date', '>=', new Date())
      .select(
        'events.*',
        db.raw('COUNT(event_participants.member_id) as participant_count')
      )
      .groupBy('events.id')
      .orderBy('events.event_date', 'asc');
  }

  // Get past events
  static async getPast() {
    return await db('events')
      .leftJoin('event_participants', 'events.id', 'event_participants.event_id')
      .where('events.event_date', '<', new Date())
      .select(
        'events.*',
        db.raw('COUNT(event_participants.member_id) as participant_count')
      )
      .groupBy('events.id')
      .orderBy('events.event_date', 'desc');
  }

  // Get events by member participation
  static async findByMember(memberId) {
    return await db('event_participants')
      .join('events', 'event_participants.event_id', 'events.id')
      .where('event_participants.member_id', memberId)
      .select(
        'events.*',
        'event_participants.registration_date',
        'event_participants.attendance_status'
      )
      .orderBy('events.event_date', 'desc');
  }

  // Get events by date range
  static async findByDateRange(startDate, endDate) {
    return await db('events')
      .leftJoin('event_participants', 'events.id', 'event_participants.event_id')
      .whereBetween('events.event_date', [startDate, endDate])
      .select(
        'events.*',
        db.raw('COUNT(event_participants.member_id) as participant_count')
      )
      .groupBy('events.id')
      .orderBy('events.event_date', 'asc');
  }
}

module.exports = Event;