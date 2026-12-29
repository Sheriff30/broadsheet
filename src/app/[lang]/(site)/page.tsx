import type { Metadata } from 'next';
import Link from 'next/link';

import { Masthead } from '@/components/masthead';
import { StoryCard } from '@/components/story-card';
import { to } from '@/lib/lang';
import { getStories } from '@/server/magazine';
import { metadataOf } from '@/server/metadata';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/', title: t('home.title'), description: t('site.description') });
};

/** Rows of three, with a wide one in a different place each time. */
const SPANS = [5, 3, 4, 4, 5, 3];
const SPAN: Record<number, string> = {
  3: 'lg:col-span-3',
  4: 'lg:col-span-4',
  5: 'lg:col-span-5',
  7: 'lg:col-span-7',
  12: 'lg:col-span-12',
};

export default async function HomePage({ params }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const [lead, ...rest] = await getStories(lang);
  const used = rest.reduce((sum, _, index) => (sum + (SPANS[index % 6] ?? 4)) % 12, 0);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
      <Masthead name={t('site.name')} isLatin={lang === 'en'} />
      <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-y-4 border-fg py-2 text-md font-semibold">
        <p>{t('home.what')}</p>
        <p>{lead?.publishedAt && formats.date(lead.publishedAt)}</p>
      </div>
      {lead && (
        <div className="py-8">
          <StoryCard story={lead} lang={lang} way={1} isLead />
        </div>
      )}
      <ul className="grid gap-x-6 gap-y-12 border-t border-fg pt-8 sm:grid-cols-2 lg:grid-cols-12">
        {rest.map((story, index) => (
          <li key={story.id} className={SPAN[SPANS[index % 6] ?? 4]}>
            <StoryCard story={story} lang={lang} way={(index * 3 + 2) % 4} />
          </li>
        ))}
        {/* What is left of the last row is an invitation. */}
        <li className={SPAN[12 - used]}>
          <Link
            href={to(lang, '/desk')}
            className="group flex h-full min-h-72 flex-col justify-between gap-10 bg-[#ffe600] p-6 text-[#101010] focus-ring sm:p-10"
          >
            <span className="font-display text-4xl leading-none font-black text-balance decoration-8 underline-offset-8 group-hover:underline sm:text-6xl rtl:leading-tight">
              {t('desk.heading')}
            </span>
            <span className="max-w-md text-lg">{t('desk.text')}</span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
