const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const { TextEncoder } = require('node:util');

const apiSource = fs.readFileSync(
  path.join(__dirname, '..', 'js', 'api.js'),
  'utf8'
);
const authSource = fs.readFileSync(
  path.join(__dirname, '..', 'js', 'auth.js'),
  'utf8'
);

function createApiContext(apiUrl, demoAdminEmail = '') {
  const localValues = new Map();
  const sessionValues = new Map();
  const makeStorage = (values) => ({
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key)
  });
  const context = {
    window: {
      CARDIFY_API_URL: apiUrl,
      CARDIFY_DEMO_ADMIN_EMAIL: demoAdminEmail,
      crypto: webcrypto
    },
    localStorage: makeStorage(localValues),
    sessionStorage: makeStorage(sessionValues),
    TextEncoder,
    getTemplateById: () => null,
    TEMPLATES: [{ layout: 'standard', colors: {}, font: 'Inter' }],
    getCurrentUser: () => ({ email: 'test@example.com' }),
    DEFAULT_QR: {}
  };
  context.readJSON = (storage, key, fallback) => {
    try {
      const value = storage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  };
  context.writeJSON = (storage, key, value) => {
    storage.setItem(key, JSON.stringify(value));
  };
  vm.createContext(context);
  vm.runInContext(apiSource, context);
  return context;
}

test('API base URL removes trailing slash before adding API prefix', () => {
  const context = createApiContext('https://api.example.com/');
  assert.equal(vm.runInContext('API_BASE_URL', context), 'https://api.example.com/api');
});

test('backend card social links become trimmed individual links', () => {
  const context = createApiContext('https://api.example.com');
  const card = vm.runInContext(
    'toFrontendCard({ id: 1, social_media_link: " https://one.example \\n\\n @second " })',
    context
  );
  assert.deepEqual(Array.from(card.socials), ['https://one.example', '@second']);
});

test('auth script loads after API script without a global binding collision', () => {
  const context = createApiContext('https://api.example.com');
  vm.runInContext(authSource, context);
  assert.equal(vm.runInContext('typeof getCurrentUser', context), 'function');
});

test('local demo registration and sign-in work without an API server', async () => {
  const context = createApiContext('http://localhost:4000');
  vm.runInContext(authSource, context);

  await vm.runInContext(
    'registerUser("Demo User", " Demo@Example.com ", "secret123")',
    context
  );
  assert.equal(
    vm.runInContext('getCurrentUser().email', context),
    'demo@example.com'
  );
  const storedUsers = JSON.parse(context.localStorage.getItem('cardify:users'));
  assert.equal(storedUsers[0].password, undefined);
  assert.ok(storedUsers[0].passwordHash);

  vm.runInContext('logoutUser()', context);
  await vm.runInContext(
    'loginUser("DEMO@example.com", "secret123")',
    context
  );
  assert.equal(
    vm.runInContext('getCurrentUser().email', context),
    'demo@example.com'
  );
  await assert.rejects(
    vm.runInContext('loginUser("demo@example.com", "wrong-pass")', context),
    /Wrong email or password/
  );
});

test('configured local demo admin email gets admin-only UI role', async () => {
  const context = createApiContext(
    'http://localhost:4000',
    'admin@example.com'
  );
  vm.runInContext(authSource, context);

  await vm.runInContext(
    'registerUser("Demo Admin", "ADMIN@example.com", "secret123")',
    context
  );
  assert.equal(vm.runInContext('getCurrentUser().role', context), 'admin');
  const users = JSON.parse(context.localStorage.getItem('cardify:users'));
  assert.equal(users[0].role, 'admin');
});
