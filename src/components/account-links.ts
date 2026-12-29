import { Bookmark, PenLine, type LucideIcon } from 'lucide-react';

/** A person's own pages. */
export const ACCOUNT_LINKS: { path: string; label: string; Icon: LucideIcon }[] = [
  { path: '/kept', label: 'account.kept', Icon: Bookmark },
  { path: '/desk', label: 'account.desk', Icon: PenLine },
];
