import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deriveStatus, describeAction } from '../src/status.js';

const base = { online: true, errorLabels: [], powerOn: true, temp: 250, target: 250, reconnecting: false, syncing: false };

test('offline wins over everything but reconnecting', () => {
  assert.deepEqual(deriveStatus({ ...base, online: false, errorLabels: ['Fan'] }), { label: 'Offline', tone: '' });
});

test('one error names it, several are counted', () => {
  assert.deepEqual(deriveStatus({ ...base, errorLabels: ['Fan'] }), { label: 'Fan error', tone: 'bad' });
  assert.deepEqual(deriveStatus({ ...base, errorLabels: ['Fan', 'Auger'] }), { label: '2 errors', tone: 'bad' });
});

test('module off is neutral', () => {
  assert.deepEqual(deriveStatus({ ...base, powerOn: false }), { label: 'Module off', tone: '' });
});

test('heating, at temp and cooling use a 10 degree band', () => {
  assert.equal(deriveStatus({ ...base, temp: 239 }).label, 'Heating up');
  assert.equal(deriveStatus({ ...base, temp: 240 }).label, 'At temp');
  assert.equal(deriveStatus({ ...base, temp: 260 }).label, 'At temp');
  assert.equal(deriveStatus({ ...base, temp: 261 }).label, 'Cooling down');
});

test('missing readings fall back to Online', () => {
  assert.equal(deriveStatus({ ...base, temp: null }).label, 'Online');
});

test('reconnecting and syncing override the label', () => {
  assert.deepEqual(deriveStatus({ ...base, reconnecting: true }), { label: 'Reconnecting…', tone: '' });
  assert.equal(deriveStatus({ ...base, syncing: true }).label, 'Syncing…');
});

test('describeAction', () => {
  assert.equal(describeAction(false, 'heating', 'heat'), '--');
  assert.equal(describeAction(true, 'heating', 'heat'), 'Heating');
  assert.equal(describeAction(true, 'idle', 'heat'), 'Idle');
  assert.equal(describeAction(true, undefined, 'off'), 'off');
});
