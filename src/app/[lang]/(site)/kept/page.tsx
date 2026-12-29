import type { Metadata } from 'next';
import Link from 'next/link';
import { Bookmark } from 'lucide-react';

import { StoryCard } from '@/components/story-card';
import { to } from '@/lib/lang';
import { getKept, getStories } from '@/server/magazine';
import { metadataOf } from '@/server/metadata';
import { languageOf } from '@/server/words';
import { buttonLook, Empty } from '@/ui';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/kept', title: t('nav.kept'), isPrivate: true });
};

export default async function KeptPage({ params }: Props) {
  const { lang, t } = await languageOf(params);
  const [kept, stories] = await Promise.all([getKept(), getStories(lang)]);
  const pile = kept.flatMap((id) => stories.find((story) => story.id === id) ?? []);
  if (!pile.length)
    return (
      <Empty icon={<Bookmark />} title={t('kept.empty')} text={t('kept.emptyText')} className="py-28">
        <Link href={to(lang, '/')} className={buttonLook({ size: 'lg' })}>
          {t('kept.read')}
        </Link>
      </Empty>
    );
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-24 sm:px-6">
      <h1 className="mb-8 border-b-4 border-fg pb-4 font-display text-5xl font-black">{t('nav.kept')}</h1>
      <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {pile.map((story, index) => (
          <li key={story.id}>
            <StoryCard story={story} lang={lang} way={index} />
          </li>
        ))}
      </ul>
    </div>
  );
}
