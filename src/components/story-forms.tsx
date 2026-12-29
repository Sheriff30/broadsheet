'use client';

import { Bookmark } from 'lucide-react';

import { keep, takeBack, writeIn } from '@/actions/magazine';
import { cn } from '@/lib/cn';
import { useLanguage } from '@/lib/words-context';
import { ActionForm, Field, SubmitButton, TextField } from '@/ui';

export function KeepStory({ story, isKept }: { story: string; isKept: boolean }) {
  const { t } = useLanguage();
  return (
    <ActionForm action={keep}>
      <input type="hidden" name="story" value={story} />
      <input type="hidden" name="on" value={isKept ? 'no' : 'yes'} />
      <SubmitButton variant="outline">
        <Bookmark aria-hidden="true" className={cn(isKept && 'fill-current')} />
        {t(isKept ? 'story.kept' : 'story.keep')}
      </SubmitButton>
    </ActionForm>
  );
}

export function LetterForm({ story, name }: { story: string; name: string }) {
  const { t } = useLanguage();
  return (
    <ActionForm action={writeIn} isDoneInside className="flex flex-col gap-4">
      <input type="hidden" name="story_id" value={story} />
      <TextField name="body" label={t('letters.body')} dir="auto" rows={4} maxLength={1000} required />
      <Field
        name="name"
        label={t('letters.name')}
        hint={t('letters.nameHint')}
        dir="auto"
        required
        defaultValue={name}
      />
      <SubmitButton size="lg" className="w-fit">
        {t('letters.send')}
      </SubmitButton>
    </ActionForm>
  );
}

export function TakeBack({ id }: { id: string }) {
  const { t } = useLanguage();
  return (
    <ActionForm action={takeBack}>
      <input type="hidden" name="id" value={id} />
      <SubmitButton variant="ghost" size="sm" className="-ms-2.5">
        {t('letters.takeBack')}
      </SubmitButton>
    </ActionForm>
  );
}
