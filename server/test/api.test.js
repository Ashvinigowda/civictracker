const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const Issue = require('../models/Issue');
const User = require('../models/User');
const {
  app,
  isValidString,
  isValidEmail,
  transformIssue,
} = require('../index');

const JWT_SECRET = process.env.JWT_SECRET || 'secretkey';

function makeIssueDoc(overrides = {}) {
  return {
    _id: { toString: () => overrides.id || 'issue-1' },
    type: 'Pothole',
    description: 'Deep pothole near market',
    location: 'MG Road',
    lat: 28.45,
    lng: 77.02,
    date: new Date('2026-02-15T00:00:00.000Z'),
    status: 'Reported',
    assignedTo: null,
    image: undefined,
    resolutionImage: undefined,
    save: async function save() {
      return this;
    },
    ...overrides,
  };
}

describe('Backend helpers', () => {
  it('validates strings and emails and rejects NoSQL operator objects', () => {
    assert.equal(isValidString('hello'), true);
    assert.equal(isValidString('   '), false);
    assert.equal(isValidString({ $ne: '' }), false);

    assert.equal(isValidEmail('citizen@civictrack.ai'), true);
    assert.equal(isValidEmail({ $gt: '' }), false);
    assert.equal(isValidEmail('not-an-email'), false);
  });

  it('transforms Issue documents into frontend shape', () => {
    const doc = makeIssueDoc({ id: 'abc123', lat: undefined, lng: undefined });
    const transformed = transformIssue(doc);
    assert.equal(transformed.id, 'abc123');
    assert.equal(transformed.lat, 0);
    assert.equal(transformed.lng, 0);
    assert.equal(transformed.date, '2026-02-15');
    assert.equal(transformIssue(null), null);
  });
});

