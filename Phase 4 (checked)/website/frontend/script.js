/**
 * ============================================
 * تفعيل سلوك الرأس والواجهة عند تحميل الصفحة
 * ============================================
 */

document.addEventListener('DOMContentLoaded', () => {
    let lastScroll = 0;
    const header = document.querySelector('header');

    if (!header) return;

    // إخفاء/إظهار رأس الصفحة عند التمرير
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
        
        if (currentScroll > lastScroll && currentScroll > 50) {
            header.classList.add('hide-on-scroll');
        } else {
            header.classList.remove('hide-on-scroll');
        }
        
        lastScroll = currentScroll <= 0 ? 0 : currentScroll;
    });

    // تحديث اسم الحساب في الرأس
    if (typeof setHeaderAccountName === 'function') {
        setHeaderAccountName();
    }
});
