import BasePage from './base-page';

/** صفحة السلة: تحديث الأسعار وشريط الشحن المجاني بعد أي تعديل */
class Cart extends BasePage {
    onReady() {
        salla.cart.event.onUpdated(summary => this.updateCart(summary));
    }

    /** @param {import("@salla.sa/twilight/types/api/cart").CartSummary} cartData */
    updateCart(cartData) {
        // إذا فرغت السلة نعيد تحميل الصفحة لعرض حالة السلة الفارغة
        if (!cartData.count) {
            return window.location.reload();
        }
        (cartData.items || []).forEach(item => {
            const form = document.getElementById(`item-${item.id}`);
            if (!form) return;
            const total = form.querySelector('.item-total');
            if (total) total.innerHTML = salla.money(item.detailed_offers?.length ? item.total_special_price : item.total);
        });
        this.updateFreeShipping(cartData.free_shipping_bar);
    }

    updateFreeShipping(bar) {
        const box = document.getElementById('free-shipping');
        if (!box) return;
        box.classList.toggle('hidden', !bar);
        if (!bar) return;

        const isFree = bar.has_free_shipping;
        document.getElementById('free-shipping-bar')?.classList.toggle('hidden', isFree);
        document.getElementById('free-shipping-applied')?.classList.toggle('hidden', !isFree);
        const progress = box.querySelector('.progress__bar');
        if (progress) progress.style.transform = `scaleX(${Math.min(100, Math.max(0, bar.percent)) / 100})`;
        const msg = document.getElementById('free-shipping-msg');
        if (msg) {
            msg.innerHTML = isFree
                ? salla.lang.get('pages.cart.has_free_shipping')
                : salla.lang.get('pages.cart.free_shipping_alert', {amount: salla.money(bar.remaining)});
        }
    }
}

Cart.initiateWhenReady(['cart']);
