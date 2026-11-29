
require('dotenv').config();

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const { User } = require('../src/models');

jest.setTimeout(15000);

const testEmail = `test_${Date.now()}@example.com`;
const testPassword = 'Prueba123';

let token;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
});

afterAll(async () => {
  await User.deleteOne({ email: testEmail });
  await mongoose.disconnect();
});

describe('Pruebas de autenticación', () => {
  test('POST /auth/register debe registrar un usuario', async () => {
    const response = await request(app)
      .post('/auth/register')
      .send({
        name: 'Usuario de Prueba',
        email: testEmail,
        password: testPassword,
      });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe(testEmail);
    expect(response.body.user.role).toBe('member');
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(response.body.token).toBeDefined();

    token = response.body.token;
  });

  test('No debe permitir registrar un email duplicado', async () => {
    const response = await request(app)
      .post('/auth/register')
      .send({
        name: 'Usuario Duplicado',
        email: testEmail,
        password: testPassword,
      });

    expect(response.status).toBe(409);
  });

  test('POST /auth/login debe iniciar sesión correctamente', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({
        email: testEmail,
        password: testPassword,
      });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
    expect(response.body.user.email).toBe(testEmail);

    token = response.body.token;
  });

  test('No debe permitir iniciar sesión con contraseña incorrecta', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({
        email: testEmail,
        password: 'ClaveIncorrecta123',
      });

    expect(response.status).toBe(401);
  });

  test('GET /auth/me debe devolver el usuario autenticado', async () => {
    const response = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe(testEmail);
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  test('GET /auth/me debe rechazar una petición sin token', async () => {
    const response = await request(app).get('/auth/me');

    expect(response.status).toBe(401);
  });
});
