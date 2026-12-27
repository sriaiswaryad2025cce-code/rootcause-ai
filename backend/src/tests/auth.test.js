import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';

// In-memory stand-in for the Mongoose User model so these tests run without a database.
const store = vi.hoisted(() => ({ users: [], seq: 1 }));

vi.mock('../models/User.js', () => {
  const wrap = (user) => {
    if (!user) return null;
    user.comparePassword = (c) => bcrypt.compare(c, user.password);
    user.toJSON = () => {
      const { password, comparePassword, toJSON, save, ...rest } = user;
      return rest;
    };
    user.save = async () => {
      if (!user.password.startsWith('$2')) user.password = await bcrypt.hash(user.password, 4);
      return user;
    };
    return user;
  };
  // Query-like object: awaitable, and also supports .select()
  const query = (value) => ({
    select: () => Promise.resolve(value),
    then: (res, rej) => Promise.resolve(value).then(res, rej),
  });

  return {
    default: {
      exists: async ({ email }) => store.users.some((u) => u.email === email),
      create: async (data) => {
        const user = wrap({
          _id: String(store.seq++),
          role: 'user',
          settings: { anomalyThreshold: 3, slowResponseMs: 1000 },
          ...data,
          password: await bcrypt.hash(data.password, 4),
        });
        store.users.push(user);
        return user;
      },
      findOne: ({ email }) => query(wrap(store.users.find((u) => u.email === email) || null)),
      findById: (id) => query(wrap(store.users.find((u) => u._id === id) || null)),
    },
  };
});

vi.mock('../models/Workspace.js', () => ({
  default: {
    create: async (data) => ({
      _id: 'workspace-test-1',
      ...data,
      ownerId: null,
      save: async function () {
        return this;
      },
    }),

    findByIdAndDelete: async () => null,
  },
}));


let app;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = 'mongodb://localhost:27017/rootcause-test';
  process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-123456';
  const { createApp } = await import('../app.js');
  app = createApp();
});

beforeEach(() => {
  store.users.length = 0;
  store.seq = 1;
});

const valid = { name: 'Aiswarya', email: 'Test@Example.com', password: 'Passw0rdOK' };

describe('POST /api/auth/register', () => {
  it('creates a user, lowercases email, returns token, never returns the password', async () => {
    const res = await request(app).post('/api/auth/register').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.email).toBe('test@example.com');
    expect(res.body.user.password).toBeUndefined();
  });

  it('hashes the stored password', async () => {
    await request(app).post('/api/auth/register').send(valid);
    expect(store.users[0].password).not.toBe(valid.password);
    expect(store.users[0].password.startsWith('$2')).toBe(true);
  });

  it('rejects duplicate emails with 409', async () => {
    await request(app).post('/api/auth/register').send(valid);
    const res = await request(app).post('/api/auth/register').send(valid);
    expect(res.status).toBe(409);
  });

  it('rejects weak passwords and bad emails with 400', async () => {
    const weak = await request(app).post('/api/auth/register').send({ ...valid, password: 'short' });
    expect(weak.status).toBe(400);
    const noDigit = await request(app).post('/api/auth/register').send({ ...valid, password: 'onlyletters' });
    expect(noDigit.status).toBe(400);
    const badEmail = await request(app).post('/api/auth/register').send({ ...valid, email: 'nope' });
    expect(badEmail.status).toBe(400);
  });

  it('rejects NoSQL operator objects in place of strings', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...valid, email: { $ne: null } });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(valid);
  });

  it('logs in with correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: valid.email, password: valid.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });

  it('gives the same 401 for wrong password and unknown email', async () => {
    const wrong = await request(app).post('/api/auth/login').send({ email: valid.email, password: 'WrongPass1' });
    const unknown = await request(app).post('/api/auth/login').send({ email: 'x@y.com', password: 'WrongPass1' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  it('rejects an operator-injection login attempt', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: { $gt: '' }, password: { $gt: '' } });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me and PATCH /api/auth/me', () => {
  let token;
  beforeEach(async () => {
    const res = await request(app).post('/api/auth/register').send(valid);
    token = res.body.token;
  });

  it('requires a token', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    const bad = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not.a.jwt');
    expect(bad.status).toBe(401);
  });

  it('returns the current user', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe('Aiswarya');
    expect(res.body.user.password).toBeUndefined();
  });

  it('updates name and detection settings', async () => {
    const res = await request(app)
      .patch('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'New Name', settings: { anomalyThreshold: 4 } });
    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe('New Name');
    expect(res.body.user.settings.anomalyThreshold).toBe(4);
  });

  it('requires the current password to change the password', async () => {
    const missing = await request(app)
      .patch('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ newPassword: 'Another1Pass' });
    expect(missing.status).toBe(400);

    const wrong = await request(app)
      .patch('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'WrongPass1', newPassword: 'Another1Pass' });
    expect(wrong.status).toBe(400);

    const ok = await request(app)
      .patch('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: valid.password, newPassword: 'Another1Pass' });
    expect(ok.status).toBe(200);
  });
});
