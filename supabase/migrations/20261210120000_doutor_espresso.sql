-- Doutor Coffee Shop: "no espresso machine" -> "espresso machine" (2026-12-10, founder decision; PRD §21).
-- The official menu lists エスプレッソコーヒー (S/M), and the chain's own page says it uses espresso
-- machines with a nozzle changed for finer milk foam. Some stores don't serve espresso, and the
-- official site doesn't say which, so that goes in the chain note, shown under the badge.
-- The machine type isn't named, so the code is espresso_machine.

update public.chains
set note_en = 'Espresso is on the official menu, and the chain makes its lattes with espresso machines. Some stores don''t serve espresso: there, mochas use strong coffee and lattes may be café au lait (drip coffee and milk). The official site doesn''t say which stores. "American coffee" on the menu is a lighter coffee, not an Americano made from espresso. Main coffee is machine drip.',
    note_ja = '公式メニューにエスプレッソがあり、ラテもエスプレッソマシンで作る。ただし一部の店舗にはエスプレッソがなく、カフェ・モカは濃いコーヒー、ラテはカフェ・オレ（ドリップ＋ミルク）の場合がある。どの店舗かは公式サイトに書かれていない。メニューの「アメリカンコーヒー」は軽めのコーヒーで、エスプレッソのアメリカーノではない。メインはマシンドリップ。',
    checked_at = '2026-12-10'
where id = 'doutor';

-- "No machine" can't sit next to a machine status (check_method_rules), so remove it first.
delete from public.methods where chain_id = 'doutor' and method = 'espresso_none';

insert into public.methods (cafe_id, chain_id, method, source_type, source_url, source_url_2, checked_at)
values (null, 'doutor', 'espresso_machine', 'cafe_site',
        'https://www.doutor.co.jp/dcs/menu/detail/20110907154201.html',
        'https://www.doutor.co.jp/dcs/taste/steam.html',
        '2026-12-10');
