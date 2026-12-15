import { useEffect, useRef, type RefObject } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { useTheme } from '@salla.sa/twilight-theme-engine/hooks/useTheme';
import { useDocumentClass } from '@salla.sa/twilight-theme-engine/hooks/useDocumentClass';
import { animationsEnabled } from '../lib/wahaSettings';

/** ما يتحرك وكيف. التصميم في styles/06-waha/_motion.scss. */
const REVEALS: Array<[kind: 'head' | 'wipe' | 'rise', selector: string]> = [
  [
    'head',
    '.waha-head, :is(.s-block__title, .s-products-carousel__title, .s-testimonials__title, .s-blog__title):not(.waha-head *)',
  ],
  ['wipe', '.s-block--fixed-banner a, .enhanced-square-banner, .waha-split__media'],
  ['rise', '.s-product-card-entry, .s-blog-card, .waha-cats__item, .waha-features__item, .waha-split__text'],
];

const SELECTOR = REVEALS.map(([, s]) => s).join(', ');

function kindOf(el: Element) {
  return REVEALS.find(([, s]) => el.matches(s))?.[0];
}

function inViewport(el: Element) {
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
}

/**
 * حركة واحة عند التمرير: العناوين يُرسم خطها، الصور تنكشف بمسح، والكروت تصعد متتالية.
 * - تُفعّل بإعداد "الحركة" (enable_animations) وتتوقف مع تقليل الحركة في النظام.
 * - العناصر الظاهرة عند فتح الصفحة لا تُخفى (حتى لا تومض)، والأقسام التي تُحمّل لاحقاً تتحرك عند ظهورها.
 * - تضيف فقط سمات data-reveal والكلاس is-in؛ لا تغيّر محتوى ما يرسمه React.
 * تستقبل ref لعنصر <main> وترجع ref لخط تقدم التمرير.
 */
export function useWahaMotion(mainRef: RefObject<HTMLElement | null>) {
  const { settings } = useTheme();
  const enabled = animationsEnabled(settings?.enable_animations);
  const progressRef = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useDocumentClass({ html: { class: enabled ? ['waha-motion'] : [] } });

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 }
    );

    const tag = (el: Element, fresh: boolean) => {
      if (el.hasAttribute('data-reveal')) return;
      const kind = kindOf(el);
      if (!kind) return;
      // ما رآه الزائر مرسوماً لا يُخفى بعد الرسم
      if (!fresh && inViewport(el)) return;
      el.setAttribute('data-reveal', kind);
      if (kind === 'rise' && el.parentElement) {
        const i = Array.prototype.indexOf.call(el.parentElement.children, el) % 6;
        (el as HTMLElement).style.setProperty('--i', String(i));
      }
      io.observe(el);
    };

    const root = mainRef.current;
    if (!root) return;
    root.querySelectorAll(SELECTOR).forEach((el) => tag(el, false));

    // الأقسام من الرابع فما بعد تُركّب عند الاقتراب منها: نلتقطها قبل أن تُرسم
    const mo = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(SELECTOR)) tag(node, true);
          node.querySelectorAll(SELECTOR).forEach((el) => tag(el, true));
        });
      }
    });
    mo.observe(root, { childList: true, subtree: true });

    // خط تقدم التمرير
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progressRef.current?.style.setProperty('--p', String(max > 0 ? window.scrollY / max : 0));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled, pathname, mainRef]);

  return progressRef;
}
