# Launch-area cafe data: staged for review (2026-12-04)

This folder holds real cafe data for the launch area (PRD v0.7 §13): Shibuya, Omotesando and Meiji-jingumae (Harajuku). It is staged here for review. **It does not replace `data/`.** The four CSVs use the same columns as `data/*.csv`.

- `stations.csv`: the 3 stations, with coordinates from OpenStreetMap.
- `cafes.csv`: 5 independent cafes and 19 chain stores.
- `methods.csv`: the methods of the independent cafes, plus the two chain rows copied unchanged from `data/methods.csv`.
- `chains.csv`: copied unchanged from `data/chains.csv`. It is here so the folder validates on its own.

**Validation:** the project's own validator (`scripts/validate-data.ts`) was run on this folder and reports `Data OK: 0 errors, 0 warnings`. It was run from a scratch copy of `src/lib` and `scripts` with the installed `csv-parse` 6.2.1, because this worktree has no `node_modules`.

## Headline

The data is far short of the 25–30 independent cafes planned. I researched 36 open, coffee-focused independent candidates and could establish an espresso status from a readable page for only **5**. Most specialty cafes here clearly **serve** espresso. What I could not establish is **which kind of machine** makes it. The PRD needs that to choose between `espresso_semi` and `espresso_auto`, and no page I could read says it. This is the main result for PRD §14 test 2 (see the end of this report).

## Method

1. **Stations.** Railway-station nodes were looked up through Nominatim. The source column of each row names its OSM node.
2. **Candidates.** The public Overpass API was overloaded for most of the session: 502/504 errors on overpass-api.de, kumi, private.coffee and mail.ru. Candidates were therefore first gathered with a grid of bounded Nominatim searches for `cafe` (404 cafes in the bounding box of the three stations). A later Overpass query succeeded (419 cafes); it added 4 chain stores and no independent coffee shops. Both services were queried at about 1 request per second with the User-Agent "anyone-can-build-coffee research".
3. **Shortlist.** From the cafes within about 800 m of a station (straight-line distance), I kept the coffee-focused independents. Chains, tea, dessert, pancake, theme and animal cafes were dropped.
4. **Espresso status.** I used the cafe's own site and menu, then articles: Sprudge, Brian's Coffee Spot, Perfect Daily Grind, Time Out, fashionsnap, rurubu, enjoytokyo, Tabelog, Square Townsquare and others. Every `source_url` in `methods.csv` was opened during this research. Most were checked by subagents. I re-opened the main `source_url` of every espresso-status row myself.
5. **Coordinates.** All coordinates are OSM node or way positions (`coord_source = osm`, `osm_id` filled in). None come from Google.

**Assigned station** is the nearest station, as the build computes it.

## Status counts (independent cafes in `cafes.csv`)

| Status | Count | Cafes |
|---|---|---|
| `espresso_semi` | 4 | About Life Coffee Brewers Dogenzaka, Koffee Mameya, LATTEST Omotesando Espresso Bar, The Roastery by Nozy Coffee |
| `espresso_auto` | 0 | none |
| `espresso_none` | 1 | Meikyoku Kissa Lion |

All four `espresso_semi` cafes were **judged from a machine name** in an article:

| Cafe | Machine | Source |
|---|---|---|
| About Life Coffee Brewers Dogenzaka | La Marzocco Linea PB | Sprudge 2014; Perfect Daily Grind 2016 |
| Koffee Mameya | customised Synesso Hydra | Brian's Coffee Spot 2018 |
| LATTEST Omotesando Espresso Bar | Nuova Simonelli "espresso machine and its two grinders"; model not named | Brian's Coffee Spot 2018 |
| The Roastery by Nozy Coffee | 2 Group Synesso Hydra | Perfect Daily Grind 2016 |

Nuova Simonelli also makes fully automatic machines. "Semi" for LATTEST is inferred from the separate grinders.

Meikyoku Kissa Lion is `espresso_none` because the cafe's own hot and cold drink menu pages list coffee, milk coffee, tea and cocoa, with no espresso and no Americano. How its coffee is brewed is not stated, so it has no other method rows.

**Chain stores:** 19 in all. 7 are Tully's Coffee (6 Shibuya, 1 Omotesando Hills) and 12 are Doutor Coffee Shop (7 Shibuya, 2 Harajuku, 3 Aoyama). By nearest station: Shibuya 13, Omotesando 3, Meiji-jingumae 3.

## Per station

### Shibuya: 2 included

