
require('dotenv').config();

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const { User, Contact } = require('../src/models');

jest.setTimeout(20000);

const uniqueId = Date.now();

const testUser = {
  name: 'Usuario CRUD',
  email: `crud_${uniqueId}@example.com`,
  password: 'Prueba123',
};

const otherUser = {
  name: 'Segundo Usuario',
  email: `other_${uniqueId}@example.com`,
  password: 'Prueba123',
};

let token;
let otherToken;
let contactId;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const registerFirst = await request(app)
    .post('/auth/register')
    .send(testUser);

  expect(registerFirst.status).toBe(201);
  token = registerFirst.body.token;

  const registerSecond = await request(app)
    .post('/auth/register')
    .send(otherUser);

  expect(registerSecond.status).toBe(201);
  otherToken = registerSecond.body.token;
});

afterAll(async () => {
  const users = await User.find({
    email: { $in: [testUser.email, otherUser.email] },
  }).select('_id');

  const userIds = users.map((user) => user._id);

  await Contact.deleteMany({
    user: { $in: userIds },
  });

  await User.deleteMany({
    email: { $in: [testUser.email, otherUser.email] },
  });

  await mongoose.disconnect();
});

describe('Pruebas CRUD de contactos', () => {
  test('POST /contacts debe crear un contacto', async () => {
    const response = await request(app)
      .post('/contacts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Carlos Pérez',
        phone: '809-555-1234',
        email: 'carlos@example.com',
        category: 'friends',
        favorite: true,
        address: {
          street: 'Calle Principal',
          city: 'Santo Domingo',
          province: 'Santo Domingo',
          country: 'República Dominicana',
        },
      });

    expect(response.status).toBe(201);
    expect(response.body.contact.name).toBe('Carlos Pérez');
    expect(response.body.contact.category).toBe('friends');
    expect(response.body.contact.favorite).toBe(true);

    contactId = response.body.contact._id;
  });

  test('GET /contacts debe devolver los contactos propios', async () => {
    const response = await request(app)
      .get('/contacts')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.total).toBeGreaterThanOrEqual(1);

    expect(
      response.body.contacts.some(
        (contact) => contact._id === contactId
      )
    ).toBe(true);
  });

  test('GET /contacts/:id debe consultar un contacto propio', async () => {
    const response = await request(app)
      .get(`/contacts/${contactId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.contact._id).toBe(contactId);
  });

  test('PUT /contacts/:id debe actualizar un contacto', async () => {
    const response = await request(app)
      .put(`/contacts/${contactId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Carlos Pérez Actualizado',
        phone: '809-555-9999',
        category: 'work',
        favorite: false,
      });

    expect(response.status).toBe(200);
    expect(response.body.contact.name).toBe('Carlos Pérez Actualizado');
    expect(response.body.contact.category).toBe('work');
  });

  test('PATCH /contacts/:id/favorite debe cambiar el favorito', async () => {
    const response = await request(app)
      .patch(`/contacts/${contactId}/favorite`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.contact.favorite).toBe(true);
  });

  test('GET /contacts/stats/summary debe devolver las tres agregaciones', async () => {
    const response = await request(app)
      .get('/contacts/stats/summary')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.contactsByCategory).toBeDefined();
    expect(response.body.favoritesStats).toBeDefined();
    expect(response.body.contactsByProvince).toBeDefined();
  });

  test('Un usuario no debe consultar contactos de otro usuario', async () => {
    const response = await request(app)
      .get(`/contacts/${contactId}`)
      .set('Authorization', `Bearer ${otherToken}`);

    expect(response.status).toBe(404);
  });

  test('Un miembro no debe poder eliminar contactos', async () => {
    const response = await request(app)
      .delete(`/contacts/${contactId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(403);
  });

  test('Una petición sin token debe ser rechazada', async () => {
    const response = await request(app).get('/contacts');

    expect(response.status).toBe(401);
  });

  test('Debe rechazar un ID que no sea un ObjectId válido', async () => {
    const response = await request(app)
      .get('/contacts/id-invalido')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.error).toBe(
      'El ID del contacto no es válido'
    );
  });

  test('Debe rechazar un contacto sin nombre', async () => {
    const response = await request(app)
      .post('/contacts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        phone: '809-555-1234',
      });

    expect(response.status).toBe(400);
  });

  test('Debe rechazar una categoría no permitida', async () => {
    const response = await request(app)
      .post('/contacts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Contacto Inválido',
        phone: '809-555-1234',
        category: 'gaming',
      });

    expect(response.status).toBe(400);
  });

  test('Un miembro no debe acceder a las rutas administrativas', async () => {
    const response = await request(app)
      .get('/admin/users')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(403);
  });

  test('Un manager debe poder eliminar sus propios contactos', async () => {
    await User.findOneAndUpdate(
      { email: otherUser.email },
      { role: 'manager' }
    );

    const login = await request(app)
      .post('/auth/login')
      .send({
        email: otherUser.email,
        password: otherUser.password,
      });

    expect(login.status).toBe(200);

    const managerToken = login.body.token;

    const created = await request(app)
      .post('/contacts')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        name: 'Contacto del Manager',
        phone: '809-555-7777',
      });

    expect(created.status).toBe(201);

    const response = await request(app)
      .delete(`/contacts/${created.body.contact._id}`)
      .set('Authorization', `Bearer ${managerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe(
      'Contacto eliminado correctamente'
    );
  });

  test('Un manager no debe acceder a la administración', async () => {
    const login = await request(app)
      .post('/auth/login')
      .send({
        email: otherUser.email,
        password: otherUser.password,
      });

    const response = await request(app)
      .get('/admin/users')
      .set('Authorization', `Bearer ${login.body.token}`);

    expect(response.status).toBe(403);
  });

  test('Un administrador debe poder consultar los usuarios', async () => {
    await User.findOneAndUpdate(
      { email: otherUser.email },
      { role: 'admin' }
    );

    const login = await request(app)
      .post('/auth/login')
      .send({
        email: otherUser.email,
        password: otherUser.password,
      });

    expect(login.status).toBe(200);

    const response = await request(app)
      .get('/admin/users')
      .set('Authorization', `Bearer ${login.body.token}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.users)).toBe(true);

    if (response.body.users.length > 0) {
      expect(response.body.users[0].passwordHash).toBeUndefined();
    }
  });

  test('Un administrador debe poder cambiar el rol de un usuario', async () => {
    const login = await request(app)
      .post('/auth/login')
      .send({
        email: otherUser.email,
        password: otherUser.password,
      });

    const adminToken = login.body.token;

    const targetUser = await User.findOne({
      email: testUser.email,
    });

    const response = await request(app)
      .patch(`/admin/users/${targetUser._id}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        role: 'manager',
      });

    expect(response.status).toBe(200);
    expect(response.body.user.role).toBe('manager');
  });
});
