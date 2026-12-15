import type { ReactNode } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';

/** نص من حقل متعدد اللغات: يصل نصاً عادياً، أو كائناً { ar, en } في بعض المصادر. */
export function text(value: unknown, locale = 'ar'): string {
  if (typeof value === 'string') return value.trim();
  if (value && typeof value === 'object') {
    const v = value as Record<string, unknown>;
    const picked = v[locale] ?? v.ar ?? v.en;
    return typeof picked === 'string' ? picked.trim() : '';
  }
  return '';
}

/** رابط حقل variable-list أو url: نص، أو كائن فيه url. */
export function href(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (value && typeof value === 'object') {
    const url = (value as { url?: unknown }).url;
    if (typeof url === 'string' && url.trim()) return url.trim();
  }
  return undefined;
}

/** عنوان القسم بخط الحبر، ورابط "عرض الكل" إن وُجد. */
export function SectionHead({
  title,
  more,
  moreLabel,
  as: Tag = 'h2',
}: {
  title?: string;
  more?: string;
  moreLabel?: string;
  as?: 'h2' | 'h3';
}) {
  if (!title) return null;
  return (
    <div className="waha-head">
      <Tag className="waha-head__title s-block__title">{title}</Tag>
      {more && moreLabel ? (
        <Link to={more} className="waha-link">
          {moreLabel}
        </Link>
      ) : null}
    </div>
  );
}

/** زر حبر أو رابط عادي حسب وجود الرابط. */
export function Action({
  to,
  children,
  variant = 'ink',
}: {
  to?: string;
  children: ReactNode;
  variant?: 'ink' | 'outline' | 'paper';
}) {
  if (!to || !children) return null;
  return (
    <Link to={to} className={`waha-btn waha-btn--${variant}`}>
      <span>{children}</span>
    </Link>
  );
}
