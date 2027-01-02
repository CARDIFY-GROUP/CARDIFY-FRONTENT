const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const apiSource = fs.readFileSync(
  path.join(__dirname, '..', 'js', 'api.js'),
  'utf8'
);
const authSource = fs.readFileSync(
  path.join(__dirname, '..', 'js', 'auth.js'),
  'utf8'
);

function createApiContext(apiUrl) {
  const context = {
    window: { CARDIFY_API_URL: apiUrl },
    localStorage: { getItem: () => null },
    getTemplateById: () => null,
    TEMPLATES: [{ layout: 'standard', colors: {}, font: 'Inter' }],
    getCurrentUser: () => ({ email: 'test@example.com' }),
    DEFAULT_QR: {}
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
