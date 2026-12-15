import { memo, useCallback, type ReactNode } from 'react';
import { SallaAddProductButton } from '@salla.sa/twilight-components-react/add-product-button';
import { Image } from '@salla.sa/twilight-theme-engine/common';
import type { ProductCardProps } from '@salla.sa/twilight-theme-engine/product';
import { useAsset } from '@salla.sa/twilight-theme-engine/hooks/useAsset';
import { useHostAttributes } from '@salla.sa/twilight-theme-engine/hooks/useHostAttributes';
import { useMoney } from '@salla.sa/twilight-theme-engine/hooks/useMoney';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { withImageFallback } from '../../lib/productImage';

const SRCSET_WIDTHS = [300, 450, 600, 900] as const;
const SIZES = '(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw';
const WIDE_SIZES = '(min-width: 1024px) 50vw, 100vw';

/** نسبة الخصم: من الحقل إن وصل، وإلا من السعرين. 0 إن لم يكن هناك خصم حقيقي. */
export function discountPercent(product: Pick<Product, 'is_on_sale' | 'sale_price' | 'regular_price' | 'discount_percentage'>): number {
  if (!product.is_on_sale || !product.sale_price) return 0;
  const fromField = Number.parseFloat(String(product.discount_percentage ?? '').replace(/[^\d.]/g, ''));
  if (Number.isFinite(fromField) && fromField > 0) return Math.round(fromField);
  const regular = Number(product.regular_price);
  const sale = Number(product.sale_price);
  if (!regular || !sale || sale >= regular) return 0;
  return Math.round(((regular - sale) / regular) * 100);
}

/**
 * كرت منتج واحة (يحل محل كرت المحرك في كل مكان عبر registry `product:card`).
 * مبني على كرت المحرك (tailwind/components/product/ProductCard.tsx في المحرك، انظر FORKS.md)
 * ويحتفظ بأسماء كلاسات s-product-card-* حتى تبقى تخطيطات القوائم والشبكات تعمل، مع هذه الفروق:
 * - صورة بإطار شعري ونسبة يحددها إعداد التاجر، وتكبير بطيء عند المرور.
 * - شارات الصورة نصية مربعة: العرض/الطلب المسبق، "خصم N٪"، "نفدت الكمية".
 * - زر المفضلة زر حقيقي مربع في زاوية الصورة بكل الأشكال، بحالة aria-pressed.
 * - السعر والتقييم في سطر واحد، والسعر بخط المتجر.
 * - زر الإضافة للسلة بحدود حبر يمتلئ عند المرور.
 * لا يرسم كرت المحرك داخله (يلتف على نفسه عبر الـ registry).
 */