**Included**
- **About Life Coffee Brewers Dogenzaka:** `espresso_semi` and `hand_drip`. The ONIBUS COFFEE site lists the shop at 道玄坂1-19-8, so it is open. ONIBUS runs 7 shops in Japan, but the About Life brand has 2 shops, so it is treated as independent.
- **Meikyoku Kissa Lion (名曲喫茶ライオン):** `espresso_none`, from the cafe's own menu.

**Excluded: status unknown** (the cafe serves espresso, but no page says what kind of machine)
- **The Local:** Espresso and Americano are on its own menu. Brian's Coffee Spot (2017) mentions "the business end of the espresso machine" but no brand. Its other methods (V60/Kalita hand drip, "Quick Brew" bulk brew) are documented but were not recorded, because the cafe has no status. **2026-12-08: still left out (open status unclear).** Its own site still shows the menu at 渋谷2-10-15, but its newest date is a 2022 copyright and it has no news posts. No Tabelog listing was found. Wanderlog shows "Temporarily Closed" at a different address (神宮前5-30-3 2F), with a newest review from January 2023.
- **PELLS coffee & bar / PELLS coffee stand:** espresso drinks per a 2018 article, no machine named. Open status unclear; pells.jp failed with a TLS error. **2026-12-08: still left out (open status unclear).** pells.jp is now a parked domain, and pells.com redirects to a domain-for-sale page. No Tabelog listing and no page from 2023 or later were found.
- **Valley Park Stand** (MIYASHITA PARK): Americano on the menu (rurubu, updated 2026-05). The page shows only "a coffee machine", unnamed. **Added 2026-12-08 as `espresso_machine`** (third_party, rurubu). Open per Tabelog, with visits up to 2026-11.
- **虎へび珈琲** (Shibuya PARCO 3F): espresso from ¥400 (fashionsnap, 2023). No machine named. **Added 2026-12-08 as `espresso_machine`** (third_party, fashionsnap 2023). Open per Tabelog, with reviews up to 2026-12. PARCO announced a new Torahebi chocolate format (虎へび可可) for late March 2026. Whether it changed this shop is not known.
- **Coffeebar cocoti (Double Tall):** no machine or menu found; the menu page returned 404.

**Excluded: status unknown** (no espresso information at all, or the cafe is not coffee-focused)
- **Satei Hato (茶亭羽當):** hand drip. An article lists café au lait and cappuccino but no espresso or Americano. No full menu was found, so `espresso_none` could not be established.
- **Siphon Coffee Charmant:** siphon. No menu page found.
- **Uplight Coffee, Espresso D Works, Buy Me Stand:** cafe-restaurants; no machine information.
- **The Cream of the Crop Coffee** (Hikarie): possibly replaced. Its Tabelog ID now shows THE THEATRE COFFEE.

**Excluded: chain or not a cafe**
- **Streamer Coffee Company Shibuya:** chain, 21 shops (streamer.coffee/stores).
- **MORIVA COFFEE:** chain, "10数店舗" (Mynavi).
- **Zen-Kashoin:** a wagashi tearoom.
- **Keyfel and "Between by the Yomogi Stand":** no page found.

### Omotesando: 2 included

**Included**
- **Koffee Mameya:** `espresso_semi` and `hand_drip` (Kalita Wave). A takeaway bean shop.
- **LATTEST Omotesando Espresso Bar:** `espresso_semi` and `hand_drip` (pour-over on weekdays, per the 2018 source). It has 4 shops, so it is not a chain.

**Excluded: open status unclear**
- **Gramercy Coffee** (南青山3-7-2): had a La Marzocco Linea PB, with paper drip, French press and AeroPress (Square Townsquare, 2015). Its domain gramercycoffee.jp no longer resolves, and no page from 2023 or later was found. **Please check whether it is still open.** If it is, it can be added as `espresso_semi`.

**Excluded: status unknown**
- **HIGUMA Doughnuts × Coffee Wrights:** Americano and espresso drinks on the menu; no machine named. **Added 2026-12-08 as `espresso_machine`.** Source: third_party, middleclass.sg 2022, which lists an Americano at ¥470. It is still listed on coffee-wrights.jp, and Tabelog shows visits up to 2026-11. Coffee Wrights has 3 shops, but HIGUMA Doughnuts has about 5 or more, so check whether this shop should count as a chain store.
- **Latte Art Mania Tokyo:** a latte-only menu, so it might be `espresso_none` under PRD §5, but no full official menu was found. It is near Gaienmae, at about 760–800 m.
- **Little Pool Coffee, 珈琲舎 表参道, Friend in Hand, Number A, ON SUNDAYS:** no espresso or machine information. 珈琲舎 表参道 may be a brand of Giraud with other shops.
- **whyte:** a hair salon with a small café; not a coffee shop.

