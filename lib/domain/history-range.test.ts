import assert from 'node:assert/strict';
import { test } from 'node:test';

import { resolveHistoryRange } from './history-range';

const today = '2027-03-15';

test('presets count back from today and leave the end open', () => {
  assert.deepEqual(resolveHistoryRange({}, today), { range: '30', from: '2027-02-13' });
  assert.deepEqual(resolveHistoryRange({ range: '90' }, today), { range: '90', from: '2026-12-15' });
  assert.deepEqual(resolveHistoryRange({ range: '365' }, today), { range: '365', from: '2026-03-15' });
});

test('an unknown range, including an old "all" link, falls back to 30 days', () => {
  for (const range of ['all', 'abc', '7', ['90', '365']]) {
    assert.deepEqual(resolveHistoryRange({ range }, today), { range: '30', from: '2027-02-13' });
  }
});

test('a date range uses both picked days', () => {
  assert.deepEqual(
    resolveHistoryRange({ range: 'custom', from: '2027-01-01', to: '2027-01-31' }, today),
    { range: 'custom', from: '2027-01-01', to: '2027-01-31' },
  );
});

test('a backwards date range is read the other way round', () => {
  assert.deepEqual(
    resolveHistoryRange({ range: 'custom', from: '2027-01-31', to: '2027-01-01' }, today),
    { range: 'custom', from: '2027-01-01', to: '2027-01-31' },
  );
});

test('a missing or half typed day leaves that side open', () => {
  assert.deepEqual(resolveHistoryRange({ range: 'custom', from: '0202-01-01', to: '' }, today), {
    range: 'custom',
    from: undefined,
    to: undefined,
  });
  assert.deepEqual(resolveHistoryRange({ range: 'custom', to: '2027-02-01' }, today), {
    range: 'custom',
    from: undefined,
    to: '2027-02-01',
  });
});
