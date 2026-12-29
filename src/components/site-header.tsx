import Link from 'next/link';

import { type Lang, to } from '@/lib/lang';
import { SECTIONS } from '@/lib/story';
import { getDesk, getKept } from '@/server/magazine';
import { getUser } from '@/server/user';
import { languageOf } from '@/server/words';

import { AccountMenu } from './account-menu';
import { LanguageLink } from './language-link';
import { Logo } from './logo';
import { ThemeToggle } from './theme-toggle';

export async function SiteHeader({ lang }: { lang: Lang }) {
  const { t } = await languageOf(Promise.resolve({ lang }));
  const [user, kept, desk] = await Promise.all([getUser(), getKept(), getDesk(lang)]);
  const own = [
    { path: '/kept', key: 'nav.kept', count: kept.length },
    { path: '/desk', key: 'nav.desk', count: desk.length },
  ];
  const link =
    'focus-ring flex items-center gap-1.5 px-2.5 py-2 text-md font-semibold whitespace-nowrap text-fg underline-offset-8 decoration-4 hover:underline';
  return (
    <header className="border-b border-fg">
      <a href="#main" className="sr-only z-50 bg-surface p-3 focus-ring focus:not-sr-only focus:absolute">
        {t('site.skip')}
      </a>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 px-4 py-2 sm:px-6">
        <Logo lang={lang} name={t('site.name')} />
        <nav
          aria-label={t('site.main')}
          className="scrollbar-none flex items-center overflow-x-auto max-lg:order-4 max-lg:w-full lg:ms-4"
        >
          {SECTIONS.map((section, index) => (
            <Link
              key={section}
              href={to(lang, `/sections/${section}`)}
              className={`${link} ${index ? '' : 'max-lg:ps-0'}`}
            >
              {t(`section.${section}`)}
            </Link>
          ))}
          <span aria-hidden="true" className="mx-2 h-5 w-px bg-fg" />
          {own.map(({ path, key, count }) => (
            <Link key={path} href={to(lang, path)} className={link}>
              {t(key)}
              {count > 0 && (
                <span
                  key={count}
                  className="flex h-5 min-w-5 animate-in items-center justify-center bg-accent px-1 text-2xs font-bold text-accent-fg tabular-nums zoom-in-50"
                >
                  {count}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center">
          <LanguageLink />
          <ThemeToggle />
          <div className="ms-2">
            <AccountMenu user={user} />
          </div>
        </div>
      </div>
    </header>
  );
}
