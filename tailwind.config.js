/**
 * ملاحظة RTL: نستخدم الخصائص المنطقية في Tailwind (ms-/me-/ps-/pe-/start-/end-/text-start)
 * بدلاً من left/right حتى ينعكس التصميم تلقائياً بين العربية والإنجليزية.
 */
module.exports = {
    content: ['src/views/**/*.twig', 'src/assets/js/**/*.js'],
    theme: {
        container: {
            center: true,
            padding: {DEFAULT: '1rem', lg: '1.5rem'},
            screens: {'2xl': '1280px'},
        },
        fontFamily: {
            sans: ['var(--font-main)', 'Tahoma', 'system-ui', 'sans-serif'],
            primary: 'var(--font-main)',
            display: 'var(--font-display)',
        },
        extend: {
            colors: {
                primary: 'var(--color-primary)',
                'primary-d': 'var(--color-primary-dark)',
                'primary-l': 'var(--color-primary-light)',
                'primary-reverse': 'var(--color-primary-reverse)',
                ink: '#1f2328',
                muted: '#6b7280',
                line: '#ece8e1',
                sand: '#faf7f2',
                danger: '#b42318',
            },
            borderRadius: {
                DEFAULT: 'var(--radius)',
                card: 'calc(var(--radius) * 1.5)',
            },
            boxShadow: {
                soft: '0 1px 2px rgba(16,24,40,.04), 0 8px 24px -12px rgba(16,24,40,.12)',
                lift: '0 12px 32px -12px rgba(16,24,40,.22)',
            },
            minHeight: {hero: '420px'},
        },
    },
    plugins: [require('@tailwindcss/forms')({strategy: 'class'})],
};
