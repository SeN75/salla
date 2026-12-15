import { memo } from 'react';
import { Image } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Action, href, text } from './shared';

export interface WahaSplitProps {
  data: {
    image?: string;
    title?: unknown;
    description?: unknown;
    button_text?: unknown;
    button_url?: unknown;
    reverse?: boolean;
    dark?: boolean;
    [key: string]: unknown;
  };
}

/** بنر مقسوم: صورة على 7 أعمدة ونص على 5، أو بالعكس. نسخة داكنة اختيارية (لوح حبر). */
export const WahaSplit = memo(function WahaSplit({ data }: WahaSplitProps) {
  const { locale } = useTranslation();
  const title = text(data.title, locale);
  const description = text(data.description, locale);
  if (!data.image && !title) return null;

  return (
    <div
      className={`container waha-split${data.reverse ? ' waha-split--reverse' : ''}${data.dark ? ' waha-split--dark' : ''}`}
    >
      {data.image && (
        <div className="waha-split__media">
          <Image src={data.image} alt={title || ''} className="h-full w-full" noWrapper sizes="(min-width: 1024px) 58vw, 100vw" srcSetWidths={[640, 960, 1280, 1600]} />
        </div>
      )}
      <div className="waha-split__text">
        {title && <h2 className="waha-split__title s-block__title">{title}</h2>}
        {description && <p className="waha-split__lead">{description}</p>}
        <Action to={href(data.button_url)} variant={data.dark ? 'paper' : 'ink'}>
          {text(data.button_text, locale)}
        </Action>
      </div>
    </div>
  );
});
