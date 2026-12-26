const request = require('supertest');
const app = require('../app');
const db = require('../config/database');
const { csrfFrom, loginAs } = require('./helpers/session');

afterAll(async () => {
  await db.end();
});

describe('public routes', () => {
  it('GET /health reports ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('anonymous access', () => {
  it('redirects an anonymous user away from /requests', async () => {
    const res = await request(app).get('/requests').redirects(0);
    expect([302, 303]).toContain(res.status);
    expect(res.headers.location).toBe('/auth/login');
  });
});

describe('POST /requests as student s1', () => {
  let s1;
  beforeAll(async () => {
    s1 = await loginAs('s1@my.cspc.edu.ph');
  });

  it('rejects an invalid purpose with 422 and keeps what was typed', async () => {
    const _csrf = await csrfFrom(s1, '/requests');
    const res = await s1.post('/requests/submit').type('form').send({
      _csrf,
      equipment_id: '1',
      quantity: '1',
      purpose: 'abc',
      borrow_datetime: '2026-12-27T08:00',
      return_datetime: '2026-12-28T17:00'
    });
    expect(res.status).toBe(422);
    expect(res.text).toContain('Purpose must be 5–500 characters.');
    expect(res.text).toContain('value="abc"');
  });

  it('redirects with 303 after a valid submission', async () => {
    const _csrf = await csrfFrom(s1, '/requests');
    const res = await s1.post('/requests/submit').type('form').send({
      _csrf,
      equipment_id: '1',
      quantity: '1',
      purpose: 'scholarship application',
      borrow_datetime: '2026-12-27T08:00',
      return_datetime: '2026-12-28T17:00'
    });
    expect(res.status).toBe(303);
    expect(res.headers.location).toBe('/requests');
  });

  it('refuses a POST without a CSRF token', async () => {
    const res = await s1.post('/requests/submit').type('form').send({
      equipment_id: '1',
      quantity: '1',
      purpose: 'scholarship application'
    });
    expect(res.status).toBe(403);
  });
});

describe('ownership and roles', () => {
  it('student s2 cannot read request 7, which belongs to s1', async () => {
    const s2 = await loginAs('s2@my.cspc.edu.ph');
    const res = await s2.get('/requests/7');
    expect(res.status).toBe(404);
    expect(res.text).not.toContain('scholarship application');
  });

  it('student s1 can read their own request 7', async () => {
    const s1 = await loginAs('s1@my.cspc.edu.ph');
    const res = await s1.get('/requests/7');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Borrowing Request #7');
  });

  it('a student is refused the reports page with 403', async () => {
    const s1 = await loginAs('s1@my.cspc.edu.ph');
    const res = await s1.get('/reports');
    expect(res.status).toBe(403);
  });

  it('admin can open the reports page', async () => {
    const staff = await loginAs('staff1@cspc.edu.ph');
    const res = await staff.get('/reports');
    expect(res.status).toBe(200);
  });

  it('a new student sees the empty state, not a blank table', async () => {
    const s3 = await loginAs('s3@my.cspc.edu.ph');
    const res = await s3.get('/requests');
    expect(res.status).toBe(200);
    expect(res.text).toContain('You have no borrowing requests yet.');
  });
});
