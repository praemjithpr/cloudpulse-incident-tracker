const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const express = require('express');
const { notFound, errorHandler } = require('../src/middleware/errorMiddleware');

// Lightweight app instance for middleware & health route unit tests
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'cloudpulse-api' });
  });
  app.get('/api/test-cast-error', (req, res, next) => {
    const err = new Error('Cast to ObjectId failed');
    err.name = 'CastError';
    err.path = '_id';
    err.value = 'invalid-id';
    next(err);
  });
  app.use(notFound);
  app.use(errorHandler);
  return app;
};

const request = (server, method, path) =>
  new Promise((resolve, reject) => {
    const addr = server.address();
    const req = http.request(
      { hostname: '127.0.0.1', port: addr.port, path, method },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });

test('GET /api/health returns 200 ok', async () => {
  const app = createTestApp();
  const server = app.listen(0);
  try {
    const res = await request(server, 'GET', '/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'cloudpulse-api');
  } finally {
    server.close();
  }
});

test('Unknown route returns 404 JSON', async () => {
  const app = createTestApp();
  const server = app.listen(0);
  try {
    const res = await request(server, 'GET', '/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Route not found/);
  } finally {
    server.close();
  }
});

test('CastError is formatted as 400 Bad Request', async () => {
  const app = createTestApp();
  const server = app.listen(0);
  try {
    const res = await request(server, 'GET', '/api/test-cast-error');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /Invalid _id/);
  } finally {
    server.close();
  }
});
