import Link from 'next/link';

import { cn } from '@/lib/cn';
import { type Lang, to } from '@/lib/lang';
import { minutesFor, type Story } from '@/lib/story';
import { languageOf } from '@/server/words';

import { Print } from './print';

type Props = { story: Story; lang: Lang; way?: number; isLead?: boolean };

export async function StoryCard({ story, lang, way = 0, isLead }: Props) {
  const { t } = await languageOf(Promise.resolve({ lang }));
  return (
    <Link
      href={to(lang, `/stories/${story.slug}`)}
      className={cn(
        'group block focus-ring',
        isLead && 'grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-10',
      )}
    >
      <span className={cn('block overflow-hidden border border-fg', isLead && 'is-fresh')}>
        <Print
          art={story.art}
          way={way}
          className={isLead ? 'aspect-square w-full md:aspect-5/4' : 'aspect-square w-full'}
        />
      </span>
      <span className={cn('flex flex-col gap-2', isLead ? 'md:justify-end' : 'pt-4')}>
        <span className="text-base font-semibold text-accent">
          {story.isMine ? t('story.yours') : t(`section.${story.section}`)}
        </span>
        <span
          className={cn(
            'font-display font-extrabold text-balance decoration-4 underline-offset-4 group-hover:underline',
            isLead ? 'text-4xl leading-none sm:text-6xl rtl:leading-tight' : 'text-2xl leading-tight',
          )}
        >
          <bdi>{story.title}</bdi>
        </span>
        <span className={cn('text-pretty text-fg-muted', isLead ? 'text-xl' : 'text-md')}>
          <bdi>{story.standfirst}</bdi>
        </span>
        <span className="text-base">
          <bdi>{story.byline}</bdi>
          <span className="text-fg-muted">, {t('story.minutes', { count: minutesFor(story.body) })}</span>
        </span>
      </span>
    </Link>
  );
}
