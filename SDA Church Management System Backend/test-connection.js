const db = require('./database/connection');

async function testConnection() {
  try {
    console.log('Testing database connection...');
    
    // Test basic connection
    await db.raw('SELECT 1');
    console.log('✅ Database connection successful!');
    
    // List all tables
    const tables = await db.raw('SHOW TABLES');
    console.log('\n📋 Available tables:');
    tables[0].forEach(table => {
      console.log(`  - ${Object.values(table)[0]}`);
    });
    
    // Test users table
    const userCount = await db('users').count('* as count');
    console.log(`\n👥 Users table has ${userCount[0].count} records`);
    
    console.log('\n🎉 All tests passed! Backend is ready to connect to your database.');
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.log('\n🔧 Check your .env file and make sure:');
    console.log('  1. MySQL server is running');
    console.log('  2. Database "sda_church_management" exists');
    console.log('  3. Database credentials are correct');
  } finally {
    await db.destroy();
  }
}

testConnection();