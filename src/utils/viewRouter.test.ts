import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAppViewUrl, getAppViewFromSearch } from './viewRouter';

test('parses app view modes from URL query string', () => {
  assert.equal(getAppViewFromSearch(''), 'home');
  assert.equal(getAppViewFromSearch('?view=unknown'), 'home');
  assert.equal(getAppViewFromSearch('?view=phuong-huong'), 'philosophy');
  assert.equal(getAppViewFromSearch('?view=cong-cu'), 'tools');
});

test('builds clean view URLs preserving optional hash', () => {
  assert.equal(
    buildAppViewUrl('https://moonrofinance.com/?view=cong-cu#dinh-gia', 'home'),
    'https://moonrofinance.com/',
  );
  assert.equal(
    buildAppViewUrl('https://moonrofinance.com/#bao-cao', 'philosophy'),
    'https://moonrofinance.com/?view=phuong-huong',
  );
  assert.equal(
    buildAppViewUrl('https://moonrofinance.com/', 'tools', 'dinh-gia'),
    'https://moonrofinance.com/?view=cong-cu#dinh-gia',
  );
});
