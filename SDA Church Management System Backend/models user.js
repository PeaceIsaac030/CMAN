const db = require('../database/connection');
const bcrypt = require('bcryptjs');

class User {
  // Get all users
  static async findAll() {
    return await db('users').select('id', 'username', 'email', 'role', 'created_at');
  }

  // Find user by ID
  static async findById(id) {
    return await db('users')
      .where({ id })
      .select('id', 'username', 'email', 'role', 'created_at')
      .first();
  }

  // Find user by email (for login)
  static async findByEmail(email) {
    return await db('users').where({ email }).first();
  }

  // Find user by username
  static async findByUsername(username) {
    return await db('users').where({ username }).first();
  }

  // Create new user
  static async create(userData) {
    const { username, email, password, role = 'member' } = userData;
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const [userId] = await db('users').insert({
      username,
      email,
      password: hashedPassword,
      role,
      created_at: new Date()
    });

    return this.findById(userId);
  }

  // Update user
  static async update(id, userData) {
    const updateData = { ...userData };
    
    // Hash password if provided
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    
    await db('users').where({ id }).update(updateData);
    return this.findById(id);
  }

  // Delete user
  static async delete(id) {
    return await db('users').where({ id }).del();
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Get users by role
  static async findByRole(role) {
    return await db('users')
      .where({ role })
      .select('id', 'username', 'email', 'role', 'created_at');
  }
}

module.exports = User;