export const WahaProductCard = memo(function WahaProductCard(props: ProductCardProps) {
  const {
    layout = 'vertical',
    className = '',
    withQuantity = false,
    withoutAddButton = false,
    index = 0,
    imagePriority = false,
    sizes,
  } = props;
  const { product } = withImageFallback(props.product);
  const { format } = useMoney();
  const { t, locale } = useTranslation();
  const { store, theme, currency } = useTwilight();
  const wishlist = useWishlist();
  const { isPlaceholder } = useAsset();
  const addButtonRef = useHostAttributes({ fill: 'outline', width: 'wide' });

  const id = Number(product.id);
  const inWishlist = wishlist.has(id);
  const onWishlist = useCallback(() => {
    wishlist.toggle(id);
  }, [wishlist, id]);

  const isHorizontal = layout === 'horizontal';
  const isWide = layout === 'fullImage' || layout === 'minimal';
  const fitType = store?.settings?.product?.fit_type;
  const placeholder = isPlaceholder(product.image?.url);
  const fit = placeholder ? 'contain' : fitType || 'cover';

  const notifyInCard = theme?.settings?.notify_when_available_in_card !== false;
  const addStatus =
    notifyInCard &&
    product.is_out_of_stock &&
    product.type !== 'donating' &&
    product.type !== 'financial_support'
      ? 'out-and-notify'
      : product.status;

  const priceOptions = { currency: currency?.code ?? product.currency };
  const discount = discountPercent(product);
  const preorderLabel =
    typeof product.preorder?.label === 'string' ? (product.preorder.label as string) : undefined;

  const badges: ReactNode[] = [];
  if (preorderLabel || product.promotion_title) {
    badges.push(
      <span key="promo" className="waha-card__badge s-product-card-promotion-title">
        {preorderLabel ?? product.promotion_title}
      </span>
    );
  }
  if (discount > 0) {
    badges.push(
      <span key="sale" className="waha-card__badge waha-card__badge--sale">
        {t('pages.products.discount', 'خصم')} {discount.toLocaleString(locale)}٪
      </span>
    );
  }
  if (product.is_out_of_stock) {
    badges.push(
      <span key="out" className="waha-card__badge waha-card__badge--out">
        {t('pages.products.out_of_stock', 'Out of Stock')}
      </span>
    );
  } else if (withQuantity && product.quantity) {
    badges.push(
      <span key="qty" className="waha-card__badge waha-card__badge--quiet">
        {t('pages.products.remained', 'Remained')} {Number(product.quantity).toLocaleString(locale)}
      </span>
    );
  }

  let price: ReactNode;
  if (product.donation?.can_donate) {
    price = null;
  } else if (product.is_on_sale && product.sale_price) {
    price = (
      <div className="waha-card__price s-product-card-sale-price">
        <h4>{format(product.sale_price, priceOptions)}</h4>
        {product.regular_price ? <span>{format(product.regular_price, priceOptions)}</span> : null}
      </div>
    );
  } else if (product.starting_price) {
    price = (
      <div className="waha-card__price s-product-card-starting-price">
        <p>{t('pages.products.starting_price', 'Starting from')}</p>
        <h4>{format(product.starting_price, priceOptions)}</h4>
      </div>
    );
  } else {
    price = (
      <div className="waha-card__price">
        <h4 className="s-product-card-price">{format(product.price, priceOptions)}</h4>
      </div>
    );
  }

  const classes = [
    's-product-card',
    's-product-card-entry',
    'waha-card',
    `waha-card--${isHorizontal ? 'horizontal' : isWide ? 'wide' : 'vertical'}`,
    isHorizontal ? 's-product-card-horizontal' : 's-product-card-vertical',
    fitType && !isWide ? 's-product-card-fit-height' : '',
    product.donation ? 's-product-card-donation' : '',
    product.is_out_of_stock ? 's-product-card-out-of-stock waha-card--out' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      id={`product-card-${product.id}`}
      className={classes}
      data-product-id={product.id}
      style={{ ['--i' as string]: index % 6 }}
    >
      <div className="waha-card__media s-product-card-image">
        <a href={product.url} className="waha-card__media-link" tabIndex={-1} aria-hidden="true">
          <Image
            className={`waha-card__img s-product-card-image-${fit}`}
            src={product.image?.url}
            alt={product.image?.alt || product.name}
            width={600}
            height={600}
            sizes={sizes ?? (isWide ? WIDE_SIZES : SIZES)}
            srcSetWidths={SRCSET_WIDTHS}
            aspectRatio="1/1"
            priority={imagePriority}
          />
        </a>
        {badges.length > 0 && <div className="waha-card__badges">{badges}</div>}
        <button
          type="button"
          className={`waha-card__wish${inWishlist ? ' is-on' : ''}`}
          data-id={product.id}
          aria-pressed={inWishlist}
          aria-label={t('pages.wishlist.toggle', 'Add or remove to wishlist')}
          onClick={onWishlist}
        >
          <i className={inWishlist ? 'sicon-heart-fill' : 'sicon-heart'} aria-hidden="true" />
        </button>
      </div>

      <div className="waha-card__body s-product-card-content">
        <div className="s-product-card-content-main">
          <h3 className="waha-card__title s-product-card-content-title">
            <a href={product.url}>{product.name}</a>
          </h3>
          {product.subtitle && layout !== 'minimal' && (
            <p className="waha-card__subtitle s-product-card-content-subtitle">{product.subtitle}</p>
          )}
        </div>

        <div className="waha-card__meta s-product-card-content-sub">
          {price}
          {product.rating?.stars ? (
            <span className="waha-card__rating s-product-card-rating">
              <i className="sicon-star2" aria-hidden="true" />
              <span>{product.rating.stars}</span>
            </span>
          ) : null}
        </div>

        {!withoutAddButton && (
          <div className="waha-card__actions">
            <SallaAddProductButton
              ref={addButtonRef}
              className="waha-card__add"
              fill="outline"
              width="wide"
              productId={product.id}
              productStatus={addStatus}
              productType={product.type}
              hasPreOrder={product.has_preorder_campaign}
            />
          </div>
        )}
      </div>
    </article>
  );
});

export default WahaProductCard;
