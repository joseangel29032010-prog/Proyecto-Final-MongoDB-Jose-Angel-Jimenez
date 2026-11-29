
const bcrypt = require('bcryptjs');
const { User } = require('../models');

async function seedInitialData() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('Faltan ADMIN_EMAIL o ADMIN_PASSWORD en .env');
  }

  const normalizedEmail = email.toLowerCase().trim();

  const existingAdmin = await User.findOne({
    email: normalizedEmail,
  });

  if (existingAdmin) {
    console.log('El administrador inicial ya existe.');
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await User.create({
    name: 'Administrador',
    email: normalizedEmail,
    passwordHash,
    role: 'admin',
  });

  console.log('Administrador inicial creado.');
}

module.exports = seedInitialData;
