import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { WahaProductCard, discountPercent } from '../../../app/components/product/WahaProductCard';
import { PRODUCT_IMAGE_PLACEHOLDER } from '../../../app/lib/productImage';

const wishlistState = { ids: [] as number[] };
const toggle = vi.fn((id: number) => {
  wishlistState.ids = wishlistState.ids.includes(id)
    ? wishlistState.ids.filter((x) => x !== id)
    : [...wishlistState.ids, id];
  return Promise.resolve(true);
});

vi.mock('@salla.sa/twilight-components-react/add-product-button', () => ({
  SallaAddProductButton: (props: { productStatus?: string; productId?: number }) => (
    <button data-testid="add" data-status={props.productStatus} data-id={props.productId} />
  ),
}));
vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Image: ({ src, alt }: { src?: string; alt: string }) => <img data-testid="img" src={src} alt={alt} />,
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useAsset', () => ({
  useAsset: () => ({ isPlaceholder: (url?: string) => url === PRODUCT_IMAGE_PLACEHOLDER }),
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useHostAttributes', () => ({
  useHostAttributes: () => () => {},
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useMoney', () => ({
  useMoney: () => ({ format: (v: unknown) => `${v} SAR` }),
}));
vi.mock('@salla.sa/twilight-theme-engine/hooks/useWishlist', () => ({
  useWishlist: () => ({ has: (id: number) => wishlistState.ids.includes(id), toggle }),
}));
vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k, locale: 'en' }),
}));
vi.mock('@salla.sa/twilight-theme-engine/providers', () => ({
  useTwilight: () => ({ store: {}, theme: { settings: {} }, currency: { code: 'SAR' } }),
}));

const base = {
  id: 42,
  name: 'Leather bag',
  url: '/p42',
  price: 300,
  regular_price: 300,
  sale_price: null,
  is_on_sale: false,
  is_out_of_stock: false,
  status: 'sale',
  type: 'product',
  image: { url: 'https://example.com/bag.jpg' },
} as never;

beforeEach(() => {
  wishlistState.ids = [];
  toggle.mockClear();
  cleanup();
});

describe('discountPercent', () => {
  it('reads the field when the API sends it', () => {
    expect(discountPercent({ is_on_sale: true, sale_price: 80, regular_price: 100, discount_percentage: '25%' })).toBe(25);
  });
  it('works it out from the two prices otherwise', () => {
    expect(discountPercent({ is_on_sale: true, sale_price: 75, regular_price: 100 })).toBe(25);
  });
  it('is 0 when nothing is off', () => {
    expect(discountPercent({ is_on_sale: false, sale_price: null, regular_price: 100 })).toBe(0);
    expect(discountPercent({ is_on_sale: true, sale_price: 120, regular_price: 100 })).toBe(0);
  });
});

describe('WahaProductCard', () => {
  it('links the name and shows the price', () => {
    const { getByText, container } = render(<WahaProductCard product={base} />);
    expect(getByText('Leather bag').closest('a')?.getAttribute('href')).toBe('/p42');
    expect(container.querySelector('.s-product-card-price')?.textContent).toBe('300 SAR');
  });

  it('shows the placeholder for a product with no photo', () => {
    const { getByTestId } = render(
      <WahaProductCard product={{ ...(base as object), image: {} } as never} />
    );
    expect(getByTestId('img').getAttribute('src')).toBe(PRODUCT_IMAGE_PLACEHOLDER);
  });

  it('shows a discount badge and both prices on sale', () => {
    const sale = { ...(base as object), is_on_sale: true, sale_price: 240 } as never;
    const { getByText, container } = render(<WahaProductCard product={sale} />);
    expect(getByText(/خصم/).textContent).toContain('20');
    expect(container.querySelector('.s-product-card-sale-price h4')?.textContent).toBe('240 SAR');
    expect(container.querySelector('.s-product-card-sale-price span')?.textContent).toBe('300 SAR');
  });

  it('offers "notify me" and marks the card when out of stock', () => {
    const out = { ...(base as object), is_out_of_stock: true } as never;
    const { getByTestId, container } = render(<WahaProductCard product={out} />);
    expect(getByTestId('add').getAttribute('data-status')).toBe('out-and-notify');
    expect(container.querySelector('.waha-card--out')).not.toBeNull();
    expect(container.querySelector('.waha-card__badge--out')).not.toBeNull();
  });

  it('toggles the wishlist with a real button that reports its state', () => {
    const { getByRole, rerender } = render(<WahaProductCard product={base} />);
    const wish = getByRole('button', { name: 'Add or remove to wishlist' });
    expect(wish.getAttribute('aria-pressed')).toBe('false');
    expect(wish.getAttribute('data-id')).toBe('42');
    fireEvent.click(wish);
    expect(toggle).toHaveBeenCalledWith(42);
    rerender(<WahaProductCard product={{ ...(base as object) } as never} />);
    expect(getByRole('button', { name: 'Add or remove to wishlist' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('treats a numeric-string id as the same product', () => {
    wishlistState.ids = [42];
    const { getByRole } = render(<WahaProductCard product={{ ...(base as object), id: '42' } as never} />);
    expect(getByRole('button', { name: 'Add or remove to wishlist' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('hides the add button when asked', () => {
    const { queryByTestId } = render(<WahaProductCard product={base} withoutAddButton />);
    expect(queryByTestId('add')).toBeNull();
  });

  it('uses the horizontal modifier for list cards', () => {
    const { container } = render(<WahaProductCard product={base} layout="horizontal" />);
    expect(container.querySelector('.waha-card--horizontal.s-product-card-horizontal')).not.toBeNull();
  });
});
