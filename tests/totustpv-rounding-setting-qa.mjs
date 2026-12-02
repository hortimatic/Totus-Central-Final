import assert from 'node:assert/strict';
import test from 'node:test';
import {stockPolicy, stockPolicyFromForm, stockPolicyHtml} from '../src/totustpv/stock-policy.js';

test('Central saves explicitly disabled rounding tolerance and shows it unchecked after reading it back', () => {
  const submitted = stockPolicyFromForm(new FormData(), {central: true});
  assert.equal(submitted.allowRoundingTolerance, false);
  const readBack = stockPolicy(JSON.parse(JSON.stringify(submitted)));
  assert.match(stockPolicyHtml(readBack, true, {central: true}), /name="allowRoundingTolerance"\s*>/);

  const checked = new FormData();
  checked.set('allowRoundingTolerance', 'on');
  assert.equal(stockPolicyFromForm(checked, {central: true}).allowRoundingTolerance, true);
  assert.equal(Object.hasOwn(stockPolicyFromForm(new FormData()), 'allowRoundingTolerance'), false);
});
