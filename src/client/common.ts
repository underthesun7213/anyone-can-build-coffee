// Shared helpers for the account pages' scripts (plan 05-accounts).

import type { Lang } from '../lib/codes.ts';
import { t as translate, type StringKey } from '../i18n/strings.ts';
import type { CafeIndexEntry } from '../lib/cafe-index.ts';
import { safeNext as safeNextPath } from '../lib/redirect.ts';

export const lang: Lang = document.documentElement.lang === 'ja' ? 'ja' : 'en';
export const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export function t(key: StringKey, vars?: Record<string, string | number>): string {
  return translate(lang, key, vars);
}

/** Path of a page in the current language, e.g. page('account/'). */
export function page(path: string): string {
  return `${BASE}${lang}/${path}`;
}

export function readCafeIndex(): CafeIndexEntry[] {
  const el = document.getElementById('cafe-index');
  return el ? (JSON.parse(el.textContent ?? '[]') as CafeIndexEntry[]) : [];
}

/** An element with text set safely (never innerHTML for data from the database). */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: { className?: string; text?: string; attrs?: Record<string, string> } = {},
  children: (Node | null)[] = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (props.className) node.className = props.className;
  if (props.text !== undefined) node.textContent = props.text;
  for (const [k, v] of Object.entries(props.attrs ?? {})) node.setAttribute(k, v);
  for (const c of children) if (c) node.append(c);
  return node;
}

/** A sign-in ?next= path on this site, or null (see src/lib/redirect.ts). */
export function safeNext(raw: string | null): string | null {
  return safeNextPath(raw, BASE);
}

/** Shows one [data-state] child of a container and hides the others. */
export function showState(container: HTMLElement, state: string) {
  container.dataset.state = state;
  container.querySelectorAll<HTMLElement>('[data-when]').forEach((node) => {
    node.hidden = !node.dataset.when!.split(' ').includes(state);
  });
}
