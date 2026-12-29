import 'server-only';

import { cache } from 'react';

import type { Lang } from '@/lib/lang';
import { ARTS, pick, SECTIONS, type Story } from '@/lib/story';

import { supabase } from './supabase';
import { getUser } from './user';

const getAll = cache(async (lang: Lang): Promise<Story[]> => {
  const { data, error } = await (
    await supabase()
  )
    .from('stories')
    .select('*')
    .order('published_at', { ascending: false, nullsFirst: true });
  if (error) throw error;
  const inLang = (text: string, arabic: string | null) => (lang === 'ar' && arabic) || text;
  return data.map((row) => ({
    id: row.id,
    slug: row.slug,
    art: pick(row.art, ARTS) ?? 'chair',
    section: pick(row.section, SECTIONS) ?? 'home',
    title: inLang(row.title, row.title_ar),
    byline: inLang(row.byline, row.byline_ar),
    standfirst: inLang(row.standfirst, row.standfirst_ar),
    body: inLang(row.body, row.body_ar),
    isPublished: row.status === 'published',
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
    isMine: row.owner_id !== null,
  }));
});
/** What is in the magazine, the latest first. */
export const getStories = async (lang: Lang) => (await getAll(lang)).filter(({ isPublished }) => isPublished);
/** What is on somebody's desk, what they touched last first. */
export const getDesk = async (lang: Lang) =>
  (await getAll(lang)).filter(({ isMine }) => isMine).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

export const getLetters = cache(async (story: string, lang: Lang) => {
  const { data, error } = await (await supabase()).from('letters').select('*').eq('story_id', story).order('sent_at');
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    name: (lang === 'ar' && row.name_ar) || row.name,
    body: (lang === 'ar' && row.body_ar) || row.body,
    isMine: row.user_id !== null,
  }));
});

export const getKept = cache(async (): Promise<string[]> => {
  if (!(await getUser())) return [];
  const { data, error } = await (
    await supabase()
  )
    .from('kept')
    .select('story_id')
    .order('kept_at', { ascending: false });
  if (error) throw error;
  return data.map(({ story_id: id }) => id);
});
