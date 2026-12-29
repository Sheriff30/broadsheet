import { describe, expect, it } from 'vitest';

import { blocksOf, minutesFor, pick, SECTIONS, wordsIn } from './story';

describe('a story', () => {
  it('is paragraphs, headings and quotes', () => {
    expect(blocksOf('One.\n\n## Two\n\n\n> Three\n> four\n\n')).toEqual([
      { kind: 'text', text: 'One.' },
      { kind: 'heading', text: 'Two' },
      { kind: 'quote', text: 'Three\nfour' },
    ]);
    expect(blocksOf('  \n ')).toEqual([]);
  });
  it('is never HTML', () => {
    expect(blocksOf('<b>x</b>')).toEqual([{ kind: 'text', text: '<b>x</b>' }]);
  });
  it('is counted without its marks', () => {
    expect(wordsIn('## A heading\n\n> and a quote')).toBe(5);
    expect([minutesFor(''), minutesFor('word '.repeat(720))]).toEqual([1, 4]);
  });
  it('keeps to the sections there are', () => {
    expect([pick('table', SECTIONS), pick('sport', SECTIONS)]).toEqual(['table', undefined]);
  });
});
