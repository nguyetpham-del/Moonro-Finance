import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PHILOSOPHY_PRINCIPLES,
  buildHomeUrl,
  buildPhilosophyMarkdown,
  buildPhilosophyShareUrl,
  isPhilosophyOnlyView,
} from './philosophyPrinciples';

test('contains default organic growth and 10-30% leverage principles', () => {
  assert.equal(PHILOSOPHY_PRINCIPLES.length, 2);
  assert.equal(PHILOSOPHY_PRINCIPLES[0].code, '01');
  assert.equal(PHILOSOPHY_PRINCIPLES[1].code, '02');
  assert.equal(PHILOSOPHY_PRINCIPLES[1].metricValue, '10–30%');
});

test('detects share-only query param and builds clean share/home URLs', () => {
  assert.equal(isPhilosophyOnlyView('?view=phuong-huong'), true);
  assert.equal(isPhilosophyOnlyView('?view=other'), false);
  assert.equal(isPhilosophyOnlyView(''), false);

  assert.equal(
    buildPhilosophyShareUrl('https://moonrofinance.com/#dinh-gia'),
    'https://moonrofinance.com/?view=phuong-huong',
  );
  assert.equal(
    buildHomeUrl('https://moonrofinance.com/?view=phuong-huong#top'),
    'https://moonrofinance.com/',
  );
});

test('exports readable markdown including both principles and metric', () => {
  const md = buildPhilosophyMarkdown(PHILOSOPHY_PRINCIPLES);
  assert.ok(md.includes('Phương hướng phát triển của chúng tôi'));
  assert.ok(md.includes('01. Mở rộng từ nội lực thực chất của con người'));
  assert.ok(md.includes('02. Kỷ luật đòn bẩy ngân hàng'));
  assert.ok(md.includes('10–30%'));
});
