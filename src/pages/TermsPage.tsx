import React from 'react';
import { ArrowLeft, ArrowRight, FileText } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export const TermsPage: React.FC = () => {
  const { language, dir, navigateTo } = useBooking();
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const sections =
    language === 'ar'
      ? [
          {
            title: '1. حجز المواعيد والحضور',
            body: 'نلتزم بالبدء في خدمتك في الوقت المحدد فور تأكيد حجزك. يُنصح بالوصول قبل الموعد بـ 5 دقائق. في حال التأخر لأكثر من 15 دقيقة قد يُعاد جدولة الموعد وفق توافر الحلاق.',
          },
          {
            title: '2. الإلغاء وإعادة الجدولة',
            body: 'يمكنك تعديل موعدك أو إلغاؤه مجاناً من قسم "حجوزاتي" قبل ساعتين على الأقل من وقت الموعد، ليتم تحرير الفترة الزمنية فوراً للعملاء الآخرين.',
          },
          {
            title: '3. الأسعار والدفع',
            body: 'جميع الأسعار المعروضة بالريال السعودي (SAR) وتشمل ضريبة القيمة المضافة عند التشغيل التجاري. خيار "معاينة الدفع الإلكتروني" في هذه النسخة تجريبي ولا يخصم أي مبالغ حقيقية.',
          },
          {
            title: '4. الاستخدام العادل وحماية النظام',
            body: 'نطبق حدود حماية تلقائية ضد الطلبات المكررة أو الآلية لضمان بقاء المواعيد متاحة لجميع العملاء بشكل عادل.',
          },
        ]
      : [
          {
            title: '1. Appointments & Arrival',
            body: 'Your selected slot is locked upon confirmation. Please arrive 5 minutes early. Arrivals more than 15 minutes late may be rescheduled depending on barber availability.',
          },
          {
            title: '2. Cancellation & Rescheduling',
            body: 'You may reschedule or cancel free of charge from "My Bookings" at least 2 hours before your scheduled time. Cancelling immediately releases the slot back to Available.',
          },
          {
            title: '3. Pricing & Payments',
            body: 'Displayed prices are in Saudi Riyals (SAR). The "Online Preview" payment option in this application is a non-charging demonstration.',
          },
          {
            title: '4. Fair Use & Spam Protection',
            body: 'Automated spam protection and rate limiting safeguard booking availability for all genuine clients.',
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
            <FileText className="h-6 w-6" strokeWidth={1.6} />
          </span>
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)]">
              {language === 'ar' ? 'الشروط والأحكام' : 'Terms & Conditions'}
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
      </div>
    </div>
  );
};
