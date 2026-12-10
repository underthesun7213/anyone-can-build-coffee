-- Lawson, FamilyMart and 7-Eleven as chains (2026-12-10, founder decision; PRD §21 decision 5).
-- Rule: what counts is espresso-based coffee (espresso, Americano, lungo), whatever the menu calls it.
-- An item named "espresso" or "Americano" is not needed. Checked on each chain's official site, 2026-12-10.
-- Chain-level only: no store rows are added.

insert into public.chains (id, name_en, name_ja, site_url, note_en, note_ja, checked_at) values
  ('lawson', 'Lawson (MACHI café)', 'ローソン（マチカフェ）', 'https://www.lawson.co.jp/',
   'Coffee and lattes are made on espresso machines. The menu calls the black coffee just "coffee"; there is no item named espresso or Americano.',
   'コーヒーもラテもエスプレッソマシンで抽出。ブラックはメニュー上「コーヒー」で、エスプレッソやアメリカーノという名前の商品はない。',
   '2026-12-10'),
  ('familymart', 'FamilyMart (FAMIMA CAFÉ)', 'ファミリーマート（FAMIMA CAFÉ）', 'https://www.family.co.jp/',
   'Coffee and lattes come from a drip machine (new machine rolled out in 2026). No espresso or Americano.',
   'コーヒーもラテもドリップ式マシン（2026年導入の新型）。エスプレッソやアメリカーノはない。',
   '2026-12-10'),
  ('seven-eleven', '7-Eleven (SEVEN CAFÉ)', 'セブン‐イレブン（セブンカフェ）', 'https://www.sej.co.jp/',
   'Coffee and lattes are drip coffee. No espresso or Americano.',
   'コーヒーもラテもドリップコーヒー。エスプレッソやアメリカーノはない。',
   '2026-12-10');

insert into public.methods (cafe_id, chain_id, method, source_type, source_url, source_url_2, checked_at) values
  (null, 'lawson', 'espresso_machine', 'cafe_site',
   'https://www.lawson.co.jp/company/activity/machicafe/',
   'https://www.lawson.co.jp/recommend/original/coffee/index.html', '2026-12-10'),
  (null, 'familymart', 'espresso_none', 'cafe_site',
   'https://www.family.co.jp/familymart-stories/interview/interview32.html',
   'https://www.family.co.jp/goods/cafe.html', '2026-12-10'),
  (null, 'seven-eleven', 'espresso_none', 'cafe_site',
   'https://www.sej.co.jp/products/sevencafe/cafelatte.html',
   'https://www.sej.co.jp/products/a/sevencafe/', '2026-12-10');
