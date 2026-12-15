/**
 * طبقة الحركة في ثيم واحة.
 *
 * القواعد:
 * - المحتوى ظاهر دائماً بدون JavaScript: الإخفاء قبل الظهور مشروط بكلاس js على html و has-motion على body.
 * - نحرّك transform و opacity و clip-path فقط.
 * - من فعّل "تقليل الحركة" في جهازه لا يرى أي حركة، ويظهر له كل شيء فوراً.
 * - التاجر يقدر يوقف الحركة كلها من إعدادات الثيم (enable_animations).
 */
const REVEAL_SELECTORS = [
    // رؤوس الأقسام: الخط السميك يُرسم ثم يرتفع العنوان
    ['.section-head, .listing-head', 'head'],
    // الصور: تنكشف بمسحة من جهة البداية
    ['.hero-slide__media, .split-banner__media, .promo-banner__frame, .category-tile__frame, .product-gallery', 'wipe'],
    // العناصر المتتابعة: ترتفع واحداً بعد الآخر
    ['.hero-slide__text > *, .cat-index > li, .feature-item, .quote, .category-tile__text, .promo-banner__title, .split-banner__content > *, .countdown-offer__head > *, .brands-strip > li, .product-info > *, .store-footer__mast > *', 'rise'],
];

// العناوين الكبيرة: تُقسَّم إلى كلمات ترتفع كلمة بعد كلمة (لا نقسم الحروف: العربية متصلة)
const WORD_SELECTORS = '.hero-slide__title, .section-title, .split-banner__title, .countdown-offer__title, .store-footer__name, .page-title';
// الصور التي تتحرك مع التمرير (Parallax)
const PARALLAX_SELECTORS = '.hero-slide__media, .split-banner__media, .promo-banner__frame, .category-tile__frame';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default class Motion {
    constructor() {
        this.enabled = document.body.classList.contains('has-motion') && !reduced() && 'IntersectionObserver' in window;
        window.wahaReveal = el => this.observe(el);
        if (!this.enabled) return;

        this.io = new IntersectionObserver(entries => entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-in');
            this.io.unobserve(entry.target);
        }), {rootMargin: '0px 0px -8% 0px', threshold: 0.05});

        this.splitWords(document);
        this.tag(document);
        this.initHeroSlides();
        this.initHeaderOnScroll();
        this.initParallax();
        this.initProgress();
    }

    /** يضع data-reveal على العناصر ويرقّم الإخوة لتتابع الظهور (--i) */
    tag(root) {
        REVEAL_SELECTORS.forEach(([selector, kind]) => {
            root.querySelectorAll(selector).forEach(el => {
                if (el.hasAttribute('data-reveal')) return;
                el.setAttribute('data-reveal', kind);
                const siblings = [...el.parentElement.children].filter(c => c.matches(selector));
                el.style.setProperty('--i', Math.min(siblings.indexOf(el), 8));
                this.io.observe(el);
            });
        });
    }

    /** يلف كل كلمة في عنوان بـ span حتى ترتفع من خلف حافة مخفية */
    splitWords(root) {
        root.querySelectorAll(WORD_SELECTORS).forEach(el => {
            if (el.dataset.split || el.children.length) return;
            const words = el.textContent.trim().split(/\s+/);
            el.setAttribute('aria-label', el.textContent.trim());
            el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span class="w__i" style="--w:${i}">${w.replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[c]))}</span></span>`).join(' ');
            el.dataset.split = 'true';
            // العنوان داخل رأس قسم يتبع رأسه، وغيره يُراقَب وحده
            if (!el.closest('.section-head, .listing-head')) {
                el.setAttribute('data-reveal', 'words');
                this.io.observe(el);
            }
        });
    }

    /** الصور تنزلق ببطء أبطأ من الصفحة (عمق) */
    initParallax() {
        const frames = [...document.querySelectorAll(PARALLAX_SELECTORS)];
        if (!frames.length) return;
        const active = new Set();
        const vis = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting ? active.add(e.target) : active.delete(e.target)), {rootMargin: '10% 0px'});
        frames.forEach(f => { f.classList.add('has-parallax'); vis.observe(f); });
        let ticking = false;
        const update = () => {
            const vh = window.innerHeight;
            active.forEach(f => {
                const r = f.getBoundingClientRect();
                // -1 عندما يكون الإطار أسفل الشاشة، 1 عندما يخرج من أعلاها
                const p = Math.max(-1, Math.min(1, ((vh / 2) - (r.top + r.height / 2)) / ((vh + r.height) / 2)));
                f.style.setProperty('--py', p.toFixed(3));
            });
            ticking = false;
        };
        window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, {passive: true});
        update();
    }

    /** شريط رفيع بلون المتجر أعلى الصفحة يمتلئ مع التمرير */
    initProgress() {
        const bar = document.createElement('div');
        bar.className = 'scroll-progress';
        bar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(bar);
        let ticking = false;
        const update = () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
            ticking = false;
        };
        window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, {passive: true});
        update();
    }

    /** تستدعيه بطاقة المنتج عند رسمها (البطاقات تُبنى بعد تحميل الصفحة) */
    observe(el) {
        if (!this.enabled || el.hasAttribute('data-reveal')) return;
        el.setAttribute('data-reveal', 'card');
        const index = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
        el.style.setProperty('--i', Math.max(0, index) % 4);
        this.io.observe(el);
    }

    /** عند تبديل شريحة الواجهة يعيد النص حركة الدخول */
    initHeroSlides() {
        document.querySelectorAll('.hero-slide').forEach(slide => {
            new MutationObserver(() => {
                if (!slide.classList.contains('swiper-slide-active')) return;
                slide.querySelectorAll('[data-reveal]').forEach(el => {
                    el.classList.remove('is-in');
                    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
                });
            }).observe(slide, {attributes: true, attributeFilter: ['class']});
        });
    }

    /** الترويسة تختفي عند النزول وتعود عند الصعود */
    initHeaderOnScroll() {
        const header = document.getElementById('store-header');
        if (!header || !header.classList.contains('is-sticky')) return;
        let last = window.scrollY;
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                const y = window.scrollY;
                const drawerOpen = document.getElementById('mobile-menu')?.classList.contains('is-open');
                header.classList.toggle('is-hidden', !drawerOpen && y > 320 && y > last + 4);
                if (y < last - 4 || y < 320) header.classList.remove('is-hidden');
                last = y;
                ticking = false;
            });
        }, {passive: true});
        header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
    }
}
