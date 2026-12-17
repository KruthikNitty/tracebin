import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';

const uri = process.env.TEST_MONGO_URI; // this database is wiped by the test

test('register, ingest, group, resolve, reopen', { skip: !uri && 'set TEST_MONGO_URI' }, async (t) => {
  process.env.JWT_SECRET = 'test';
  await mongoose.connect(uri);
  t.after(() => mongoose.disconnect());
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  const app = createApp();
  const signUp = async (email) => (await request(app).post('/api/auth/register').send({ email, password: 'password1' }).expect(201)).body.token;
  const auth = { Authorization: `Bearer ${await signUp('a@test.dev')}` };
  const project = (await request(app).post('/api/projects').set(auth).send({ name: 'Shop' }).expect(201)).body;
  const send = (n) => request(app).post('/api/events').set('x-api-key', project.apiKey).send({ name: 'Error', message: `Order ${n} failed` }).expect(202);

  await Promise.all([1, 2, 3, 4, 5].map(send));
  const { body: issues } = await request(app).get(`/api/projects/${project._id}/issues`).set(auth).expect(200);
  assert.equal(issues.length, 1);
  assert.equal(issues[0].count, 5);

  const url = `/api/issues/${issues[0]._id}`;
  const other = { Authorization: `Bearer ${await signUp('b@test.dev')}` };
  await request(app).get(url).set(other).expect(404);
  await request(app).patch(url).set(auth).send({ status: 'resolved' }).expect(200);
  await send(6);
  assert.equal((await request(app).get(url).set(auth)).body.status, 'open');
});
