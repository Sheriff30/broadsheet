import { blocksOf } from '@/lib/story';

export const StoryBody = ({ body }: { body: string }) => (
  <div className="story" dir="auto">
    {blocksOf(body).map(({ kind, text }, index) => {
      if (kind === 'heading')
        return (
          <h2 key={index} className="font-display text-2xl font-extrabold">
            {text}
          </h2>
        );
      if (kind === 'quote')
        return (
          <blockquote
            key={index}
            className="border-y-4 border-fg py-6 font-display text-3xl leading-tight font-bold text-balance rtl:leading-snug"
          >
            {text}
          </blockquote>
        );
      return (
        <p key={index} className="whitespace-pre-line">
          {text}
        </p>
      );
    })}
  </div>
);
