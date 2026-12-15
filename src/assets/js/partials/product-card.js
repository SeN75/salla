/**
 * بطاقة المنتج الخاصة بثيم واحة.
 *
 * مكونات Twilight (salla-products-list و salla-products-slider) تستخدم تلقائياً
 * عنصراً اسمه `custom-salla-product-card` إن كان معرّفاً، فبتعريفه هنا تتغير
 * بطاقة المنتج في كل المتجر: الرئيسية، التصنيفات، البحث، المفضلة، المنتجات المشابهة.
 */
class WahaProductCard extends HTMLElement {
    connectedCallback() {
        this.product = this.product || JSON.parse(this.getAttribute('product') || '{}');
        if (window.app?.status === 'ready') {
            this.onReady();
        } else {
            document.addEventListener('theme::ready', () => this.onReady(), {once: true});
        }
    }

    onReady() {
        this.placeholder = salla.url.asset(salla.config.get('theme.settings.placeholder'));
        this.render();
        salla.lang.onLoaded(() => this.render());
    }

    t(key, fallback = '') {
        const value = salla.lang.get(key);
        return value && value !== key ? value : fallback;
    }

    escape(str = '') {
        return String(str).replace(/[&"'<>]/g, c => ({'&': '&amp;', '"': '&quot;', "'": '&#39;', '<': '&lt;', '>': '&gt;'}[c]));
    }

    money(price) {
        if (!price || Number(price) === 0) {
            return salla.config.get('store.settings.product.show_price_as_dash') ? '-' : '';
        }
        return salla.money(price);
    }

    /** نسبة الخصم المئوية، تُعرض كشارة على الصورة */
    discountPercent() {
        const p = this.product;
        if (!p.is_on_sale || !p.regular_price || !p.sale_price) return 0;
        return Math.round((1 - Number(p.sale_price) / Number(p.regular_price)) * 100);
    }

    badges() {
        const p = this.product;
        const list = [];
        const percent = this.discountPercent();
        if (p.is_out_of_stock) {
            list.push(`<span class="wpc-badge wpc-badge--muted">${this.t('pages.products.out_of_stock', 'نفدت الكمية')}</span>`);
        } else if (percent > 0) {
            list.push(`<span class="wpc-badge wpc-badge--sale">-${salla.helpers.number(percent)}٪</span>`);
        }
        const promo = p.preorder?.label || p.promotion_title;
        if (promo) list.push(`<span class="wpc-badge">${this.escape(promo)}</span>`);
        return list.length ? `<div class="wpc-badges">${list.join('')}</div>` : '';
    }

    price() {
        const p = this.product;
        if (p.donation?.can_donate) return '';
        if (p.is_on_sale) {
            return `<div class="wpc-price"><b class="wpc-price__now is-sale">${this.money(p.sale_price)}</b><s class="wpc-price__old">${this.money(p.regular_price)}</s></div>`;
        }
        if (p.starting_price) {
            return `<div class="wpc-price"><small class="wpc-price__from">${this.t('pages.products.starting_price', 'يبدأ من')}</small><b class="wpc-price__now">${this.money(p.starting_price)}</b></div>`;
        }
        return `<div class="wpc-price"><b class="wpc-price__now">${this.money(p.price)}</b></div>`;
    }

    addLabel() {
        const p = this.product;
        if (p.add_to_cart_label) return p.add_to_cart_label;
        if (p.has_preorder_campaign) return this.t('pages.products.pre_order_now');
        if (p.status === 'sale' && p.type === 'booking') return this.t('pages.cart.book_now');
        if (p.status === 'sale') return this.t('pages.cart.add_to_cart', 'أضف للسلة');
        return this.t('pages.products.out_of_stock', 'نفدت الكمية');
    }

    render() {
        const p = this.product;
        if (!p?.id) return;

        const name = this.escape(p.name);
        const image = p.image?.url || p.thumbnail || this.placeholder || '';
        const isPlaceholder = salla.url.is_placeholder?.(image);
        const inWishlist = !salla.config.isGuest() && salla.storage.get('salla::wishlist', []).includes(Number(p.id));
        const canAdd = p.status === 'sale' && !p.is_out_of_stock;

        this.classList.add('s-product-card-entry', 'waha-card');
        this.classList.toggle('is-out', !!p.is_out_of_stock);
        this.id = p.id;

        this.innerHTML = `
            <div class="wpc-media">
                <a href="${p.url}" class="wpc-media__link" aria-label="${name}">
                    <img src="${image}" alt="${this.escape(p.image?.alt || p.name)}" loading="lazy"
                         class="wpc-media__img ${isPlaceholder ? 'is-placeholder' : ''}">
                </a>
                ${this.badges()}
                <salla-button shape="icon" fill="none" aria-label="wishlist"
                              class="wpc-wishlist ${inWishlist ? 'is-added' : ''}" data-id="${p.id}"
                              onclick="salla.wishlist.toggle(${p.id})">
                    <i class="sicon-heart"></i>
                </salla-button>
                ${canAdd ? `
                <div class="wpc-quick">
                    <salla-add-product-button width="wide" product-id="${p.id}"
                                              product-status="${p.status}" product-type="${p.type}">
                        <i class="sicon-shopping-bag"></i>
                        <span>${this.escape(this.addLabel())}</span>
                    </salla-add-product-button>
                </div>` : ''}
            </div>
            <div class="wpc-body">
                ${p.rating?.stars ? `<div class="wpc-rating"><i class="sicon-star2"></i>${p.rating.stars}</div>` : ''}
                <h3 class="wpc-title"><a href="${p.url}">${name}</a></h3>
                ${p.subtitle ? `<p class="wpc-subtitle">${this.escape(p.subtitle)}</p>` : ''}
                <div class="wpc-footer">
                    ${this.price()}
                    ${canAdd ? `
                    <salla-add-product-button class="wpc-add-mini" shape="icon" product-id="${p.id}"
                                              product-status="${p.status}" product-type="${p.type}" aria-label="${this.escape(this.addLabel())}">
                        <i class="sicon-shopping-bag"></i>
                    </salla-add-product-button>` : ''}
                </div>
            </div>`;

        // تحديث فوري لشكل زر المفضلة دون انتظار رد الخادم
        this.querySelector('.wpc-wishlist')?.addEventListener('click', e => e.currentTarget.classList.toggle('is-added'));
    }
}

if (!customElements.get('custom-salla-product-card')) {
    customElements.define('custom-salla-product-card', WahaProductCard);
}
