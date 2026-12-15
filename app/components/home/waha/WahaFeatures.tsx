import { memo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { SectionHead, text } from './shared';

interface Feature {
  icon?: string;
  title?: unknown;
  description?: unknown;
}

export interface WahaFeaturesProps {
  data: { title?: unknown; items?: Feature[]; [key: string]: unknown };
}

/** سجل مزايا المتجر: أعمدة مفصولة بخطوط شعرية، أيقونة وعنوان وسطر. التاجر يكتب المزايا الحقيقية. */
export const WahaFeatures = memo(function WahaFeatures({ data }: WahaFeaturesProps) {
  const { locale } = useTranslation();
  const items = (data.items ?? []).filter((f) => text(f?.title, locale));
  if (!items.length) return null;

  return (
    <div className="container waha-features">
      <SectionHead title={text(data.title, locale)} />
      <ul className={`waha-features__list count-${Math.min(items.length, 4)}`}>
        {items.map((f, i) => (
          <li className="waha-features__item" key={i}>
            <div className="waha-features__head">
              {f.icon ? <i className={`${f.icon} waha-features__icon`} aria-hidden="true" /> : null}
              <h3 className="waha-features__title">{text(f.title, locale)}</h3>
            </div>
            {text(f.description, locale) && (
              <p className="waha-features__text">{text(f.description, locale)}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
});