describe('Backend API endpoints', () => {
  let server;
  let baseUrl;

  const origUserFindOne = User.findOne;
  const origUserSave = User.prototype.save;
  const origUserCompare = User.prototype.comparePassword;
  const origIssueFind = Issue.find;
  const origIssueFindById = Issue.findById;
  const origIssueSave = Issue.prototype.save;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    User.findOne = origUserFindOne;
    User.prototype.save = origUserSave;
    User.prototype.comparePassword = origUserCompare;
    Issue.find = origIssueFind;
    Issue.findById = origIssueFindById;
    Issue.prototype.save = origIssueSave;

    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    User.findOne = origUserFindOne;
    User.prototype.save = origUserSave;
    User.prototype.comparePassword = origUserCompare;
    Issue.find = origIssueFind;
    Issue.findById = origIssueFindById;
    Issue.prototype.save = origIssueSave;
  });

  it('GET /api/issues returns transformed issues and validates role query allowlist', async () => {
    const sample = [makeIssueDoc({ id: '101', assignedTo: 'PWD' })];
    Issue.find = (query) => ({
      sort: async () => {
        assert.deepEqual(query, { assignedTo: 'PWD' });
        return sample;
      },
    });

    const okRes = await fetch(`${baseUrl}/api/issues?role=PWD`);
    assert.equal(okRes.status, 200);
    const body = await okRes.json();
    assert.equal(body.length, 1);
    assert.equal(body[0].id, '101');

    const badRes = await fetch(`${baseUrl}/api/issues?role=INVALID_ROLE`);
    assert.equal(badRes.status, 400);
  });

  it('GET /api/issues/:id handles found and missing issues', async () => {
    Issue.findById = async (id) => (id === 'found-id' ? makeIssueDoc({ id: 'found-id' }) : null);

    const found = await fetch(`${baseUrl}/api/issues/found-id`);
    assert.equal(found.status, 200);
    assert.equal((await found.json()).id, 'found-id');

    const missing = await fetch(`${baseUrl}/api/issues/missing-id`);
    assert.equal(missing.status, 404);
  });

  it('POST /api/issues creates issue and records notification', async () => {
    Issue.prototype.save = async function save() {
      return this;
    };

    const form = new FormData();
    form.append('type', 'Garbage');
    form.append('description', 'Overflowing bin');
    form.append('location', 'Sector 10');

    const res = await fetch(`${baseUrl}/api/issues`, { method: 'POST', body: form });
    assert.equal(res.status, 201);
    const created = await res.json();
    assert.ok(created.id);
    assert.equal(created.type, 'Garbage');

    const notifRes = await fetch(`${baseUrl}/api/notifications`);
    assert.equal(notifRes.status, 200);
    const notifs = await notifRes.json();
    assert.ok(notifs.some((n) => n.message.includes(created.id)));
  });

  it('PATCH /api/issues/:id/assign enforces authentication and ADMIN role', async () => {
    const issue = makeIssueDoc({ id: 'assign-1' });
    Issue.findById = async () => issue;

    const unauth = await fetch(`${baseUrl}/api/issues/assign-1/assign`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'BBMP' }),
    });
    assert.equal(unauth.status, 401);

    const userToken = jwt.sign({ id: 'u1', role: 'USER', name: 'Citizen' }, JWT_SECRET);
    const forbidden = await fetch(`${baseUrl}/api/issues/assign-1/assign`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({ role: 'BBMP' }),
    });
    assert.equal(forbidden.status, 403);

    const adminToken = jwt.sign({ id: 'a1', role: 'ADMIN', name: 'Admin' }, JWT_SECRET);
    const ok = await fetch(`${baseUrl}/api/issues/assign-1/assign`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ role: 'BBMP' }),
    });
    assert.equal(ok.status, 200);
    const updated = await ok.json();
    assert.equal(updated.assignedTo, 'BBMP');
    assert.equal(updated.status, 'Assigned');
  });

  it('PATCH /api/issues/:id/status allows ADMIN or matching assigned department', async () => {
    const issue = makeIssueDoc({ id: 'status-1', assignedTo: 'BBMP' });
    Issue.findById = async () => issue;

    const otherDeptToken = jwt.sign({ id: 'm2', role: 'BWSSB', name: 'Water' }, JWT_SECRET);
    const forbidden = await fetch(`${baseUrl}/api/issues/status-1/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${otherDeptToken}`,
      },
      body: JSON.stringify({ status: 'In Progress' }),
    });
    assert.equal(forbidden.status, 403);

    const bbmpToken = jwt.sign({ id: 'm1', role: 'BBMP', name: 'Roads' }, JWT_SECRET);
    const ok = await fetch(`${baseUrl}/api/issues/status-1/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bbmpToken}`,
      },
      body: JSON.stringify({ status: 'In Progress' }),
    });
    assert.equal(ok.status, 200);
    const updated = await ok.json();
    assert.equal(updated.status, 'In Progress');
  });

  it('POST /api/auth/signup and /login validate inputs, issue tokens, and enforce rate limit', async () => {
    User.findOne = async () => null;
    User.prototype.save = async function save() {
      return this;
    };

    const badSignup = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Ada', email: { $ne: '' }, password: 'secret' }),
    });
    assert.equal(badSignup.status, 400);

    const goodSignup = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Ada', email: 'ada@civictrack.ai', password: 'secret' }),
    });
    assert.equal(goodSignup.status, 201);
    const signupBody = await goodSignup.json();
    assert.ok(signupBody.token);
    assert.equal(signupBody.user.email, 'ada@civictrack.ai');

    User.findOne = async () => {
      const u = new User({ name: 'Ada', email: 'ada@civictrack.ai', password: 'hash', role: 'USER' });
      u.comparePassword = async (candidate) => candidate === 'secret';
      return u;
    };

    const goodLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'ada@civictrack.ai', password: 'secret' }),
    });
    assert.equal(goodLogin.status, 200);
    assert.ok((await goodLogin.json()).token);

    // Exhaust authLimiter (10 requests per 15 min) -> 11th request returns 429
    let lastStatus = 200;
    for (let i = 0; i < 9; i++) {
      const r = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'ada@civictrack.ai', password: 'wrong' }),
      });
      lastStatus = r.status;
    }
    assert.equal(lastStatus, 429);
  });
});
