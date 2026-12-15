// معاينة محلية سريعة: تعرض قوالب الثيم في المتصفح ببيانات تجريبية بدل بيانات سلة.
// ليست بديلاً عن `salla theme preview`: مكونات salla-* هنا مجرد أشكال تقريبية، والأيقونات لا تظهر.
// الاستخدام: npm run preview  ثم افتح .preview/index.html و .preview/product.html
const Twig = require('twig'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..'); const PAGE = process.argv[2] || 'index';
const OUTDIR = path.join(ROOT, '.preview'); fs.mkdirSync(OUTDIR, {recursive: true});
const OUT = path.join(OUTDIR, (PAGE === 'product' ? 'product' : 'index') + '.html');
const views = path.join(OUTDIR, 'views');
fs.rmSync(views, {recursive: true, force: true});
fs.cpSync(path.join(ROOT, 'src/views'), views, {recursive: true});
const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(views)) {
  let src = fs.readFileSync(f, 'utf8').replace(/\{%\s*(extends|include)\s+['"]([\w.\-]+)['"]/g,
    (m, tag, name) => `{% ${tag} "${path.join(views, name.replace(/\./g, '/') + '.twig').split(path.sep).join('/')}"`);
  src = src.replace(/\|map\([^)]*\)/g, '').replace(/\|filter\([^)]*\)/g, '').replace(/ starts with '[^']*'/g, ' == "x"');
  fs.writeFileSync(f, src);
}
const ar = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/locales/ar.json')));
const tw = JSON.parse(fs.readFileSync(path.join(ROOT, 'twilight.json')));
const get = (o, k) => k.split('.').reduce((a, p) => a && a[p], o);
const resolve = n => path.join(views, n.replace(/\./g, '/') + '.twig');
const img = (w,h,c) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><rect width='100%' height='100%' fill='${c}'/><rect x='${w*0.3}' y='${h*0.22}' width='${w*0.4}' height='${h*0.56}' fill='${c}' stroke='rgba(255,255,255,.35)' stroke-width='2'/></svg>`)}`;
const palette = ['#b9ab97','#9fa89a','#c2b3a0','#a3a2ad','#b59c86','#98a4a8','#ad9a85','#a7a39b'];
const comp = p => tw.components.find(c => c.path === p);
const homeData = {
  'home.hero-slider': {height: 'lg', zoom_effect: true, slides: [{title: 'تشكيلة الشتاء وصلت', description: 'قطع مختارة لموسم البرد، من الصوف حتى العطور الدافئة.', button: 'تسوّق التشكيلة', url: '#', image: img(1200,900,'#a89580')}]},
  'home.marquee': {inverted: false, items: comp('home.marquee').fields[0].value.map(v => ({text: v['items.text']}))},
  'home.category-tiles': {title: 'تسوّق حسب التصنيف', tiles: [['عبايات','تشكيلة جديدة'],['عطور','روائح شرقية'],['حقائب','جلد طبيعي'],['هدايا','لكل مناسبة']].map(([title, caption], i) => ({title, caption, url: '#', image: img(600,750,palette[i])}))},
  'home.featured-products': {title: 'وصل حديثاً', subtitle: 'منتجات مختارة بعناية لك', products: [], display_all_url: '#'},
  'home.split-banner': {image: img(1200,900,'#9c8b78'), title: 'صُنع بعناية، ليبقى معك طويلاً', description: 'نختار كل منتج بأيدينا ونهتم بأدق التفاصيل، من الخامة حتى التغليف، لتصلك تجربة تليق بك.', button: 'اكتشف المزيد', url: '#', image_side: 'start'},
  'home.countdown-offer': {title: 'عرض نهاية الأسبوع', subtitle: 'خصومات على منتجات مختارة حتى نهاية العرض', end_date: '2026-12-31', products: []},
  'home.features': {items: comp('home.features').fields[0].value.map(v => ({icon: v['items.icon'], title: v['items.title'], description: v['items.description']}))},
  'home.testimonials': {title: '', items: []},
  'home.category-links': {title: 'تصفح المتجر', links: ['عبايات','عطور','حقائب','ساعات','بخور','هدايا'].map(t => ({title: t, url: '#', icon: ''}))},
  'home.banners': {banners: [{title: 'عطور الموسم', url: '#', image: img(1200,900,'#b3a28e')}, {title: 'هدايا جاهزة للتغليف', url: '#', image: img(1200,900,'#a4a99f')}]},
};
Twig.extendFunction('trans', k => get(ar, k) || k);
Twig.extendFunction('link', () => '#');
Twig.extendFunction('is_page', p => p === PAGE);
Twig.extendFilter('cdn', v => String(v).startsWith('fonts/') ? 'https://cdn.salla.network/' + v : v); Twig.extendFilter('asset', v => v);
Twig.extendFilter('money', v => v + ' ر.س'); Twig.extendFilter('is_placeholder', () => false);
const settings = {heading_font: 'Changa', enable_animations: true, mobile_bottom_nav: true, show_trust_badges: true,
  header_is_sticky: true, announcement_enabled: true, announcement_text: 'إعلان المتجر يظهر هنا', show_breadcrumbs: true};
