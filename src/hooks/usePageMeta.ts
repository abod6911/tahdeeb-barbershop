import { useEffect } from 'react';
import { AppTab, Language } from '../types/booking';

const META_MAP: Record<
  AppTab,
  {
    path: string;
    title: { ar: string; en: string };
    desc: { ar: string; en: string };
  }
> = {
  home: {
    path: '/',
    title: {
      ar: 'GROOMER | صالون حلاقة فاخر وحجز المواعيد الفوري',
      en: 'GROOMER | Luxury Barbershop & Real-Time Grooming Booking',
    },
    desc: {
      ar: 'تجربة حلاقة رجالية فاخرة في الرياض مع عرض فوري للأوقات المتاحة والمشغولة، نخبة الحلاقين، وحجز موعدك خلال ثوانٍ.',
      en: 'Master barbers in Riyadh with real-time available vs. booked slots and effortless online appointment booking.',
    },
  },
  explore: {
    path: '/explore',
    title: {
      ar: 'الخدمات والقصات | GROOMER',
      en: 'Services & Styles Catalog | GROOMER',
    },
    desc: {
      ar: 'تصفح كتالوج القصات العصرية والكلاسيكية وقائمة خدمات العناية الكاملة بالأسعار والمدة الزمنية.',
      en: 'Browse curated haircut styles and our full men’s grooming menu with duration and pricing.',
    },
  },
  barbers: {
    path: '/barbers',
    title: {
      ar: 'فريق الحلاقين | GROOMER',
      en: 'Master Barbers | GROOMER',
    },
    desc: {
      ar: 'تعرف على نخبة حلاقي جرومر واطلع على أعمالهم وتقييماتهم وأقرب موعد متاح لكل حلاق.',
      en: 'Meet our master barbers, explore their portfolios, reviews, and live next-available time slots.',
    },
  },
  book: {
    path: '/book',
    title: {
      ar: 'احجز موعدك | GROOMER',
      en: 'Book Appointment | GROOMER',
    },
    desc: {
      ar: 'اختر خدماتك وحلاقك والوقت المتاح مباشرة من الجدول الفوري مع تأكيد فوري ورمز QR.',
      en: 'Select services, choose a barber, and lock in a live available slot with instant QR pass confirmation.',
    },
  },
  bookings: {
    path: '/bookings',
    title: {
      ar: 'حجوزاتي | GROOMER',
      en: 'My Bookings | GROOMER',
    },
    desc: {
      ar: 'أدر حجوزاتك القادمة، أعد الجدولة، أو ألغِ الموعد مع تحرير الوقت فوراً في جدول الحلاق.',
      en: 'Manage upcoming appointments, reschedule, or cancel with instant live slot release.',
    },
  },
  admin: {
    path: '/admin',
    title: {
      ar: 'لوحة تحكم الجدول | GROOMER',
      en: 'Schedule Control | GROOMER',
    },
    desc: {
      ar: 'إدارة مواعيد الحلاقين وإغلاق أو فتح الفترات الزمنية لحظياً.',
      en: 'Manage barber schedules and block or reopen time slots in real time.',
    },
  },
  privacy: {
    path: '/privacy',
    title: {
      ar: 'سياسة الخصوصية | GROOMER',
      en: 'Privacy Policy | GROOMER',
    },
    desc: {
      ar: 'كيف يجمع صالون جرومر بيانات الحجز ويحميها، وخيارات إدارة ملفات الارتباط.',
      en: 'How GROOMER handles booking information, local storage, and cookie preferences.',
    },
  },
  terms: {
    path: '/terms',
    title: {
      ar: 'الشروط والأحكام | GROOMER',
      en: 'Terms & Conditions | GROOMER',
    },
    desc: {
      ar: 'شروط الحجز، سياسة الإلغاء وإعادة الجدولة، وأحكام استخدام منصة جرومر.',
      en: 'Appointment booking terms, cancellation policy, and platform guidelines for GROOMER.',
    },
  },
  'not-found': {
    path: '/404',
    title: {
      ar: 'الصفحة غير موجودة (404) | GROOMER',
      en: 'Page Not Found (404) | GROOMER',
    },
    desc: {
      ar: 'لم نتمكن من العثور على الصفحة المطلوبة. عد إلى الرئيسية أو احجز موعدك.',
      en: 'The page you requested could not be found. Return home or book your appointment.',
    },
  },
};

export const TAB_PATHS: Record<Exclude<AppTab, 'not-found'>, string> = {
  home: '/',
  explore: '/explore',
  barbers: '/barbers',
  book: '/book',
  bookings: '/bookings',
  admin: '/admin',
  privacy: '/privacy',
  terms: '/terms',
};

const BASE_PREFIX = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

export const withBasePath = (path: string): string => {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (!BASE_PREFIX) return clean;
  return clean === '/' ? `${BASE_PREFIX}/` : `${BASE_PREFIX}${clean}`;
};

export const stripBasePath = (pathname: string): string => {
  if (!BASE_PREFIX) return pathname;
  if (pathname === BASE_PREFIX || pathname === `${BASE_PREFIX}/`) return '/';
  if (pathname.startsWith(`${BASE_PREFIX}/`)) {
    return pathname.slice(BASE_PREFIX.length) || '/';
  }
  return pathname;
};

export const pathToTab = (pathname: string): AppTab => {
  const stripped = stripBasePath(pathname);
  const clean = stripped.replace(/\/+$/, '') || '/';
  const match = (Object.entries(TAB_PATHS) as [Exclude<AppTab, 'not-found'>, string][]).find(
    ([, p]) => p === clean
  );
  return match ? match[0] : 'not-found';
};

export const usePageMeta = (tab: AppTab, lang: Language): void => {
  useEffect(() => {
    const meta = META_MAP[tab] ?? META_MAP['not-found'];
    const title = meta.title[lang];
    const desc = meta.desc[lang];

    document.title = title;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', desc);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${window.location.origin}${withBasePath(meta.path)}`;
  }, [tab, lang]);
};
