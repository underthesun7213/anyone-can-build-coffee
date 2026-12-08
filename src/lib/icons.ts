// Espresso status icons and short labels (docs/plans/02-design.md §2.3), shared by the
// badges and the map markers (docs/plans/03-map.md). Icons are decorative: aria-hidden.

import type { Lang } from './codes.ts';

// Plan 08: the badge answers one question, "is there an espresso machine?". Semi- and
// fully automatic are a detail on the cafe page (MACHINE_DETAIL), not a badge.
export type EspressoStatus = 'espresso_machine' | 'espresso_none';
export const ESPRESSO_STATUSES: readonly EspressoStatus[] = ['espresso_machine', 'espresso_none'];

export const STATUS_SHORT: Record<EspressoStatus, Record<Lang, string>> = {
  espresso_machine: { en: 'Espresso machine', ja: 'エスプレッソマシンあり' },
  espresso_none: { en: 'No espresso machine', ja: 'エスプレッソマシンなし' },
};

/** The machine type, shown under the badge on a cafe page when a source names it. */
export const MACHINE_DETAIL: Record<'espresso_semi' | 'espresso_auto', Record<Lang, string>> = {
  espresso_semi: { en: 'Semi-automatic (pulled by the barista)', ja: 'セミオート（バリスタが抽出）' },
  espresso_auto: { en: 'Fully automatic (push-button)', ja: '全自動（ボタン式）' },
};

export const ICON_NAME: Record<EspressoStatus, string> = {
  espresso_machine: 'portafilter',
  espresso_none: 'dripper',
};

const ICON_BODY: Record<EspressoStatus, string> = {
  espresso_machine:
    '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M1.5 4.5h8v1.5a4 4 0 0 1-8 0z"/><path d="M9.5 5.5h5"/><path d="M4 12.5v1.5M7 12.5v1.5"/></g>',
  espresso_none:
    '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M2.5 3h11l-4 6h-3z"/><path d="M8 11.5v.5M8 14v.5"/></g>',
};

/** The status icon as an SVG string, hidden from screen readers. */
export function iconSvg(status: EspressoStatus, size = 16, className = 'badge-icon'): string {
  return (
    `<svg class="${className}" data-icon="${ICON_NAME[status]}" aria-hidden="true" focusable="false" ` +
    `viewBox="0 0 16 16" width="${size}" height="${size}">${ICON_BODY[status]}</svg>`
  );
}
