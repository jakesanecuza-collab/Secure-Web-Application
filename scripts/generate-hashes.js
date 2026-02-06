// Script to generate bcrypt password hashes for test accounts
// Run: node scripts/generate-hashes.js

const bcrypt = require('bcryptjs');

async function generateHashes() {
  const passwords = {
    admin: 'Admin123!',
    user: 'User123!'
  };

  console.log('Generating bcrypt hashes...\n');

  for (const [role, password] of Object.entries(passwords)) {
    const hash = await bcrypt.hash(password, 10);
    console.log(`${role.toUpperCase()}:`);
    console.log(`  Password: ${password}`);
    console.log(`  Hash: ${hash}\n`);
  }

  console.log('Copy these hashes into your database schema.sql file.');
}

generateHashes().catch(console.error);
