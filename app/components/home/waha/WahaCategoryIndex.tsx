import { memo } from 'react';
import { Image, Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { SectionHead, text } from './shared';

interface Category {
  id?: number | string;
  name?: string;
  url?: string;
  image?: string;
}

export interface WahaCategoryIndexProps {
  data: { title?: unknown; categories?: Category[]; show_images?: boolean; [key: string]: unknown };
}

/**
 * فهرس التصنيفات: كل تصنيف سطر بخط العناوين الكبير، مفصول بخط شعري، مرقّم.
 * عند المرور يمتلئ السطر بالحبر وتظهر صورة التصنيف (إن وُجدت) عند النهاية.
 */
export const WahaCategoryIndex = memo(function WahaCategoryIndex({ data }: WahaCategoryIndexProps) {
  const { locale } = useTranslation();
  const categories = (data.categories ?? []).filter((c) => c?.name && c?.url);
  if (!categories.length) return null;
  const showImages = data.show_images !== false;

  return (
    <div className="container waha-cats">
      <SectionHead title={text(data.title, locale)} />
      <ol className="waha-cats__list">
        {categories.map((cat, i) => (
          <li key={cat.id ?? cat.url} className="waha-cats__item">
            <Link to={cat.url!} className="waha-cats__link">
              <span className="waha-cats__num" aria-hidden="true">
                {(i + 1).toLocaleString(locale, { minimumIntegerDigits: 2 })}
              </span>
              <span className="waha-cats__name">{cat.name}</span>
              {showImages && cat.image ? (
                <span className="waha-cats__thumb" aria-hidden="true">
                  <Image src={cat.image} alt="" className="h-full w-full" noWrapper sizes="120px" />
                </span>
              ) : null}
              <i className="sicon-arrow-left waha-cats__arrow" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
});
