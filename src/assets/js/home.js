import 'lite-youtube-embed';
import BasePage from './base-page';

/**
 * سكربت الصفحة الرئيسية.
 * المادة التحريرية ثابتة: لا ظهور تدريجي للأقسام. الحركة الوحيدة هي الشريط المتحرك،
 * ولا يتحرك إلا وهو ظاهر، ويتوقف عند المرور والتركيز وبزر الإيقاف، ولا يتحرك أبداً مع "تقليل الحركة".
 */
class Home extends BasePage {
    onReady() {
        this.initLoops();
    }

    initLoops() {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        document.querySelectorAll('[data-loop]').forEach(el => {
            const btn = el.querySelector('[data-loop-toggle]');
            const s = {seen: false, hover: false, focus: false, held: reduced};
            const sync = () => {
                el.classList.toggle('is-running', s.seen && !s.hover && !s.focus && !s.held);
                if (btn) {
                    btn.textContent = s.held ? btn.dataset.labelPlay : btn.dataset.labelPause;
                    btn.setAttribute('aria-pressed', s.held ? 'true' : 'false');
                }
            };
            btn?.addEventListener('click', () => { s.held = !s.held; sync(); });
            [['pointerenter', 'hover', true], ['pointerleave', 'hover', false], ['focusin', 'focus', true], ['focusout', 'focus', false]]
                .forEach(([type, key, value]) => el.addEventListener(type, () => { s[key] = value; sync(); }));
            if ('IntersectionObserver' in window) {
                new IntersectionObserver(([entry]) => { s.seen = entry.isIntersecting; sync(); }).observe(el);
            } else {
                s.seen = true;
            }
            sync();
        });
    }
}

Home.initiateWhenReady(['index']);
