'use client';

import { type ChangeEvent, useEffect, useState } from 'react';

import { binStory, saveStory } from '@/actions/magazine';
import { cn } from '@/lib/cn';
import { ARTS, minutesFor, SECTIONS, type Story, wordsIn } from '@/lib/story';
import { useLanguage } from '@/lib/words-context';
import { ActionForm, Button, CONTROL, Dialog, Field, SubmitButton, TextField } from '@/ui';

import { Print } from './print';
import { StoryBody } from './story-body';

/** Where a story is written: the form on one side, the page as it will be printed on the other. */
export function Editor({ story }: { story: Story }) {
  const { t, lang, formats } = useLanguage();
  const [page, setPage] = useState({
    title: story.title,
    standfirst: story.standfirst,
    byline: story.byline,
    body: story.body,
  });
  const [art, setArt] = useState(story.art);
  const [isDirty, setIsDirty] = useState(false);

  // Nobody loses a page to a closed tab.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const handleChange = (event: ChangeEvent<HTMLFormElement>) => {
    const { name, value } = event.target as unknown as HTMLInputElement;
    setIsDirty(true);
    if (name in page) setPage((now) => ({ ...now, [name]: value }));
  };

  return (
    <div className="grid items-start gap-10 lg:grid-cols-2">
      <ActionForm
        action={saveStory}
        onDone={() => setIsDirty(false)}
        onChange={handleChange}
        className="flex flex-col gap-5"
      >
        <input type="hidden" name="id" value={story.id} />
        <Field name="title" label={t('desk.title')} dir="auto" maxLength={120} defaultValue={story.title} />
        <TextField
          name="standfirst"
          label={t('desk.standfirst')}
          hint={t('desk.standfirstHint')}
          dir="auto"
          rows={2}
          maxLength={300}
          defaultValue={story.standfirst}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="byline" label={t('desk.byline')} dir="auto" maxLength={80} defaultValue={story.byline} />
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t('desk.section')}
            <select name="section" defaultValue={story.section} className={CONTROL}>
              {SECTIONS.map((section) => (
                <option key={section} value={section}>
                  {t(`section.${section}`)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">{t('desk.art')}</legend>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {ARTS.map((each) => (
              <label key={each} className="group cursor-pointer">
                <input
                  type="radio"
                  name="art"
                  value={each}
                  checked={art === each}
                  onChange={() => setArt(each)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    'block border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent',
                    art === each ? 'border-fg' : 'border-border',
                  )}
                >
                  <Print art={each} className="aspect-square w-full" />
                </span>
                <span className="sr-only">{t(`art.${each}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <TextField
          name="body"
          label={t('desk.body')}
          hint={t('desk.bodyHint')}
          dir="auto"
          rows={16}
          maxLength={20_000}
          defaultValue={story.body}
          className="[&_textarea]:font-mono [&_textarea]:leading-relaxed"
        />
        <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center gap-2 border-t border-fg bg-canvas px-1 py-3">
          <SubmitButton name="go" value="save" variant={story.isPublished ? 'accent' : 'outline'}>
            {t('common.save')}
          </SubmitButton>
          {story.isPublished ? (
            <SubmitButton name="go" value="pull" variant="outline">
              {t('desk.pull')}
            </SubmitButton>
          ) : (
            <SubmitButton name="go" value="print">
              {t('desk.print')}
            </SubmitButton>
          )}
          <span className="ms-auto text-base text-fg-muted tabular-nums">
            {isDirty ? t('desk.unsaved') : t(story.isPublished ? 'desk.isPrinted' : 'desk.isDraft')},{' '}
            {t('desk.words', { count: wordsIn(page.body), number: formats.number(wordsIn(page.body)) })}
          </span>
        </div>
      </ActionForm>

      <section
        aria-label={t('desk.preview')}
        className="flex flex-col gap-5 border border-border p-5 sm:p-8 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto"
        dir="auto"
      >
        <Print art={art} className="aspect-video w-full border border-fg" />
        <p className="font-display text-4xl leading-none font-extrabold text-balance break-words rtl:leading-tight">
          {page.title || <span className="text-fg-muted">{t('desk.noTitle')}</span>}
        </p>
        <p className="text-xl text-pretty text-fg-muted">{page.standfirst}</p>
        <p>
          {page.byline && <bdi>{page.byline}, </bdi>}
          {t('story.minutes', { count: minutesFor(page.body) })}
        </p>
        <StoryBody body={page.body} />
        <Dialog
          trigger={
            <Button variant="ghost" className="-ms-4 mt-6 w-fit text-danger">
              {t('desk.bin')}
            </Button>
          }
          title={t('desk.binTitle')}
          text={t('desk.binText')}
        >
          <ActionForm action={binStory} className="flex flex-col gap-4">
            <input type="hidden" name="id" value={story.id} />
            <input type="hidden" name="lang" value={lang} />
            <SubmitButton variant="danger" className="self-end">
              {t('desk.binYes')}
            </SubmitButton>
          </ActionForm>
        </Dialog>
      </section>
    </div>
  );
}
