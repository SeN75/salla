import 'lite-youtube-embed';
import BasePage from './base-page';

/** سكربت الصفحة الرئيسية — أضف هنا أي سلوك خاص بعناصر home/*.twig */
class Home extends BasePage {
    onReady() {
        // مثال: إظهار العناصر تدريجياً عند الوصول إليها أثناء التمرير
        const blocks = document.querySelectorAll('.home-blocks .s-block');
        if (!('IntersectionObserver' in window)) return;
        const io = new IntersectionObserver(entries => entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                io.unobserve(entry.target);
            }
        }), {rootMargin: '0px 0px -10% 0px'});
        blocks.forEach(b => {
            b.classList.add('reveal');
            io.observe(b);
        });
    }
}

Home.initiateWhenReady(['index']);
