const request = require('supertest');
const app = require('../../app');

async function csrfFrom(agent, path) {
  const res = await agent.get(path);
  const match = res.text.match(/name="_csrf" value="([^"]+)"/);
  if (!match) throw new Error(`No _csrf field found on ${path} (status ${res.status})`);
  return match[1];
}

async function loginAs(email, password = 'test-password') {
  const agent = request.agent(app);
  const _csrf = await csrfFrom(agent, '/auth/login');
  const res = await agent.post('/auth/login').type('form').send({ _csrf, email, password });
  if (![302, 303].includes(res.status)) {
    throw new Error(`Login failed for ${email} (status ${res.status})`);
  }
  return agent;
}

module.exports = { csrfFrom, loginAs };
