/**
 * Sardam Bazar — Internationalization (EN + Kurdish Sorani CKB)
 */
(function (global) {
  const dict = {
    en: {
      'nav.home': 'Home', 'nav.profile': 'Profile', 'nav.cart': 'Cart',
      'nav.signin': 'Sign in', 'nav.signup': 'Sign up', 'nav.admin': 'Admin',
      'nav.dashboard': 'Dashboard', 'nav.logout': 'Logout', 'nav.lang': 'EN',
      'footer.tagline': 'The premier digital marketplace for premium Kurdish sellers and global buyers.',
      'footer.brand': 'Sardam Bazar',
      'footer.explore': 'Explore', 'footer.support': 'Support', 'footer.newsletter': 'Newsletter',
      'footer.about': 'About us', 'footer.careers': 'Careers', 'footer.press': 'Press',
      'footer.help': 'Help center', 'footer.shipping': 'Shipping', 'footer.returns': 'Returns',
      'footer.terms': 'Terms', 'footer.privacy': 'Privacy', 'footer.contact': 'Contact',
      'footer.newsletter.desc': 'Get the latest drops and seller stories in your inbox.',
      'footer.newsletter.cta': 'Subscribe',
      'footer.copyright': '© 2026 Sardam Bazar. Enterprise E-Commerce Solution. All rights reserved.',
      'footer.pill.curated': 'Curated sellers',
      'footer.pill.fast': 'Fast shipping',
      'footer.pill.secure': 'Secure checkout',
      'footer.pill.krd': 'Kurdish-first',
      'auth.signin': 'Sign in', 'auth.signin.desc': 'Sign in to track your orders, save favourites, and check out faster.',
      'auth.email': 'Email', 'auth.password': 'Password',
      'auth.remember': 'Remember me', 'auth.forgot': 'Forgot password?',
      'auth.forgot.title': 'Reset your password',
      'auth.forgot.desc': 'Enter the email on your account. We will send a recovery link or help you choose a new password.',
      'auth.forgot.email': 'Account email', 'auth.forgot.new': 'New password',
      'auth.forgot.submit': 'Send recovery', 'auth.forgot.cancel': 'Cancel',
      'auth.forgot.success': 'Recovery email sent. Check your inbox.',
      'auth.forgot.changed': 'Password updated successfully.',
      'auth.eye.show': 'Show password', 'auth.eye.hide': 'Hide password',
      'profile.title': 'My Profile',
      'profile.name': 'Full name', 'profile.email': 'Email', 'profile.phone': 'Phone', 'profile.location': 'Location', 'profile.photo': 'Profile photo',
      'profile.edit.btn': 'Edit name & photo', 'profile.save': 'Save changes', 'profile.cancel': 'Cancel',
      'profile.photo.upload': 'Upload photo', 'profile.photo.change': 'Change photo',
      'common.copy': 'Copy', 'common.copied': 'Copied to clipboard!',
    },
    ckb: {
      'nav.home': 'سەرەکی', 'nav.profile': 'پرۆفایل', 'nav.cart': 'سەبەتە',
      'nav.signin': 'چوونەژوورەوە', 'nav.signup': 'خۆتۆمارکردن', 'nav.admin': 'بەڕێوەبەر',
      'nav.dashboard': 'داشبۆرد', 'nav.logout': 'چوونەدەرەوە', 'nav.lang': 'KU',
      'footer.tagline': 'بازاڕی دیجیتاڵی سەرەکی بۆ فرۆشیارانی کوردی و کڕیارانی جیهانی.',
      'footer.brand': 'ساردام بازار',
      'footer.explore': 'گەڕان', 'footer.support': 'پشتیوانی', 'footer.newsletter': 'نامەی هەواڵ',
      'footer.about': 'دەربارەی', 'footer.careers': 'کار', 'footer.press': 'ڕۆژنامەوانی',
      'footer.help': 'یارمەتی', 'footer.shipping': 'گەیاندن', 'footer.returns': 'گەڕانەوە',
      'footer.terms': 'مەرجەکان', 'footer.privacy': 'تایبەتمەندێتی', 'footer.contact': 'پەیوەندی',
      'footer.newsletter.desc': 'نوێترین بەرهەم و چیرۆکی فرۆشیاران بەدەست بهێنە.',
      'footer.newsletter.cta': 'بەشداری',
      'footer.copyright': '© ٢٠٢٦ ساردام بازار. چارەسەری بازرگانی ئەلیکترۆنی. هەموو مافەکان پارێزراون.',
      'footer.pill.curated': 'فرۆشیاری هەڵبژێردراو',
      'footer.pill.fast': 'گەیاندنی خێرا',
      'footer.pill.secure': 'پارەدانی سەلامەت',
      'footer.pill.krd': 'کوردی یەکەم',
      'auth.signin': 'چوونەژوورەوە', 'auth.signin.desc': 'بۆ شوێنپێگرتنی داواکاری و خێراکردنی کڕین، بچۆ ژوورەوە.',
      'auth.email': 'ئیمەیڵ', 'auth.password': 'وشەی نهێنی',
      'auth.remember': 'لەبیرم بێت', 'auth.forgot': 'وشەی نهێنیت لەبیرچووە؟',
      'auth.forgot.title': 'وشەی نهێنی نوێ بکەرەوە',
      'auth.forgot.desc': 'ئیمەیڵی هەژمارەکەت بنووسە. لینکی گەڕانەوە یان یارمەتیدان بۆ هەڵبژاردنی نوێ.',
      'auth.forgot.email': 'ئیمەیڵی هەژمار', 'auth.forgot.new': 'وشەی نهێنی نوێ',
      'auth.forgot.submit': 'ناردن', 'auth.forgot.cancel': 'هەڵوەشاندنەوە',
      'auth.forgot.success': 'ئیمەیڵی گەڕانەوە ناردرا.',
      'auth.forgot.changed': 'وشەی نهێنی نوێکرایەوە.',
      'auth.eye.show': 'پیشاندانی وشەی نهێنی', 'auth.eye.hide': 'شاردنەوەی وشەی نهێنی',
      'profile.title': 'پرۆفایلی من',
      'profile.name': 'ناوی تەواو', 'profile.email': 'ئیمەیڵ', 'profile.phone': 'تەلەفۆن', 'profile.location': 'شوێن', 'profile.photo': 'وێنەی پرۆفایل',
      'profile.edit.btn': 'دەستکاری ناو و وێنە', 'profile.save': 'پاشەکەوت', 'profile.cancel': 'هەڵوەشاندنەوە',
      'profile.photo.upload': 'بارکردنی وێنە', 'profile.photo.change': 'گۆڕینی وێنە',
      'common.copy': 'کۆپی', 'common.copied': 'کۆپی کرا!',
    }
  };

  function current() { return (global.SB && global.SB.DB.data.lang) || localStorage.getItem('sb_lang') || 'en'; }

  function t(key) {
    const lang = current();
    return (dict[lang] && dict[lang][key]) || (dict.en[key]) || key;
  }

  function apply(root = document) {
    root.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.dataset.i18n;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        if (el.placeholder !== undefined) el.placeholder = t(key);
      } else {
        el.textContent = t(key);
      }
    });
    document.documentElement.lang = current() === 'ckb' ? 'ckb' : 'en';
    document.documentElement.dir = current() === 'ckb' ? 'rtl' : 'ltr';
  }

  function setLang(lang) {
    if (!dict[lang]) lang = 'en';
    if (global.SB && global.SB.DB) { global.SB.DB.data.lang = lang; global.SB.DB.commit(); }
    localStorage.setItem('sb_lang', lang);
    apply();
    window.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
  }

  function toggle() { setLang(current() === 'en' ? 'ckb' : 'en'); }

  global.SB = global.SB || {};
  global.SB.i18n = { t, apply, setLang, toggle, current, dict };
})(window);
