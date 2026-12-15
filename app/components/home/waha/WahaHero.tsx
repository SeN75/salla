import { Fragment, memo } from 'react';
import { Image } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Action, href, text } from './shared';

export interface WahaHeroProps {
  data: {
    title?: unknown;
    description?: unknown;
    button_text?: unknown;
    button_url?: unknown;
    secondary_text?: unknown;
    secondary_url?: unknown;
    image?: string;
    mobile_image?: string;
    layout?: unknown;
    priority?: boolean;
    [key: string]: unknown;
  };
}

function layoutOf(raw: unknown): 'stage' | 'full' {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const value = typeof first === 'string' ? first : (first as { value?: string } | undefined)?.value;
  return value === 'full' ? 'full' : 'stage';
}

/**
 * البنر الرئيسي لواحة. شكلان:
 * - stage: العنوان والجملة والزر على 5 أعمدة، والصورة في إطار شعري على 7، بلا نص فوق الصورة.
 * - full: الصورة بعرض الشاشة والنص في لوح ورقي عند البداية.
 * العنوان يصعد كلمة كلمة عند فتح الصفحة (CSS فقط، يتوقف مع تقليل الحركة).
 */
export const WahaHero = memo(function WahaHero({ data }: WahaHeroProps) {
  const { locale } = useTranslation();
  const title = text(data.title, locale);
  const description = text(data.description, locale);
  const layout = layoutOf(data.layout);
  const words = title.split(/\s+/).filter(Boolean);

  return (
    <div className={`waha-hero waha-hero--${layout}`}>
      <div className="container waha-hero__grid">
        <div className="waha-hero__text">
          {title && (
            <h2 className="waha-hero__title" aria-label={title}>
              {words.map((word, i) => (
                <Fragment key={`${word}-${i}`}>
                  <span className="waha-word" aria-hidden="true">
                    <span className="waha-word__i" style={{ ['--w' as string]: i }}>
                      {word}
                    </span>
                  </span>
                  {i < words.length - 1 ? ' ' : null}
                </Fragment>
              ))}
            </h2>
          )}
          {description && <p className="waha-hero__lead">{description}</p>}
          <div className="waha-hero__actions">
            <Action to={href(data.button_url)}>{text(data.button_text, locale)}</Action>
            <Action to={href(data.secondary_url)} variant="outline">
              {text(data.secondary_text, locale)}
            </Action>
          </div>
        </div>
        {data.image && (
          <div className="waha-hero__media">
            <Image
              src={data.image}
              mobileSrc={data.mobile_image || undefined}
              alt={title || ''}
              className="h-full w-full"
              sizes={layout === 'full' ? '100vw' : '(min-width: 1024px) 58vw, 100vw'}
              srcSetWidths={[640, 960, 1280, 1920]}
              noWrapper
              priority
            />
          </div>
        )}
      </div>
    </div>
  );
});