**Excluded: closed**
- **Onden Coffee (穏田珈琲):** Tabelog "閉店".
- **Tsuta Coffee (蔦珈琲店):** Time Out "(CLOSED)".
- **Nid Cafe:** Tabelog "permanently closed".
- **Toraya An Stand Kita-Aoyama:** closed 2025-08-31, per Toraya's own notice.

**Excluded: chain**
- **Bread, Espresso & (パンとエスプレッソと):** 78 shops in total, 38 under the bread brand.
- **SHOZO TOKYO STORE:** probably a chain; the shop count was not established.
- **Blue Bottle and Maruyama Coffee:** chains.

### Meiji-jingumae (Harajuku): 1 included

**Included**
- **The Roastery by Nozy Coffee:** `espresso_semi`, `french_press` (from its own site) and `hand_drip`. Its espresso, Americano and latte are confirmed by Time Out Japan.

**Excluded: status unknown** (the cafe serves espresso, but no machine is named)
- **Chop Coffee:** 2 shops. **2026-12-08: still left out (no readable menu).** Both shops are open per Tabelog. The Cat Street shop is 神宮前5-11-13, and the Omotesando roastery is 5-44-12. No menu that names espresso or an Americano was found on the cafe's own site, Tabelog or the articles. Espresso and Americano appear only in Tabelog review titles.
- **Double Tall Cafe Harajuku:** open per doubletall.com. **2026-12-08: left out as a chain.** Its own July 2026 menu (PDF) lists espresso and an Americano. But doubletall.com lists 4 own shops plus 6 franchise shops, so the brand is a chain under PRD (5 or more shops). It needs a `chains` row before its stores can be added.
- **No Free Coffee.** **Added 2026-12-08 as `espresso_machine`** (third_party, fashionsnap 2023 opening article: espresso ¥660). Open per Tabelog, with visits up to 2026-08. No official site was readable.
- **NOA Coffee:** espresso and "American coffee" are on its own menu. **Added 2026-12-08 as `espresso_machine`** (cafe_site, noacafe.jp/harajuku/menu). Only the espresso line was counted, because アメリカンコーヒー may be weak drip coffee, not an Americano. It has 4 shops, so it is not a chain.
- **Be A Good Neighbor Coffee Kiosk:** may have moved from 千駄ヶ谷3-51-6 to 5-6-7, which may be outside 800 m. **2026-12-08: still left out (no readable menu).** It has not moved: the official site lists the kiosk at 3-51-6 and a separate ROASTER stand at 5-6-7. No readable menu names espresso or an Americano. Uber Eats returned 403, and the Bento review returned 404.
- **the deck coffee & pie.** **Added 2026-12-08 as `espresso_machine` and `french_press`** (cafe_site, thedeckcoffeeandpie.com/coffee: espresso ¥360, French press +¥100). Open per Tabelog, with visits up to 2026-10. It is at 千駄ヶ谷3-53-17, about 665 m from Meiji-jingumae.

**Excluded: status unknown** (little information, or not coffee-focused)
- **sorama** (latte only on Tabelog), **Latte Pocket** (3D latte art), **Hiroman's Coffee** (soda), **Christie** (tea), **Good Town Doughnuts** (Tabelog suspended its listing).

**Excluded: no page found**
- **Shinya's Coffee and Ice Cream, Sedai, Adrian's Giving a Eeffoc.**

**Excluded: chain or closed**
- **Streamer Coffee Company Harajuku:** a La Marzocco Linea Classic is named on streamer.coffee/stores, but Streamer is a chain.
- **Verve Coffee Roasters:** the Omotesando shop closed in June 2022, and there is no Harajuku shop on the official list. Verve has 8 shops in Japan.
- **Sarutahiko "The Bridge", Human Made by Blue Bottle, Island Vintage Coffee:** chains.

## Facts that were hard to confirm

- **Machine type is the hard fact.** Most cafe sites and menus list espresso but never name the machine. The named machines all come from articles dated 2014–2018. The machine may have changed since; a re-check by visit or by owner correction would help.
- **Closures.** OSM still lists several closed cafes (Onden, Tsuta, Nid, Toraya An Stand, Verve Omotesando). Every OSM candidate needs a closure check.
- **Meikyoku Kissa Lion's menu** is served in Shift_JIS inside a frameset and decoded as mojibake. Coffee, milk coffee, cocoa and tea were readable. No item looked like espresso or Americano, but 2–3 lines were unreadable.
- **Chain store addresses** are taken from OSM address tags, not from the official store locators. Two stores have no street number in OSM:
  - `doutor-jingumae-1-chome`: the branch name is also not tagged.
  - `doutor-aoyama`
