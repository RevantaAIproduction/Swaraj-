import test from 'node:test';
import assert from 'node:assert/strict';
import { translateText } from '../public/language.js';

test('English and Telugu labels retain model numbers and whitespace', () => {
  assert.equal(translateText('Explore Tractors','en'),'Explore Tractors');
  assert.match(translateText('Explore Tractors','te'),/ట్రాక్టర్/);
  assert.match(translateText('  Swaraj 744 FE  ','te'),/^  స్వరాజ్ 744 ఎఫ్‌ఈ  $/);
  assert.equal(translateText('How can I help you?','te'),'నేను మీకు ఎలా సహాయపడగలను?');
  assert.equal(translateText('Enquiry for','te'),'దేని గురించి విచారణ');
  assert.match(translateText('Swaraj Target 630 4WD','te'),/^స్వరాజ్ టార్గెట్/);
  assert.match(translateText('Swaraj Target 630 4WD','te'),/4డబ్ల్యూడీ$/);
  assert.equal(translateText('Lightweight Compact Tractors','te'),'తేలికపాటి కాంపాక్ట్ ట్రాక్టర్లు');
  assert.equal(translateText('8200 Combine Harvester','te'),'8200 కంబైన్ హార్వెస్టర్');
  assert.match(translateText('Swaraj collection / 01','te'),/01/);
  assert.match(translateText('Heavy cultivation, rotavation and agricultural haulage.','te'),/వ్యవసాయ/);
  assert.equal(translateText('Unrecognized content','te'),'Unrecognized content');
});
