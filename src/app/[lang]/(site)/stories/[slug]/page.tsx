import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Print } from '@/components/print';
import { StoryBody } from '@/components/story-body';
import { StoryCard } from '@/components/story-card';
import { KeepStory, LetterForm, TakeBack } from '@/components/story-forms';
import { to } from '@/lib/lang';
import { minutesFor } from '@/lib/story';
import { getKept, getLetters, getStories } from '@/server/magazine';
import { metadataOf } from '@/server/metadata';
import { getUser } from '@/server/user';
import { languageOf } from '@/server/words';
import { buttonLook } from '@/ui';

type Props = { params: Promise<{ lang: string; slug: string }> };

const findStory = async (params: Props['params']) => {
  const language = await languageOf(params);
  const { slug } = await params;
  const stories = await getStories(language.lang);
  const story = stories.find((each) => each.slug === slug);
  if (!story) notFound();
  return { ...language, stories, story };
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, story } = await findStory(params);
  return metadataOf({
    lang,
    path: `/stories/${story.slug}`,
    title: story.title,
    description: story.standfirst,
    isPrivate: story.isMine,
  });
};

export default async function StoryPage({ params }: Props) {
  const { lang, t, formats, stories, story } = await findStory(params);
  const [kept, letters, user] = await Promise.all([getKept(), getLetters(story.id, lang), getUser()]);
  const at = stories.indexOf(story);
  const next = [...stories.slice(at + 1), ...stories.slice(0, at)].slice(0, 3);
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: story.title,
    description: story.standfirst,
    datePublished: story.publishedAt,
    author: { '@type': 'Person', name: story.byline },
  };
  return (
    <article className="pb-24">
      <div aria-hidden="true" className="read-line" />
      {!story.isMine && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replaceAll('<', '\\u003c') }}
        />
      )}
      <header className="mx-auto grid max-w-7xl items-end gap-8 px-4 pt-8 sm:px-6 md:grid-cols-2 md:gap-12">
        <Print art={story.art} way={at % 4} className="is-fresh aspect-square w-full border border-fg" />
        <div className="flex flex-col gap-5">
          <Link
            href={to(lang, `/sections/${story.section}`)}
            className="w-fit text-md font-semibold text-accent underline-offset-4 focus-ring hover:underline"
          >
            {t(`section.${story.section}`)}
          </Link>
          <h1 className="font-display text-5xl leading-[0.95] font-black text-balance break-words sm:text-6xl lg:text-7xl rtl:leading-tight">
            <bdi>{story.title}</bdi>
          </h1>
          <p className="text-xl text-pretty">
            <bdi>{story.standfirst}</bdi>
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-fg pt-4">
            <p>
              <bdi className="font-semibold">{story.byline}</bdi>
              <span className="block text-fg-muted">
                {story.publishedAt && formats.date(story.publishedAt)},{' '}
                {t('story.minutes', { count: minutesFor(story.body) })}
              </span>
            </p>
            {story.isMine ? (
              <Link href={to(lang, `/desk/${story.slug}`)} className={buttonLook({ variant: 'outline' })}>
                {t('story.edit')}
              </Link>
            ) : (
              <KeepStory story={story.id} isKept={kept.includes(story.id)} />
            )}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-2xl px-4 pt-14 sm:px-6">
        <StoryBody body={story.body} />
      </div>

      <section className="mx-auto mt-20 max-w-2xl px-4 sm:px-6">
        <h2 className="border-t-4 border-fg pt-4 font-display text-3xl font-extrabold">{t('letters.title')}</h2>
        <ul className="my-6 flex flex-col gap-6 empty:hidden">
          {letters.map((letter) => (
            <li key={letter.id} className={letter.isMine ? 'border-s-4 border-accent ps-4' : undefined}>
              <p className="text-lg text-pretty whitespace-pre-line">
                <bdi>{letter.body}</bdi>
              </p>
              <p className="mt-1 text-fg-muted">
                <bdi>{letter.name}</bdi>
                {letter.isMine && `, ${t('letters.waiting')}`}
              </p>
              {letter.isMine && <TakeBack id={letter.id} />}
            </li>
          ))}
        </ul>
        {!letters.some(({ isMine }) => isMine) && (
          <div className="mt-6">
            <LetterForm story={story.id} name={user?.name ?? ''} />
          </div>
        )}
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <h2 className="mb-6 border-t-4 border-fg pt-4 font-display text-3xl font-extrabold">{t('story.next')}</h2>
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-3">
          {next.map((each, index) => (
            <li key={each.id}>
              <StoryCard story={each} lang={lang} way={index + 1} />
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
