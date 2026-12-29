import type { Metadata } from 'next';
import Link from 'next/link';

import { openDesk, startStory } from '@/actions/magazine';
import { HiddenFields } from '@/components/auth-heading';
import { Print } from '@/components/print';
import { to } from '@/lib/lang';
import { wordsIn } from '@/lib/story';
import { getDesk } from '@/server/magazine';
import { metadataOf } from '@/server/metadata';
import { languageOf } from '@/server/words';
import { Alert, SubmitButton } from '@/ui';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ full?: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/desk', title: t('nav.desk'), description: t('desk.text') });
};

export default async function DeskPage({ params, searchParams }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const stories = await getDesk(lang);
  const now = new Date().getTime();
  const start = (
    <form action={startStory}>
      <HiddenFields lang={lang} />
      <SubmitButton size="lg">{t('desk.start')}</SubmitButton>
    </form>
  );
  if (!stories.length)
    return (
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <h1 className="font-display text-5xl leading-[0.95] font-black text-balance sm:text-7xl rtl:leading-tight">
            {t('desk.heading')}
          </h1>
          <p className="max-w-lg text-xl">{t('desk.text')}</p>
          <div className="flex flex-wrap gap-3">
            {start}
            <form action={openDesk}>
              <HiddenFields lang={lang} />
              <SubmitButton size="lg" variant="outline">
                {t('desk.demo')}
              </SubmitButton>
            </form>
          </div>
          <p className="text-fg-muted">{t('desk.sample')}</p>
        </div>
        <Print art="lamp" way={1} className="is-fresh aspect-square w-full border border-fg" />
      </div>
    );
  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 pb-24 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-5xl font-black">{t('nav.desk')}</h1>
        {start}
      </div>
      {(await searchParams).full && <Alert tone="danger">{t('errors.full')}</Alert>}
      <ul className="border-t-4 border-fg">
        {stories.map((story) => (
          <li key={story.id} className="border-b border-fg/30">
            <Link href={to(lang, `/desk/${story.slug}`)} className="group flex items-center gap-5 py-4 focus-ring">
              <Print art={story.art} className="size-20 shrink-0 border border-fg" />
              <span className="min-w-0 grow">
                <bdi className="block truncate font-display text-xl font-extrabold decoration-4 underline-offset-4 group-hover:underline">
                  {story.title || t('desk.noTitle')}
                </bdi>
                <span className="text-fg-muted">
                  {formats.ago(story.updatedAt, now)},{' '}
                  {t('desk.words', { count: wordsIn(story.body), number: formats.number(wordsIn(story.body)) })}
                </span>
              </span>
              <span className={story.isPublished ? 'shrink-0 font-semibold text-accent' : 'shrink-0 text-fg-muted'}>
                {t(story.isPublished ? 'desk.isPrinted' : 'desk.isDraft')}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-fg-muted">{t('desk.sample')}</p>
    </div>
  );
}
