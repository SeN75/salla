import { memo, useState } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useMotionAllowed } from '../../../hooks/useMotionAllowed';
import { text } from './shared';

export interface WahaMarqueeProps {
  data: { items?: Array<{ text?: unknown }>; dark?: boolean; [key: string]: unknown };
}

/**
 * شريط نصوص متحرك بخط العناوين. يتوقف عند المرور أو التركيز أو بالزر،
 * ومع تقليل الحركة يظهر ثابتاً. النسخة الثانية من النص مخفية عن قارئ الشاشة.
 */
export const WahaMarquee = memo(function WahaMarquee({ data }: WahaMarqueeProps) {
  const { t, locale } = useTranslation();
  const motion = useMotionAllowed();
  const [paused, setPaused] = useState(false);
  const items = (data.items ?? []).map((i) => text(i?.text, locale)).filter(Boolean);
  if (!items.length) return null;

  const row = (hidden: boolean) => (
    <ul className="waha-marquee__row" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <li key={i} className="waha-marquee__item">
          {item}
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className={`waha-marquee${data.dark !== false ? ' waha-marquee--dark' : ''}${paused ? ' is-paused' : ''}`}
    >
      <div className="waha-marquee__track">
        {row(false)}
        {row(true)}
      </div>
      {motion && (
        <button
          type="button"
          className="waha-marquee__toggle"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          <i className={paused ? 'sicon-play' : 'sicon-pause'} aria-hidden="true" />
          <span className="sr-only">
            {paused ? t('blocks.home.play', 'تشغيل') : t('blocks.home.pause', 'إيقاف')}
          </span>
        </button>
      )}
    </div>
  );
});
