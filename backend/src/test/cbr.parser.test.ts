import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCbrXml } from '../modules/currency/cbr.parser.js';

test('parseCbrXml parses minimal xml', () => {
  const xml = `<?xml version="1.0" encoding="windows-1251"?>
<ValCurs Date="15.12.2025" name="Foreign Currency Market">
  <Valute ID="R01235">
    <CharCode>USD</CharCode>
    <Nominal>1</Nominal>
    <Name>Доллар США</Name>
    <Value>79,7296</Value>
  </Valute>
</ValCurs>`;

  const out = parseCbrXml(xml, ['USD', 'EUR']);
  assert.equal(out.publishedDateStr, '15.12.2025');
  assert.equal(out.rates.USD, 79.7296);
  assert.equal(out.rates.EUR, null);
});
