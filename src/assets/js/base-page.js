/**
 * أساس لكل سكربتات الصفحات: يشغّل الكلاس فقط في الصفحات المحددة
 * وبعد جاهزية الثيم (حدث theme::ready الذي يطلقه app.js).
 */
export default class BasePage {
    onReady() {}

    /**
     * @param {string[]|null} allowedPages أسماء الصفحات (page.slug) المسموح التشغيل فيها
     */
    static initiateWhenReady(allowedPages = null) {
        const run = () => {
            const slug = salla.config.get('page.slug');
            if (allowedPages && !allowedPages.includes(slug)) {
                return;
            }
            new this().onReady();
        };

        if (window.app?.status === 'ready') {
            run();
        } else {
            document.addEventListener('theme::ready', run, {once: true});
        }
    }
}
