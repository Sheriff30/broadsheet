import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ARTS, type Story } from '@/lib/story';
import { renderWith } from '@/testing/render';

import { Editor } from './editor';
import { Masthead } from './masthead';
import { Print } from './print';

const actions = vi.hoisted(() => ({
  saveStory: vi.fn(async (_state: unknown, _form: FormData) => ({ done: 'desk.saved' })),
  binStory: vi.fn(),
}));
vi.mock('@/actions/magazine', () => actions);

const story: Story = {
  id: '1',
  slug: 'a',
  art: 'chair',
  section: 'home',
  title: 'A chair',
  byline: 'Tom',
  standfirst: '',
  body: '',
  isPublished: false,
  publishedAt: null,
  updatedAt: '2027-01-01T00:00:00Z',
  isMine: true,
};

describe('the editor', () => {
  it('shows the page as it will be printed, and says when it is not saved', async () => {
    const { person } = renderWith(<Editor story={story} />);
    await person.type(screen.getByLabelText(/^The story/), '## Legs{Enter}{Enter}Four of them.');
    const page = within(screen.getByRole('region', { name: 'As it will be printed' }));
    expect(page.getByRole('heading', { name: 'Legs' })).toBeTruthy();
    expect(screen.getByText(/Not saved yet, 4 words/)).toBeTruthy();
    await person.click(screen.getByRole('button', { name: 'Save' }));
    expect(actions.saveStory.mock.calls[0]?.[1].get('go')).toBe('save');
    expect(await screen.findByText(/^Draft, 4 words/)).toBeTruthy();
  });
  it('prints with a button of its own', async () => {
    const { person } = renderWith(<Editor story={story} />);
    await person.click(screen.getByRole('button', { name: 'Print it' }));
    expect(actions.saveStory.mock.calls.at(-1)?.[1].get('go')).toBe('print');
  });
});

it('has a plate for every ink of every thing', () => {
  for (const art of ARTS) {
    const { container, unmount } = renderWith(<Print art={art} way={3} />);
    expect(container.querySelectorAll('path'), art).toHaveLength(3);
    unmount();
  }
});

it('reads its name as one word', () => {
  renderWith(<Masthead name="Broadsheet" isLatin />);
  expect(screen.getByRole('heading', { name: 'Broadsheet' })).toBeTruthy();
});
