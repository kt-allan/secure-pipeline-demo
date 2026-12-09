process.env.NODE_ENV = 'test';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { createDb } = require('../src/db');
const { createApp } = require('../src/app');

let server;
let base;

before(async () => {
  const app = createApp({ db: createDb(':memory:') });
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

async function call(method, path, { body, cookie } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(cookie ? { cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
}

async function signUpAndIn(email) {
  const password = 'correct horse battery';
  await call('POST', '/auth/register', { body: { email, password } });
  const res = await call('POST', '/auth/login', { body: { email, password } });
  assert.equal(res.status, 200);
  return { res, cookie: res.headers.get('set-cookie').split(';')[0] };
}

test('session cookie is HttpOnly and SameSite=Strict', async () => {
  const { res } = await signUpAndIn('cookie@example.com');
  const setCookie = res.headers.get('set-cookie');
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /SameSite=Strict/);
});

test('data-changing routes reject anonymous callers', async () => {
  const res = await call('POST', '/orders', { body: { item: 'book' } });
  assert.equal(res.status, 401);
});

test('a user cannot read, change or delete another user\'s order', async () => {
  const alice = await signUpAndIn('alice@example.com');
  const bob = await signUpAndIn('bob@example.com');
  const created = await call('POST', '/orders', { body: { item: 'laptop' }, cookie: alice.cookie });
  assert.equal(created.status, 201);
  const id = created.body.id;

  assert.equal((await call('GET', `/orders/${id}`, { cookie: bob.cookie })).status, 404);
  assert.equal((await call('PATCH', `/orders/${id}`, { body: { status: 'cancelled' }, cookie: bob.cookie })).status, 404);
  assert.equal((await call('DELETE', `/orders/${id}`, { cookie: bob.cookie })).status, 404);
  assert.equal((await call('GET', `/orders/${id}`, { cookie: alice.cookie })).status, 200);
});

test('unsigned and forged tokens are rejected', async () => {
  const unsigned = jwt.sign({ sub: '1' }, null, { algorithm: 'none' });
  assert.equal((await call('GET', '/orders', { cookie: `session=${unsigned}` })).status, 401);

  const forged = jwt.sign({ sub: '1' }, 'attacker-guess', { algorithm: 'HS256' });
  assert.equal((await call('GET', '/orders', { cookie: `session=${forged}` })).status, 401);
});

test('login does not reveal whether an email exists', async () => {
  await signUpAndIn('carol@example.com');
  const wrongPassword = await call('POST', '/auth/login', { body: { email: 'carol@example.com', password: 'wrong password!' } });
  const noAccount = await call('POST', '/auth/login', { body: { email: 'nobody@example.com', password: 'wrong password!' } });
  assert.equal(wrongPassword.status, 401);
  assert.deepEqual(wrongPassword.body, noAccount.body);
});