const names = ['عباية كلاسيك بتطريز يدوي','عطر عود فاخر ١٠٠ مل','حقيبة جلد طبيعي','ساعة ذهبية نسائية','بخور ملكي','وشاح كشمير'];
const PRODUCTS = names.map((name, i) => ({id: i+1, name, url: '#', status: 'sale', type: 'product', price: (i+2)*95, regular_price: (i+2)*95,
  sale_price: i%3===1 ? (i+2)*65 : 0, is_on_sale: i%3===1, promotion_title: i===0 ? 'الأكثر مبيعاً' : '', rating: i%2 ? {stars: 4.8} : null,
  is_out_of_stock: i===4, image: {url: img(400,500,palette[(i+3)%8]), alt: name}}));
const product = {...PRODUCTS[1], description: '<p>عطر شرقي فاخر بخلاصة العود الكمبودي مع لمسات من الورد الطائفي والعنبر. يدوم طويلاً ويناسب المناسبات.</p>',
  images: [PRODUCTS[1].image], max_quantity: 10, add_to_cart_label: 'أضف للسلة', is_taxable: true, base_currency_price: 195, rating: {stars: 4.8, count: 126}, subtitle: 'خلاصة العود الكمبودي'};
const ctx = {
  language: {code: 'ar'}, store: {name: 'متجر واحة', url: '#', logo: 'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='140' height='44'><text x='140' y='34' text-anchor='end' font-family='Changa' font-weight='800' font-size='32' fill='#1c1b22'>واحة</text></svg>`), description: 'متجر سعودي يقدّم منتجات مختارة بعناية مع تجربة شراء سهلة وآمنة.', settings: {tax: {number: '300000000000003'}, product: {}}, contacts: {}},
  theme: {is_rtl: true, font: null, color: {primary: '#8a4b2a', reverse_text: '#fbf7f2', darker: () => '#5e4630', lighter: () => '#f3ede5'},
          settings: {get: (k, d) => k in settings ? settings[k] : d, set: () => ''}},
  page: {slug: PAGE === 'product' ? 'product.single' : 'index', title: 'الرئيسية', id: 1}, user: {type: 'guest'}, cart: {items_count: 2}, product,
};
const renderFile = (name, extra = {}) => Twig.twig({path: resolve(name), async: false, base: views, namespaces: {}}).render({...ctx, ...extra});
Twig.extend(T => {
  T.exports.extendTag({type: 'hook', regex: /^hook\s+(.+)$/, next: [], open: true, compile(t){ delete t.match; return t; }, parse(){ return {chain: false, output: ''}; }});
  T.exports.extendTag({type: 'component', regex: /^component\s+(.+)$/, next: [], open: true,
    compile(t){ t.arg = t.match[1].trim().replace(/^['"]|['"]$/g, ''); delete t.match; return t; },
    parse(t){
      if (t.arg === 'home') return {chain: false, output: ['home.hero-slider','home.category-links','home.featured-products','home.banners','home.split-banner','home.marquee','home.countdown-offer','home.category-tiles','home.features','home.testimonials'].map((p, i) => renderFile('components.' + p, {component: homeData[p], position: i, componentId: 'c'+i})).join('\n')};
      return {chain: false, output: renderFile('components.' + t.arg)};
    }});
});
let html = renderFile(PAGE === 'product' ? 'pages.product.single' : 'pages.index');
const css = fs.readFileSync(path.join(ROOT, 'public/app.css'), 'utf8').replace(/^\/\*![\s\S]*?\*\/\s*/, '').replace(/^@charset "UTF-8";\s*/, '');
const cardJs = fs.readFileSync(path.join(ROOT, 'public/product-card.js'), 'utf8');
const appJs = fs.readFileSync(path.join(ROOT, 'public/app.js'), 'utf8');
const cards = n => `<div class="mock-grid">${PRODUCTS.slice(0, n).map(p => `<custom-salla-product-card product='${JSON.stringify(p).replace(/'/g, '&#39;')}'></custom-salla-product-card>`).join('')}</div>`;
html = html.replace(/<link rel="stylesheet" href="app.css">/, `<style>${css}</style>`).replace(/<script[^>]*src=[^>]*><\/script>/g, '')
  .replace(/<salla-products-slider([^>]*)><\/salla-products-slider>/g, (m, a) => `<salla-products-slider${a}>${cards(4)}</salla-products-slider>`)
  .replace(/<div class="swiper-slide hero-slide">/g, '<div class="hero-slide">')
  .replace(/<div slot="thumbs">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/, '');
html = html.replace('</head>', `<style>
/* preview stubs for salla-* web components (rendered by Salla in production) */
:root{--color-primary:oklch(45% 0.11 45);--color-primary-reverse:oklch(98% 0.005 88)}
salla-menu{display:flex} salla-menu::before{content:"الرئيسية    العبايات    العطور    الحقائب    الهدايا    العروض    الماركات";white-space:pre;font-weight:700}
.store-footer salla-menu::before{content:"من نحن\\Aسياسة الاسترجاع\\Aالشحن والتوصيل";white-space:pre-line;font-weight:400;line-height:2.2;color:var(--color-on-ink-muted)}
.mobile-drawer salla-menu::before{white-space:normal}
salla-search[inline]{display:flex;align-items:center;height:48px;padding:0 var(--space-md);border:1px solid var(--color-muted);color:var(--color-muted)} salla-search[inline]::before{content:"البحث يعمل في معاينة سلة فقط"}
salla-cart-summary,salla-user-menu{display:inline-flex;width:44px;height:44px;align-items:center;justify-content:center;font-size:var(--text-xl)}
salla-user-menu,salla-cart-summary{width:auto;padding:0 var(--space-xs);font-size:var(--text-sm);color:var(--color-muted)} salla-user-menu::before{content:"حسابي"} salla-cart-summary::before{content:"السلة"}
.preview-note{position:fixed;bottom:var(--space-md);inset-inline-start:var(--space-md);z-index:var(--z-toast);max-width:340px;padding:var(--space-sm) var(--space-md);background:var(--color-ink);color:var(--color-paper);font-size:var(--text-sm);line-height:1.6}
.preview-note button{margin-inline-start:var(--space-xs);text-decoration:underline}
.mock-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--space-xl) var(--gap-columns)} @media(max-width:640px){.mock-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-lg) var(--space-md)}}
salla-add-product-button .s-button-element{display:flex;width:100%;min-height:inherit;align-items:center;justify-content:center;padding:0 var(--space-md);background:none;border:0;color:inherit;font:inherit;white-space:nowrap;cursor:pointer} salla-add-product-button{display:flex;min-height:48px;align-items:center;justify-content:center;gap:var(--space-xs);background:var(--color-ink);color:var(--color-paper);font-weight:700}
salla-add-product-button.wpc-add{min-height:44px;background:transparent;color:var(--color-ink);border:1px solid var(--color-ink)}
salla-count-down{display:flex;gap:var(--space-xs)} salla-count-down::before{content:"١٦ يوم ٠٥ ساعة ٤٢ دقيقة";white-space:normal;font-family:var(--font-display);font-weight:800;font-size:var(--text-2xl)}
salla-contacts::before{content:"920000000    hello@example.com";white-space:pre}
salla-quantity-input{display:flex;width:120px;border:1px solid var(--color-ink);align-items:center;justify-content:center}salla-quantity-input::before{content:"-   1   +";white-space:pre}
salla-rating-stars::before{content:"4.8 من 5، 126 تقييماً";color:var(--color-ink-2);font-size:var(--text-sm)}
salla-social-share,salla-installment,salla-metadata,salla-offer,salla-comments,salla-trust-badges,salla-payments,salla-social,salla-apps-icons,salla-breadcrumb{display:none}
</style></head>`);
html = html.replace('</body>', `<div class="preview-note" role="note">معاينة محلية: البحث والسلة والحساب والقوائم مكونات من سلة، تعمل فقط في <b>npx salla theme preview</b> أو على المتجر. <button type="button" onclick="this.parentElement.remove()">إخفاء</button></div><script>
window.salla = {config: {get: k => ({'theme.settings.placeholder': ''})[k], isGuest: () => true}, url: {asset: v => v, is_placeholder: () => false},
  lang: {get: k => ({'pages.cart.add_to_cart': 'أضف للسلة', 'pages.products.out_of_stock': 'نفدت الكمية'})[k] || k, onLoaded: () => {}},
  storage: {get: (k, d) => d}, helpers: {number: n => String(n).replace(/\\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d])}, money: v => Number(v).toLocaleString('ar-SA') + ' ر.س', wishlist: {toggle(){}}};
window.salla.onReady = () => {};
window.app = {status: 'ready'};
${appJs}
${cardJs}
</script></body>`);
if (PAGE === 'product') html = html.replace(/<salla-slider([^>]*class="details-slider[^>]*)>([\s\S]*?)<\/salla-slider>/, (m, a, inner) => `<div${a}>${inner.replace(/<div slot="thumbs">[\s\S]*$/, '')}</div>`);
html = html.replace('<html ', '<html class="js" ').replace(/ loading="lazy"/g, '').replace(/(<salla-add-product-button(?![^>]*wpc-add)[^>]*>)\s*([^<]+?)\s*<\/salla-add-product-button>/g, (m, a, t) => `${a}<button type="submit" class="s-button-element">${t}</button></salla-add-product-button>`);
fs.writeFileSync(OUT, html);
console.log('written', OUT, html.length);
