const db = require('../database/connection');

class Financial {
  // Get all financial records
  static async findAll(page = 1, limit = 50) {
    const offset = (page - 1) * limit;
    
    return await db('financial_records')
      .leftJoin('members', 'financial_records.member_id', 'members.id')
      .select(
        'financial_records.*',
        'members.first_name',
        'members.last_name'
      )
      .orderBy('financial_records.date', 'desc')
      .limit(limit)
      .offset(offset);
  }

  // Find financial record by ID
  static async findById(id) {
    return await db('financial_records')
      .leftJoin('members', 'financial_records.member_id', 'members.id')
      .where('financial_records.id', id)
      .select(
        'financial_records.*',
        'members.first_name',
        'members.last_name'
      )
      .first();
  }

  // Create financial record
  static async create(financialData) {
    const [financialId] = await db('financial_records').insert({
      ...financialData,
      created_at: new Date()
    });
    
    return this.findById(financialId);
  }

  // Update financial record
  static async update(id, financialData) {
    await db('financial_records').where({ id }).update({
      ...financialData,
      updated_at: new Date()
    });
    
    return this.findById(id);
  }

  // Delete financial record
  static async delete(id) {
    return await db('financial_records').where({ id }).del();
  }

  // Get records by transaction type
  static async findByTransactionType(transactionType) {
    return await db('financial_records')
      .leftJoin('members', 'financial_records.member_id', 'members.id')
      .where('financial_records.transaction_type', transactionType)
      .select(
        'financial_records.*',
        'members.first_name',
        'members.last_name'
      )
      .orderBy('financial_records.date', 'desc');
  }

  // Get records by date range
  static async findByDateRange(startDate, endDate) {
    return await db('financial_records')
      .leftJoin('members', 'financial_records.member_id', 'members.id')
      .whereBetween('financial_records.date', [startDate, endDate])
      .select(
        'financial_records.*',
        'members.first_name',
        'members.last_name'
      )
      .orderBy('financial_records.date', 'desc');
  }

  // Get records by member
  static async findByMember(memberId) {
    return await db('financial_records')
      .where({ member_id: memberId })
      .orderBy('date', 'desc');
  }

  // Get financial summary
  static async getSummary(startDate = null, endDate = null) {
    let query = db('financial_records');
    
    if (startDate && endDate) {
      query = query.whereBetween('date', [startDate, endDate]);
    }
    
    // Total income and expenses
    const income = await query.clone()
      .where('transaction_type', 'income')
      .sum('amount as total')
      .first();
    
    const expenses = await query.clone()
      .where('transaction_type', 'expense')
      .sum('amount as total')
      .first();
    
    // By category
    const byCategory = await query.clone()
      .select('category', 'transaction_type')
      .sum('amount as total')
      .groupBy('category', 'transaction_type')
      .orderBy('total', 'desc');
    
    // By transaction type
    const byType = await query.clone()
      .select('transaction_type')
      .sum('amount as total')
      .groupBy('transaction_type');
    
    // Monthly summary (if date range is provided)
    let monthlySummary = [];
    if (startDate && endDate) {
      monthlySummary = await query.clone()
        .select(
          db.raw('YEAR(date) as year'),
          db.raw('MONTH(date) as month'),
          'transaction_type'
        )
        .sum('amount as total')
        .groupBy(
          db.raw('YEAR(date)'),
          db.raw('MONTH(date)'),
          'transaction_type'
        )
        .orderBy('year')
        .orderBy('month');
    }
    
    return {
      totalIncome: income.total || 0,
      totalExpenses: expenses.total || 0,
      netIncome: (income.total || 0) - (expenses.total || 0),
      byCategory,
      byType,
      monthlySummary
    };
  }

  // Get tithe records
  static async getTithes(startDate = null, endDate = null) {
    let query = db('financial_records')
      .leftJoin('members', 'financial_records.member_id', 'members.id')
      .where('financial_records.category', 'tithe')
      .select(
        'financial_records.*',
        'members.first_name',
        'members.last_name'
      );
    
    if (startDate && endDate) {
      query = query.whereBetween('financial_records.date', [startDate, endDate]);
    }
    
    return await query.orderBy('financial_records.date', 'desc');
  }

  // Get offering records
  static async getOfferings(startDate = null, endDate = null) {
    let query = db('financial_records')
      .leftJoin('members', 'financial_records.member_id', 'members.id')
      .where('financial_records.category', 'offering')
      .select(
        'financial_records.*',
        'members.first_name',
        'members.last_name'
      );
    
    if (startDate && endDate) {
      query = query.whereBetween('financial_records.date', [startDate, endDate]);
    }
    
    return await query.orderBy('financial_records.date', 'desc');
  }
}

module.exports = Financial;