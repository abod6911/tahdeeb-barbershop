import React from 'react';
import { Home, Scissors } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

export const NotFoundPage: React.FC = () => {
  const { language, navigateTo } = useBooking();

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-5 py-20 text-center">
      <p
        dir="ltr"
        className="font-display text-[96px] font-extrabold leading-none text-[var(--text-primary)]/15 sm:text-[132px]"
      >
        404
      </p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-[var(--text-primary)] sm:text-4xl">
        {language === 'ar' ? 'لم نجد هذه الصفحة' : 'This page missed the cut'}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
        {language === 'ar'
          ? 'الرابط الذي طلبته غير متوفر أو تم نقله. يمكنك العودة إلى الرئيسية أو حجز موعدك مباشرة.'
          : 'The link you visited is unavailable or moved. Head back home or book your next cut directly.'}
      </p>

      <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => navigateTo('home')}
          className="cta-primary inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
        >
          <Home className="h-4 w-4" strokeWidth={1.7} />
          {language === 'ar' ? 'العودة للرئيسية' : 'Back Home'}
        </button>
        <button
          type="button"
          onClick={() => navigateTo('book')}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-surface)] px-7 py-3.5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
        >
          <Scissors className="h-4 w-4" strokeWidth={1.6} />
          {language === 'ar' ? 'احجز موعداً' : 'Book Appointment'}
        </button>
      </div>
    </div>
  );
};