- **Chain store data quality:**
  - The stores were not checked against the official store locators, so some may have closed.
  - Two OSM Doutor nodes were dropped as duplicates (node 6413580685 and node 861115489).
  - One Doutor node near Gaienmae (node 2855390267) was dropped because its website tag points to a different shop ("SIGN Gaienmae").
- **English names:**
  - Meikyoku Kissa Lion is a romanisation; the cafe has no published English name.
  - The English branch names of chain stores are translations of the OSM Japanese branch names.
  - LATTEST's Japanese name (ラテスト) is from aumo, not the cafe's own site.

## Sites that blocked me

- **overpass-api.de and its mirrors:** 502/504 errors at capacity for most of the session.
- **brian-coffee-spot.com:** HTTP 429 at times. Retries worked.
- **savvytokyo.com:** Akamai bot page.
- **tokyocheapo.com:** 403.
- **home-barista.com:** 403.
- **ssl.tabelog.com:** DNS failure. tabelog.com worked.
- **Dead or broken official sites:**
  - about-life.coffee, moriva.co.jp and gramercycoffee.jp: DNS failure.
  - pells.jp: TLS error.
  - watarium.co.jp: TLS certificate mismatch.
  - chopcoffee.com/locations and doubletall.com/menu: 404.
- **Instagram:** not used. It is the main place where cafes show their machines, but it needs a login to read reliably.

## Suggested chain additions (not added)

These chains have stores in the launch area (seen in OSM) and 5 or more shops in Japan:

- **Starbucks:** several stores near all three stations.
- **Blue Bottle Coffee:** Aoyama; Human Made by Blue Bottle in Harajuku.
- **Sarutahiko Coffee:** The Bridge Harajuku, Shibuya.
- **Excelsior Caffé:** Doutor group; at least 4 in Shibuya. It is a separate brand from Doutor Coffee Shop, so it should not use `chain_id = doutor`.
- **Streamer Coffee Company:** 21 shops; Shibuya and Harajuku.
- **Bread, Espresso &:** Omotesando original.
- **Caffè Veloce, St. Marc Café, Café de Crié, Hoshino Coffee, Tsubakiya Café, Renoir, Coffee-kan (珈琲館), Miyama Coffee, Maruyama Coffee, MORIVA COFFEE, Ueshima Coffee (Real Drip Coffee No.12):** all in Shibuya.
- **Verve Coffee Roasters:** 8 shops in Japan, but none in the area now.

There is also a mismatch in the chain data. `data/methods.csv` on `main` records Doutor as `espresso_auto`, and that row is copied here unchanged. PRD v0.7 §5, and the `docs/ui-references` branch, record Doutor as `espresso_none` + `batch_brew`. Reconcile this before the data goes live.

## PRD §14 test 2 (uncertainty test)

**Candidates:** 36 open (or possibly open), coffee-focused independent cafes were researched within about 800 m of the three stations:

- Shibuya: 13
- Omotesando: 11
- Meiji-jingumae: 12

**How many had a status I could NOT find quickly:** **31 of 36 (86%).** For the ~30 core candidates the rate is the same or higher. Gramercy Coffee is counted as unknown because it may have closed. The PRD's 2-minute Google check was not timed exactly. Each cafe got up to about 6 page reads, which is well over 2 minutes, so the real "2-minute" unknown rate would be at least this high.

- 11 of the 31 clearly serve espresso or Americano, but the machine type is not stated anywhere I could read.
- The rest have no espresso information, or not enough of it.

This passes the go rule threshold (at least 20% unclear) by a wide margin.

**Does more than about 80% share one status?**

- Among the 5 cafes with an established status, 4 (80%) are `espresso_semi`. That sample is too small to decide anything.
- A broader rough reading of the same 36: at least 16 clearly serve espresso (the 4 semi + 11 unknown-machine + Gramercy). Only 1 cafe (Lion) is established as having none. Several kissaten (Hato, Charmant) and latte-only shops may be none but could not be confirmed.

So the reviewers' guess looks likely: most specialty cafes here **have** a machine. The open question in this area is **semi vs fully automatic**, and that is exactly the fact the web rarely states.

This points to the PRD §14 option: "making semi vs fully automatic the main filter". It also suggests the data has to come from visits or owner corrections more than from web pages. That conflicts with PRD v0.7, which dropped the `visit` source.
