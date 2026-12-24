import { Children, cloneElement, isValidElement } from 'react';
import type { ReactElement, ReactNode } from 'react';

const NBSP = '\u00A0';
const NB_HYPHEN = '\u2011';
const WORD_JOINER = '\u2060';
const CJK_RE = /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F]/;
const MONTHS = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec';

const MIN_TAIL_WORDS = 3;
const MAX_TAIL_CHARS = 40;
const CJK_TAIL_CHARS = 6;

function isWordToken(token: string): boolean {
  return /[A-Za-z0-9\u00C0-\u024F]{2,}/.test(token);
}

function lockTail(tokens: string[]): string {
  return tokens.join(NBSP).replace(/([A-Za-z0-9])-([A-Za-z0-9])/g, `$1${NB_HYPHEN}$2`);
}

function glueLatinTail(text: string): string {
  const tokens = text.split(' ');
  if (tokens.length < 2) return lockTail(tokens);

  let words = 0;
  let tailLength = 0;
  let glueFrom = tokens.length - 1;

  for (let i = tokens.length - 1; i >= 0; i--) {
    const token = tokens[i];
    const extra = token.length + (i < tokens.length - 1 ? 1 : 0);
    if (i < tokens.length - 1 && tailLength + extra > MAX_TAIL_CHARS) break;
    tailLength += extra;
    glueFrom = i;
    if (isWordToken(token)) words++;
    if (words >= MIN_TAIL_WORDS) break;
  }

  const head = tokens.slice(0, glueFrom).join(' ');
  const tail = lockTail(tokens.slice(glueFrom));
  return head ? `${head} ${tail}` : tail;
}

function glueCjkTail(text: string): string {
  const chars = Array.from(text);
  let counted = 0;
  let start = chars.length;

  for (let i = chars.length - 1; i >= 0; i--) {
    start = i;
    if (chars[i].trim()) counted++;
    if (counted >= CJK_TAIL_CHARS) break;
  }

  const head = chars.slice(0, start).join('');
  const tail = chars
    .slice(start)
    .map((ch) => (ch === ' ' ? NBSP : ch))
    .join(WORD_JOINER);

  return head + tail;
}

/**
 * Prevent visually awkward line endings (one or two lone words/characters
 * on the last line) by gluing the tail of a text block together.
 */
export function noOrphans(input: string): string {
  if (!input) return input;

  const match = input.match(/^([\s\S]*?)(\s*)$/);
  const body = match ? match[1] : input;
  const trailing = match ? match[2] : '';
  if (!body.trim()) return input;

  let text = body
    .replace(new RegExp(`\\b(${MONTHS})\\.? (\\d{1,2}), (\\d{4})`, 'g'), `$1${NBSP}$2,${NBSP}$3`)
    .replace(new RegExp(`\\b(${MONTHS})\\.? (\\d{4})`, 'g'), `$1${NBSP}$2`)
    .replace(/(\d{4}) 年 (\d{1,2}) 月(?: (\d{1,2}) 日)?/g, (_m, y, mo, d) =>
      d ? `${y}${NBSP}年${NBSP}${mo}${NBSP}月${NBSP}${d}${NBSP}日` : `${y}${NBSP}年${NBSP}${mo}${NBSP}月`)
    .replace(/ ([·|–]) /g, `${NBSP}$1 `);

  const lastChars = Array.from(text.trimEnd()).slice(-3).join('');
  text = CJK_RE.test(lastChars) ? glueCjkTail(text) : glueLatinTail(text);

  return text + trailing;
}

function isBlockElement(node: ReactNode): boolean {
  if (!isValidElement(node)) return false;
  const element = node as ReactElement<{ node?: { tagName?: string } }>;
  const tag = typeof element.type === 'string' ? element.type : element.props.node?.tagName;
  return tag === 'ul' || tag === 'ol' || tag === 'blockquote' || tag === 'pre';
}

/**
 * Apply `noOrphans` to the last inline text of a React children tree,
 * skipping trailing whitespace and nested block elements (e.g. sub-lists).
 */
export function noOrphansChildren(children: ReactNode): ReactNode {
  const items = Children.toArray(children);
  if (items.length === 0) return children;

  let index = items.length - 1;
  while (index >= 0) {
    const item = items[index];
    if (typeof item === 'string' && !item.trim()) {
      index--;
      continue;
    }
    if (isBlockElement(item)) {
      index--;
      continue;
    }
    break;
  }
  if (index < 0) return items;

  const target = items[index];
  if (typeof target === 'string') {
    items[index] = noOrphans(target);
  } else if (isValidElement(target)) {
    const element = target as ReactElement<{ children?: ReactNode }>;
    if (element.props.children !== undefined) {
      items[index] = cloneElement(element, undefined, noOrphansChildren(element.props.children));
    }
  }

  return items;
}
