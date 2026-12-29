import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Editor } from '@/components/editor';
import { to } from '@/lib/lang';
import { getDesk } from '@/server/magazine';
import { metadataOf } from '@/server/metadata';
import { requireUser } from '@/server/user';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string; slug: string }> };

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/desk', title: t('nav.desk'), isPrivate: true });
};

export default async function EditPage({ params }: Props) {
  const { lang, t } = await languageOf(params);
  const { slug } = await params;
  await requireUser(lang, `/desk/${slug}`);
  const story = (await getDesk(lang)).find((each) => each.slug === slug);
  if (!story) notFound();
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-md font-semibold">
          <Link href={to(lang, '/desk')} className="underline-offset-4 focus-ring hover:underline">
            {t('nav.desk')}
          </Link>
        </h1>
        {story.isPublished && (
          <Link
            href={to(lang, `/stories/${story.slug}`)}
            className="text-md font-semibold text-accent underline underline-offset-4 focus-ring"
          >
            {t('desk.see')}
          </Link>
        )}
      </div>
      <Editor story={story} />
    </div>
  );
}
