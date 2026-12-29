export const SECTIONS = ['home', 'table', 'street'] as const;
export type Section = (typeof SECTIONS)[number];
export const ARTS = ['chair', 'key', 'spoon', 'umbrella', 'lamp', 'kettle', 'stairs', 'door'] as const;
export type Art = (typeof ARTS)[number];

export type Story = {
  id: string;
  slug: string;
  art: Art;
  section: Section;
  title: string;
  byline: string;
  standfirst: string;
  body: string;
  isPublished: boolean;
  publishedAt: string | null;
  updatedAt: string;
  isMine: boolean;
};

export type Block = { kind: 'text' | 'heading' | 'quote'; text: string };
/** What a writer types, as the parts of a page. Never HTML: what is typed is shown as typed. */
export const blocksOf = (body: string): Block[] =>
  body
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith('## ')) return { kind: 'heading', text: part.slice(3).trim() };
      if (part.startsWith('> ')) return { kind: 'quote', text: part.replaceAll(/^> ?/gm, '').trim() };
      return { kind: 'text', text: part };
    });

export const wordsIn = (body: string) =>
  body
    .replaceAll(/^(##|>) /gm, '')
    .split(/\s+/)
    .filter(Boolean).length;
/** At a slow reader's pace, and never nothing. */
export const minutesFor = (body: string) => Math.max(1, Math.round(wordsIn(body) / 180));
export const pick = <T extends string>(value: string | undefined, of: readonly T[]) =>
  of.find((each) => each === value);
