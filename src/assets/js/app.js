/**
 * السكربت العام للثيم — يُحمَّل في كل الصفحات.
 * SDK سلة (window.salla) يُحقن تلقائياً من المنصة، ونبدأ بعد salla.onReady.
 */
import Motion from './partials/motion';

// الحركة تبدأ فوراً مع تحميل الصفحة، دون انتظار SDK سلة
new Motion();

class App {
    constructor() {
        this.status = 'loading';
        window.app = this;
    }

    init() {
        this.initMobileMenu();
        this.initStickyHeader();
        this.initNotifier();
        this.initCartEvents();
        this.initSortSelect();

        this.status = 'ready';
        document.dispatchEvent(new CustomEvent('theme::ready'));
        salla.log('Theme(Waha):: ready 🌴');
    }

    /** فتح/إغلاق درج قائمة الجوال */
    initMobileMenu() {
        const drawer = document.getElementById('mobile-menu');
        if (!drawer) return;

        const toggle = (open = !drawer.classList.contains('is-open')) => {
            drawer.classList.toggle('is-open', open);
            drawer.setAttribute('aria-hidden', String(!open));
            document.body.classList.toggle('overflow-hidden', open);
            document.querySelectorAll('[aria-controls="mobile-menu"]')
                .forEach(btn => btn.setAttribute('aria-expanded', String(open)));
        };

        document.querySelectorAll('[data-toggle-menu]').forEach(el => el.addEventListener('click', () => toggle()));
        document.addEventListener('keydown', e => e.key === 'Escape' && toggle(false));
    }

    /** إضافة ظل للهيدر عند التمرير إذا كان مثبتاً */
    initStickyHeader() {
        if (!window.waha?.stickyHeader) return;
        const header = document.getElementById('store-header');
        if (!header) return;
        const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
        window.addEventListener('scroll', onScroll, {passive: true});
        onScroll();
    }

    /** رسائل التنبيه (نجاح/خطأ) القادمة من SDK سلة */
    initNotifier() {
        salla.notify.setNotifier((message, type) => {
            const toast = document.createElement('div');
            toast.className = `toast toast--${type === 'error' ? 'error' : 'success'}`;
            toast.setAttribute('role', 'status');
            toast.textContent = message;
            document.body.appendChild(toast);
            requestAnimationFrame(() => toast.classList.add('is-visible'));
            setTimeout(() => {
                toast.classList.remove('is-visible');
                setTimeout(() => toast.remove(), 300);
            }, 3500);
        });
    }

    initCartEvents() {
        // عدّاد السلة في شريط الجوال السفلي
        salla.cart.event.onUpdated(summary => {
            document.querySelectorAll('[data-cart-count]').forEach(el => {
                el.textContent = salla.helpers.number(summary.count);
                el.classList.toggle('hidden', !summary.count);
                // نبضة صغيرة على العدّاد عند التغيير
                el.classList.remove('is-bump');
                void el.offsetWidth;
                el.classList.add('is-bump');
            });
        });

        // تحريك صورة المنتج نحو أيقونة السلة عند الإضافة
        salla.cart.event.onItemAdded((response, productId) => {
            const image = document.querySelector(`#product-${productId} img`);
            image && document.querySelector('salla-cart-summary')?.animateToCart(image);
        });
    }

    /** قائمة الترتيب في صفحة المنتجات */
    initSortSelect() {
        const select = document.getElementById('product-filter');
        const list = document.querySelector('salla-products-list');
        if (!select || !list) return;
        select.addEventListener('change', () => list.setAttribute('sort-by', select.value));
    }
}

salla.onReady(() => new App().init());
