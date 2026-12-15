import { useEffect, type ComponentProps } from 'react';
import { ProductCard as EngineProductCard } from '@salla.sa/twilight-theme-engine/product';
import { registerNativeBookingHook } from '../../lib/nativeBooking';

type ProductCardProps = ComponentProps<typeof EngineProductCard>;

/**
 * كرت المنتج الذي تستخدمه أقسام الثيم وصفحة القوائم.
 * يرسم كرت المحرك، والمحرك يحوّله إلى كرت واحة (`WahaProductCard`) لأن app/router.tsx
 * يسجّله في registry `product:card`. بهذا تمر كل الكروت من نفس المكان.
 * داخل تطبيق سلة، زر "احجز الآن" لمنتج الحجز يفتح الحجز الأصلي (`lib/nativeBooking.ts`).
 */
export function ProductCard(props: ProductCardProps) {
  useEffect(() => {
    registerNativeBookingHook();
  }, []);
  return <EngineProductCard {...props} />;
}
