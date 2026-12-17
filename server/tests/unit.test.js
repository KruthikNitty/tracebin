import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { fingerprint } from '../src/fingerprint.js';
import { createApp } from '../src/app.js';

const error = { name: 'TypeError', message: 'User 1 missing', stack: 'x\n  at load (a.js:3:9)' };

test('groups errors that differ only by numbers and line', () => {
  assert.equal(fingerprint(error), fingerprint({ ...error, message: 'User 42 missing', stack: 'x\n  at load (a.js:8:1)' }));
});

test('separates different types and locations', () => {
  assert.notEqual(fingerprint(error), fingerprint({ ...error, name: 'RangeError' }));
  assert.notEqual(fingerprint(error), fingerprint({ ...error, stack: 'x\n  at save (b.js:3:9)' }));
});

test('protects routes and validates input', async () => {
  process.env.JWT_SECRET = 'test';
  const app = createApp();
  await request(app).get('/api/projects').expect(401);
  await request(app).post('/api/events').send({}).expect(401);
  await request(app).post('/api/auth/login').send({ email: { $ne: null }, password: 'password1' }).expect(400);
});
