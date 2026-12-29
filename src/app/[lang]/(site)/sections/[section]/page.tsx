import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { StoryCard } from '@/components/story-card';
import { pick, SECTIONS } from '@/lib/story';
import { getStories } from '@/server/magazine';
import { metadataOf } from '@/server/metadata';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string; section: string }> };

const read = async (params: Props['params']) => {
  const section = pick((await params).section, SECTIONS);
  if (!section) notFound();
  return { ...(await languageOf(params)), section };
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t, section } = await read(params);
  return metadataOf({
    lang,
    path: `/sections/${section}`,
    title: t(`section.${section}`),
    description: t(`sectionText.${section}`),
  });
};

export default async function SectionPage({ params }: Props) {
  const { lang, t, section } = await read(params);
  const stories = (await getStories(lang)).filter((story) => story.section === section);
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 pb-24 sm:px-6">
      <h1 className="font-display text-6xl font-black sm:text-7xl">{t(`section.${section}`)}</h1>
      <p className="mt-2 mb-8 max-w-xl text-xl text-fg-muted">{t(`sectionText.${section}`)}</p>
      <ul className="grid gap-x-6 gap-y-12 border-t-4 border-fg pt-8 sm:grid-cols-2 lg:grid-cols-3">
        {stories.map((story, index) => (
          <li key={story.id}>
            <StoryCard story={story} lang={lang} way={index} />
          </li>
        ))}
      </ul>
    </div>
  );
}
