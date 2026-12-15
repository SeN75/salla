import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import {
  WahaCategoryIndex,
  WahaFeatures,
  WahaHero,
  WahaMarquee,
  WahaSplit,
} from '../../../app/components/home/waha';
import { href, text } from '../../../app/components/home/waha/shared';

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
  Image: ({ src, alt }: { src?: string; alt: string }) => <img src={src} alt={alt} />,
}));
vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k, locale: 'ar' }),
}));
vi.mock('../../../app/hooks/useMotionAllowed', () => ({ useMotionAllowed: () => true }));

beforeEach(() => cleanup());

describe('shared helpers', () => {
  it('reads a multilanguage value in either shape', () => {
    expect(text(' مرحبا ')).toBe('مرحبا');
    expect(text({ ar: 'أهلاً', en: 'Hi' }, 'en')).toBe('Hi');
    expect(text(undefined)).toBe('');
  });
  it('reads a link as a string or an object', () => {
    expect(href('/c/1')).toBe('/c/1');
    expect(href({ url: '/p/2' })).toBe('/p/2');
    expect(href('')).toBeUndefined();
  });
});

describe('WahaHero', () => {
  it('splits the headline into words but keeps one accessible name', () => {
    const { getByRole, container } = render(
      <WahaHero data={{ title: 'تشكيلة مختارة لموسمك', button_text: 'تسوّق', button_url: '/products' }} />
    );
    expect(getByRole('heading', { level: 2 }).getAttribute('aria-label')).toBe('تشكيلة مختارة لموسمك');
    expect(container.querySelectorAll('.waha-word')).toHaveLength(3);
    expect(getByRole('link', { name: 'تسوّق' }).getAttribute('href')).toBe('/products');
  });
  it('drops a button with no link', () => {
    const { queryByRole } = render(<WahaHero data={{ title: 'عنوان', button_text: 'تسوّق' }} />);
    expect(queryByRole('link')).toBeNull();
  });
  it('uses the full layout when asked', () => {
    const { container } = render(<WahaHero data={{ title: 'x', layout: [{ value: 'full' }] }} />);
    expect(container.querySelector('.waha-hero--full')).not.toBeNull();
  });
});

describe('WahaCategoryIndex', () => {
  it('lists categories as numbered links and skips empty ones', () => {
    const { getAllByRole } = render(
      <WahaCategoryIndex
        data={{ title: 'تصنيفات', categories: [{ id: 1, name: 'عطور', url: '/c/1' }, { id: 2 }, { id: 3, name: 'قهوة', url: '/c/3' }] }}
      />
    );
    const links = getAllByRole('link');
    expect(links).toHaveLength(2);
    expect(links[1].textContent).toContain('قهوة');
  });
  it('renders nothing without categories', () => {
    const { container } = render(<WahaCategoryIndex data={{ categories: [] }} />);
    expect(container.innerHTML).toBe('');
  });
});

describe('WahaSplit and WahaFeatures', () => {
  it('renders the split banner text and dark modifier', () => {
    const { container, getByRole } = render(
      <WahaSplit data={{ title: 'صُنع باليد', image: '/a.jpg', dark: true, button_text: 'اكتشف', button_url: '/c' }} />
    );
    expect(container.querySelector('.waha-split--dark')).not.toBeNull();
    expect(getByRole('link', { name: 'اكتشف' })).toBeTruthy();
  });
  it('counts features for the grid and skips untitled ones', () => {
    const { container } = render(
      <WahaFeatures data={{ items: [{ title: 'شحن' }, { title: '' }, { title: 'دفع' }] }} />
    );
    expect(container.querySelector('.count-2')).not.toBeNull();
  });
});

describe('WahaMarquee', () => {
  it('hides the repeated row from screen readers and pauses on the button', () => {
    const { container, getByRole } = render(<WahaMarquee data={{ items: [{ text: 'جديد' }, { text: 'عروض' }] }} />);
    const rows = container.querySelectorAll('.waha-marquee__row');
    expect(rows).toHaveLength(2);
    expect(rows[1].getAttribute('aria-hidden')).toBe('true');
    const btn = getByRole('button');
    fireEvent.click(btn);
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelector('.waha-marquee.is-paused')).not.toBeNull();
  });
});
