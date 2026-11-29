
require('dotenv').config();

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');

jest.setTimeout(15000);

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
});

afterAll(async () => {
  await mongoose.disconnect();
});

describe('Pruebas de Contact Book API', () => {
  test('GET / debe responder correctamente', async () => {
    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(
      'Contact Book API con MongoDB funcionando'
    );
  });

  test('GET /health debe confirmar la conexión con MongoDB', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body.database).toBe('MongoDB conectado');
  });

  test('Una ruta inexistente debe responder 404', async () => {
    const response = await request(app).get('/ruta-inexistente');

    expect(response.status).toBe(404);
  });
});
