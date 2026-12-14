import BasePage from './base-page';

/** صفحة المنتج وصفحات قوائم المنتجات */
class Product extends BasePage {
    onReady() {
        this.initPriceUpdates();
    }

    /** تحديث السعر عند تغيير خيارات المنتج */
    initPriceUpdates() {
        const form = document.querySelector('.product-form');
        if (!form) return;

        form.addEventListener('change', () => {
            const isComplete = Array.from(form.elements).every(el => !el.willValidate || el.validity.valid);
            isComplete && salla.product.getPrice(new FormData(form));
        });

        salla.product.event.onPriceUpdated(res => {
            const data = res.data;
            const total = document.querySelector('.total-price');
            const before = document.querySelector('.before-price');
            if (total) total.innerHTML = salla.money(data.price);
            if (before) {
                before.innerHTML = data.has_sale_price ? salla.money(data.regular_price) : '';
                total?.classList.toggle('text-danger', !!data.has_sale_price);
            }
        });
    }
}

Product.initiateWhenReady(['product.single']);
