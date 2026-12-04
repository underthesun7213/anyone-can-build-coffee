// UI strings in English and Japanese (PRD v0.6 §10), translated by the founder.

import type { Lang } from '../lib/codes.ts';

export const STRINGS = {
  siteName: { en: 'Coffee Finder Japan (working name)', ja: 'コーヒーファインダー（仮）' },
  tagline: {
    en: 'Does this cafe make espresso on a machine — semi-automatic or fully automatic?',
    ja: 'このカフェはエスプレッソマシンで淹れている？ セミオート？ 全自動？',
  },
  listTitle: { en: 'Cafes', ja: 'カフェ一覧' },
  cafeCount: { en: '{n} cafes', ja: '{n}件' },
  espresso: { en: 'Espresso', ja: 'エスプレッソ' },
  otherMethods: { en: 'Other methods', ja: 'その他の淹れ方' },
  station: { en: 'Station', ja: '最寄り駅' },
  address: { en: 'Address', ja: '住所' },
  chainStore: { en: 'Chain store — information is for the chain as a whole', ja: 'チェーン店 — チェーン全体の情報です' },
  website: { en: 'Website', ja: 'ウェブサイト' },
  directions: { en: 'Directions', ja: '道順' },
  backToList: { en: 'Back to the list', ja: '一覧に戻る' },
  switchTo: { en: '日本語', ja: 'English' },
  dataUpdated: { en: 'Data last updated {date}', ja: 'データ更新日 {date}' },
  sampleNotice: {
    en: 'Sample data — not real cafes yet.',
    ja: 'サンプルデータです。実在のカフェではありません。',
  },
  notFoundTitle: { en: 'Page not found', ja: 'ページが見つかりません' },
  // List page (docs/plans/04-ui.md)
  area: { en: 'Shibuya · Omotesando · Harajuku', ja: '渋谷・表参道・原宿' },
  headlineBefore: { en: 'Find your ', ja: '' },
  headlineEm: { en: 'real', ja: '' },
  headlineAfter: { en: ' espresso.', ja: '本当のエスプレッソを。' },
  introNote: { en: 'Machine type first, not star ratings.', ja: '星の数ではなく、マシンの種類で。' },
  sortLabel: { en: 'Sort cafes', ja: '並び順' },
  nearMe: { en: 'Near me', ja: '近い順' },
  byStation: { en: 'By station', ja: '駅順' },
  filter: { en: 'Filter', ja: '絞り込み' },
  sortedByStation: { en: 'Sorted by station', ja: '駅順に並んでいます' },
  locating: { en: 'Finding where you are…', ja: '現在地を確認しています…' },
  nearby: { en: 'Nearest first', ja: '近い順に並んでいます' },
  locationOff: {
    en: 'Location is off. Showing cafes by station.',
    ja: '位置情報がオフです。駅順で表示しています。',
  },
  noneNearby: {
    en: 'No cafes within 1.5 km. Showing the nearest ones.',
    ja: '1.5 km以内にカフェがありません。近い順に表示しています。',
  },
  filterTitle: { en: 'Filter cafes', ja: 'カフェを絞り込む' },
  espressoSetup: { en: 'Espresso', ja: 'エスプレッソ' },
  filterAll: { en: 'All', ja: 'すべて' },
  filterAny: { en: 'Any machine', ja: 'マシンあり' },
  filterSemi: { en: 'Semi-automatic', ja: 'セミオート' },
  moreMethods: { en: 'Also brews', ja: 'その他の淹れ方' },
  showCafes: { en: 'Show {n} cafes', ja: '{n}件を表示' },
  clearFilters: { en: 'Clear filters', ja: '絞り込みを解除' },
  close: { en: 'Close', ja: '閉じる' },
  noMatch: { en: 'No cafes match these filters.', ja: '条件に合うカフェがありません。' },
  // Cafe page
  espressoStatus: { en: 'Espresso status', ja: 'エスプレッソの設備' },
  sourceChecked: { en: '{source} · checked {date}', ja: '{source}・{date}確認' },
  howTheyBrew: { en: 'How they brew', ja: '淹れ方' },
  findThem: { en: 'Find them', ja: '場所' },
  mapLabel: { en: 'Map of the cafes', ja: 'カフェの地図' },
  mapLoading: { en: 'Loading the map…', ja: '地図を読み込み中…' },
  mapFailed: {
    en: 'The map could not load. The list below still works.',
    ja: '地図を読み込めませんでした。下の一覧はそのまま使えます。',
  },
  details: { en: 'Details', ja: '詳しく見る' },
  mapHintTouch: { en: 'Use two fingers to move the map', ja: '地図は2本指で動かせます' },
  mapHintWheel: { en: 'Hold Ctrl and scroll to zoom the map', ja: 'Ctrlを押しながらスクロールで拡大・縮小' },
  mapHintWheelMac: { en: 'Hold ⌘ and scroll to zoom the map', ja: '⌘を押しながらスクロールで拡大・縮小' },
  mapMoveToggle: { en: 'Move map', ja: '地図を動かす' },
  mapKeyboardHelp: {
    en: 'Map: use the arrow keys to move it and + or − to zoom. Tab moves between cafes; Enter opens one.',
    ja: '地図：矢印キーで移動、＋/−で拡大・縮小。Tabでカフェを選び、Enterで開きます。',
  },
} satisfies Record<string, Record<Lang, string>>;

export type StringKey = keyof typeof STRINGS;

export function t(lang: Lang, key: StringKey, vars: Record<string, string | number> = {}): string {
  let s: string = STRINGS[key][lang];
  for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}
