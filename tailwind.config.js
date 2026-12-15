/**
 * ملاحظة RTL: نستخدم الخصائص المنطقية في Tailwind (ms-/me-/ps-/pe-/start-/end-/text-start)
 * بدلاً من left/right حتى ينعكس التصميم تلقائياً بين العربية والإنجليزية.
 *
 * كل الألوان والخطوط هنا أسماء لرموز src/assets/styles/tokens.css، لا قيم حرفية.
 * إعادة الضبط (preflight) والحاوية (container) معطّلتان: base.css يتولاهما.
 */
const token = name => `var(--${name})`;

module.exports = {
    content: ['src/views/**/*.twig', 'src/assets/js/**/*.js'],
    // أسماء تُركَّب ديناميكياً في القوالب (count-{{ n }}، hero--{{ height }}) فلا يراها الفحص
    safelist: [{pattern: /^(count-|promo-grid--|hero--|page-)/}],
    corePlugins: {
        preflight: false,
        container: false,
        boxShadow: false,
        boxShadowColor: false,
        ringWidth: false,
        ringColor: false,
        ringOffsetWidth: false,
        ringOffsetColor: false,
        backdropFilter: false,
        filter: false,
    },
    theme: {
        colors: {
            transparent: 'transparent',
            current: 'currentColor',
            inherit: 'inherit',
            paper: token('color-paper'),
            'paper-2': token('color-paper-2'),
            ink: token('color-ink'),
            'ink-2': token('color-ink-2'),
            muted: token('color-muted'),
            line: token('color-rule'),
            'line-2': token('color-rule-2'),
            primary: token('color-accent'),
            'primary-reverse': token('color-accent-ink'),
            danger: token('color-error'),
            success: token('color-success'),
            // أسماء قديمة تبقى تعمل في القوالب: sand = الورق الثاني، white = الورق
            sand: token('color-paper-2'),
            white: token('color-paper'),
            'primary-l': token('color-paper-2'),
            'primary-d': token('color-ink'),
        },
        fontFamily: {
            sans: token('font-body'),
            primary: token('font-body'),
            display: token('font-display'),
            read: token('font-read'),
        },
        borderRadius: {
            none: '0',
            DEFAULT: '0',
            card: '0',
            full: '0',
        },
        extend: {
            // درجات المسافات التي لها رمز في tokens.css تمر به (ms-4 = var(--space-md) ...)
            spacing: {
                0.5: token('space-3xs'),
                1: token('space-2xs'),
                2: token('space-xs'),
                3: token('space-sm'),
                4: token('space-md'),
                6: token('space-lg'),
                10: token('space-xl'),
                16: token('space-2xl'),
                24: token('space-3xl'),
            },
            minHeight: {hero: '420px'},
        },
    },
    plugins: [],
};
