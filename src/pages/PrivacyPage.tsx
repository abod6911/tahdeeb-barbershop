import React from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export const PrivacyPage: React.FC = () => {
  const { language, dir, navigateTo, setCookieSettingsOpen } = useBooking();
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const sections =
    language === 'ar'
      ? [
          {
            title: '1. المعلومات التي نجمعها',
            body: 'عند حجز موعد في صالون تَهْذِيب، نطلب فقط المعلومات الضرورية لتأكيد خدمتك: الاسم الكامل، رقم الجوال للتواصل وتذكير الموعد، والملاحظات الاختيارية المتعلقة بقصة الشعر. في وضع العرض الحالي، تُحفظ هذه البيانات محلياً في متصفحك فقط عبر localStorage ولا تُرسل إلى خادم خارجي.',
          },
          {
            title: '2. كيف نستخدم بياناتك',
            body: 'تُستخدم بياناتك لإدارة جدول الحجوزات، عرض رمز QR لتأكيد الحضور، تمكينك من إعادة الجدولة أو الإلغاء، وإصدار ملف التقويم (.ics) عند طلبك.',
          },
          {
            title: '3. ملفات الارتباط والتحليلات',
            body: 'نستخدم التخزين الضروري لحفظ لغة الواجهة والمظهر وحجوزاتك. لا يتم تفعيل أي أدوات تحليل اختيارية إلا بعد موافقتك الصريحة عبر لافتة ملفات الارتباط، ويمكنك تعديل قرارك في أي وقت.',
          },
          {
            title: '4. حقوقك وحذف البيانات',
            body: 'يمكنك حذف جميع بيانات العرض المخزنة محلياً في أي وقت من قائمة الحساب ← إعادة ضبط البيانات التجريبية، أو عبر إعدادات المتصفح.',
          },
        ]
      : [
          {
            title: '1. Information We Collect',
            body: 'When booking at TAHDEEB, we only collect essentials needed to fulfill your visit: your full name, mobile number for appointment confirmation, and optional haircut notes. In this demo environment, booking data is stored locally in your browser (localStorage) and is not transmitted to external servers.',
          },
          {
            title: '2. How We Use Your Data',
            body: 'Your information is used strictly to manage your live appointment slot, generate your QR check-in pass, support rescheduling/cancellation, and create optional .ics calendar downloads.',
          },
          {
            title: '3. Cookies & Analytics',
            body: 'Essential storage preserves your language, theme, and booking history. Optional privacy-conscious analytics remain disabled until you explicitly opt in via the cookie banner, and you can revoke consent anytime.',
          },
          {
            title: '4. Your Rights & Data Deletion',
            body: 'You may wipe all locally stored bookings and profile data anytime via Account → Reset Demo Data, or by clearing site data in your browser settings.',
          },
        ];

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-12 sm:px-6 lg:pt-16">
      <button
        type="button"
        onClick={() => navigateTo('home')}
        className="mb-8 inline-flex items-center gap-2 rounded-full bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <BackIcon className="h-3.5 w-3.5" strokeWidth={1.6} />
        {language === 'ar' ? 'العودة للرئيسية' : 'Back to Home'}
      </button>

      <div className="surface-card space-y-8 rounded-[32px] p-7 sm:p-11">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
            <ShieldCheck className="h-6 w-6" strokeWidth={1.6} />
          </span>
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)]">
              {language === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy'}
            </h1>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {language === 'ar' ? 'آخر تحديث: ديسمبر 2026' : 'Last updated: December 2026'}
            </p>
          </div>
        </div>

        <div className="space-y-7">
          {sections.map((sec, idx) => (
            <section key={idx} className="space-y-2">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                {sec.title}
              </h2>
              <p className="text-sm leading-[1.85] text-[var(--text-secondary)]">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="pt-4" style={{ borderTop: '1px solid var(--divider)' }}>
          <button
            type="button"
            onClick={() => setCookieSettingsOpen(true)}
            className="cta-primary rounded-full px-6 py-2.5 text-xs font-bold"
          >
            {language === 'ar' ? 'إدارة تفضيلات ملفات الارتباط' : 'Manage Cookie Preferences'}
          </button>
        </div>
      </div>
    </div>
  );
};
