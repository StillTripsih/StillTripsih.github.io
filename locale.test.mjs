import test from 'node:test';
import assert from 'node:assert/strict';
import { dictionaries, resolveLanguage, LANGUAGE_KEY, readLanguagePreference, saveLanguagePreference } from './locales.mjs';

test('uses supported browser preferences and falls back to English', () => {
  assert.equal(resolveLanguage(null, ['de-DE','en-US']), 'de');
  assert.equal(resolveLanguage(null, ['ru-RU','uk-UA','en']), 'uk');
  assert.equal(resolveLanguage(null, ['th-TH']), 'th');
  assert.equal(resolveLanguage(null, ['fr-FR']), 'en');
  assert.equal(resolveLanguage(null, []), 'en');
});
test('manual language overrides browser and automatic clears the preference', () => {
  const values=new Map();
  const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  saveLanguagePreference(storage, 'uk');
  assert.equal(readLanguagePreference(storage), 'uk');
  assert.equal(resolveLanguage('uk', ['th']), 'uk');
  saveLanguagePreference(storage,'auto');
  assert.equal(readLanguagePreference(storage), null);
  assert.equal(values.has(LANGUAGE_KEY),false);
});
test('storage denial and corrupt preferences never prevent page opening', () => {
  const blocked={getItem(){throw Error('denied');},setItem(){throw Error('denied');},removeItem(){throw Error('denied');}};
  assert.equal(readLanguagePreference(blocked),null);
  assert.doesNotThrow(()=>saveLanguagePreference(blocked,'de'));
  assert.doesNotThrow(()=>saveLanguagePreference(blocked,'auto'));
  assert.equal(resolveLanguage('<script>', ['de']), 'de');
});
test('all four languages contain complete nonempty translations', () => {
  assert.deepEqual(Object.keys(dictionaries).sort(), ['de','en','th','uk']);
  const keys=Object.keys(dictionaries.en).sort();
  for(const dictionary of Object.values(dictionaries)) {
    assert.deepEqual(Object.keys(dictionary).sort(), keys);
    for(const text of Object.values(dictionary)) assert.ok(typeof text==='string' && text.trim());
  }
});
