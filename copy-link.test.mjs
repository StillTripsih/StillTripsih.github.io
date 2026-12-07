import test from 'node:test';
import assert from 'node:assert/strict';
import { copyProjectLink } from './copy-link.mjs';

test('copies the exact project URL and confirms only after clipboard succeeds', async () => {
  let value;
  assert.equal(await copyProjectLink('https://stilltripsih.github.io/redline/', {writeText: async text => {value=text;}}), true);
  assert.equal(value, 'https://stilltripsih.github.io/redline/');
});
test('denied or unavailable clipboard returns false without pretending success', async () => {
  assert.equal(await copyProjectLink('https://example.com', undefined), false);
  assert.equal(await copyProjectLink('https://example.com', {writeText: async () => {throw Error('denied');}}), false);
});
