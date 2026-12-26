
const request = require('supertest');
const app = require('../app');

describe('Application Tests', () => {
  it('should respond successfully to the health check', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok'
    });
  });

  it('should redirect the homepage to the login page', async () => {
    const response = await request(app)
      .get('/')
      .redirects(0);

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/auth/login');
  });

  it('should reject POST requests without a CSRF token', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({
        email: 'student@my.cspc.edu.ph',
        password: 'TestPass123!'
      });

    expect(response.status).toBe(403);
    expect(response.text).toContain('CSRF');
  });

  it('should reject POST requests with an invalid CSRF token', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({
        email: 'student@my.cspc.edu.ph',
        password: 'TestPass123!',
        _csrf: 'invalid-token'
      });

    expect(response.status).toBe(403);
    expect(response.text).toContain('CSRF');
  });

  it('should load the login page successfully', async () => {
    const response = await request(app).get('/auth/login');

    expect(response.status).toBe(200);
    expect(response.text).toContain('email');
  });

  it('should load the registration page successfully', async () => {
    const response = await request(app).get('/auth/register');

    expect(response.status).toBe(200);
  });

  it('should reject login with an incorrect password', async () => {
    const agent = request.agent(app);

    const page = await agent.get('/auth/login');
    const csrfToken = page.text.match(/name="_csrf" value="([^"]+)"/)?.[1];

    expect(csrfToken).toBeTruthy();

    const response = await agent
      .post('/auth/login')
      .type('form')
      .send({
        email: 'student@my.cspc.edu.ph',
        password: 'WrongPassword123!',
        _csrf: csrfToken
      });

    expect(response.status).toBe(401);
  });

  it('should log in successfully with valid credentials', async () => {
    const agent = request.agent(app);

    const page = await agent.get('/auth/login');
    const csrfToken = page.text.match(/name="_csrf" value="([^"]+)"/)?.[1];

    expect(csrfToken).toBeTruthy();

    const response = await agent
      .post('/auth/login')
      .type('form')
      .send({
        email: 'student@my.cspc.edu.ph',
        password: 'TestPass123!',
        _csrf: csrfToken
      });

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/dashboard');
  });

  it('should prevent anonymous users from accessing requests', async () => {
    const response = await request(app)
      .get('/requests')
      .redirects(0);

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe('/auth/login');
  });

  it('should reject borrowing requests with missing information', async () => {
    const agent = request.agent(app);

    // Log in as a test student
    const page = await agent.get('/auth/login');
    const csrfToken = page.text.match(/name="_csrf" value="([^"]+)"/)?.[1];

    expect(csrfToken).toBeTruthy();

    const loginResponse = await agent
      .post('/auth/login')
      .type('form')
      .send({
        email: 'student@my.cspc.edu.ph',
        password: 'TestPass123!',
        _csrf: csrfToken
      });

    expect(loginResponse.status).toBe(302);

    // Get CSRF token from authenticated requests page
    const requestsPage = await agent.get('/requests');
    const requestCsrfToken = requestsPage.text.match(/name="_csrf" value="([^"]+)"/)?.[1];

    expect(requestCsrfToken).toBeTruthy();

    // Submit an incomplete borrowing request
    const response = await agent
      .post('/requests/submit')
      .type('form')
      .send({
        equipment_id: '',
        quantity: '',
        purpose: '',
        borrow_datetime: '',
        return_datetime: '',
        _csrf: requestCsrfToken
      });

    expect(response.status).toBe(400);
    expect(response.text).toContain('valid schedule');
  });
});
