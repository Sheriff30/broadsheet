'use server';

import { refresh, revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { type FormAction, readForm, typedIn } from '@/lib/form';
import { DEFAULT_LANG, isLang, to } from '@/lib/lang';
import { ARTS, SECTIONS } from '@/lib/story';
import { supabase } from '@/server/supabase';
import { ensureUser, getUser } from '@/server/user';

const FAILED = { problem: 'errors.connection' };
const langOf = (form: FormData) => {
  const lang = form.get('lang');
  return typeof lang === 'string' && isLang(lang) ? lang : DEFAULT_LANG;
};
const upTo = (max: number) => z.string().trim().max(max, 'errors.long');

export const keep: FormAction = async (_state, form) => {
  const { data } = readForm(z.object({ story: z.uuid(), on: z.enum(['yes', 'no']) }), form);
  if (!data) return FAILED;
  await ensureUser();
  const kept = (await supabase()).from('kept');
  const { error } = await (data.on === 'yes'
    ? kept.insert({ story_id: data.story })
    : kept.delete().eq('story_id', data.story));
  if (error && error.code !== '23505') return FAILED;
  refresh();
  return {};
};

export const writeIn: FormAction = async (_state, form) => {
  const schema = z.object({
    story_id: z.uuid(),
    name: upTo(80).min(1, 'errors.required'),
    body: upTo(1000).min(1, 'errors.required'),
  });
  const { data, failed } = readForm(schema, form);
  if (failed) return failed;
  await ensureUser();
  const { error } = await (await supabase()).from('letters').insert(data);
  if (error) return { ...FAILED, values: typedIn(form) };
  refresh();
  return { done: 'letters.done' };
};

export const takeBack: FormAction = async (_state, form) => {
  const { data } = readForm(z.object({ id: z.uuid() }), form);
  if (!data) return FAILED;
  const { error } = await (await supabase()).from('letters').delete().eq('id', data.id);
  if (error) return FAILED;
  refresh();
  return { done: 'letters.gone' };
};

/** An empty page, and the way to it. */
export const startStory = async (form: FormData) => {
  const lang = langOf(form);
  await ensureUser();
  const user = await getUser();
  const { data, error } = await (
    await supabase()
  )
    .from('stories')
    .insert({ art: 'chair', section: 'home', byline: user?.name ?? '' })
    .select('slug')
    .single();
  revalidatePath('/', 'layout');
  redirect(to(lang, error ? '/desk?full=1' : `/desk/${data.slug}`));
};

export const openDesk = async (form: FormData) => {
  const lang = langOf(form);
  await ensureUser();
  await (await supabase()).rpc('fill_demo', { language: lang });
  revalidatePath('/', 'layout');
  redirect(to(lang, '/desk'));
};

/** Saves; and prints, or takes out of the magazine, when that is the button that was pressed. */
export const saveStory: FormAction = async (_state, form) => {
  const schema = z
    .object({
      id: z.uuid(),
      art: z.enum(ARTS),
      section: z.enum(SECTIONS),
      title: upTo(120),
      byline: upTo(80),
      standfirst: upTo(300),
      body: upTo(20_000),
      go: z.enum(['save', 'print', 'pull']),
    })
    .superRefine(({ go, ...story }, check) => {
      if (go === 'pull') return;
      for (const path of ['title', 'standfirst', 'body'] as const)
        if (go === 'print' && !story[path]) check.addIssue({ code: 'custom', path: [path], message: 'errors.toPrint' });
    });
  const { data, failed } = readForm(schema, form);
  if (failed) return failed;
  const { id, go, ...story } = data;
  const status =
    go === 'print' ? ({ status: 'published' } as const) : go === 'pull' ? ({ status: 'draft' } as const) : {};
  const { error } = await (
    await supabase()
  )
    .from('stories')
    .update({ ...story, ...status })
    .eq('id', id);
  // Already in the magazine, and something it needs was emptied.
  if (error?.code === '23514') return { problem: 'errors.printed', values: typedIn(form) };
  if (error) return { ...FAILED, values: typedIn(form) };
  refresh();
  return { done: `desk.${go === 'print' ? 'printed' : go === 'pull' ? 'pulled' : 'saved'}` };
};

export const binStory: FormAction = async (_state, form) => {
  const { data } = readForm(z.object({ id: z.uuid() }), form);
  if (!data) return FAILED;
  const { error } = await (await supabase()).from('stories').delete().eq('id', data.id);
  if (error) return FAILED;
  revalidatePath('/', 'layout');
  redirect(to(langOf(form), '/desk'));
};
