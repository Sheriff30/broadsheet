import type { MetadataRoute } from 'next';

import { LANGS, to } from '@/lib/lang';
import { SITE_URL } from '@/lib/site';
import { SECTIONS } from '@/lib/story';
import { getStories } from '@/server/magazine';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const stories = (await getStories('en')).filter(({ isMine }) => !isMine);
  const paths = [
    '/',
    '/desk',
    ...SECTIONS.map((section) => `/sections/${section}`),
    ...stories.map(({ slug }) => `/stories/${slug}`),
  ];
  return paths.flatMap((path) =>
    LANGS.map((lang) => ({
      url: SITE_URL + to(lang, path),
      alternates: { languages: Object.fromEntries(LANGS.map((each) => [each, SITE_URL + to(each, path)])) },
    })),
  );
}
