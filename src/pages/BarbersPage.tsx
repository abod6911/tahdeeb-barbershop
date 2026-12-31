import React, { useMemo, useState } from 'react';
import { Award, Calendar, Clock, Expand, Globe, Scissors, Star } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { CATEGORY_LABELS, DAY_NAMES_SHORT, UI_TEXT } from '../data/translations';
import { ServiceCategory } from '../types/booking';
import {
  formatTimeDisplay,
  getNextAvailableSlot,
  getTodayLocal,
  isBarberWorkingOnDate,
} from '../utils/slotEngine';
import { LuxuryImage } from '../components/LuxuryImage';
import { BarberProfileModal } from '../components/BarberProfileModal';
import { LuxuryImageViewer, ViewerImageItem } from '../components/LuxuryImageViewer';

const SPECIALTY_FILTERS: ServiceCategory[] = ['all', 'skin-fade', 'beard', 'haircuts', 'vip'];

export const BarbersPage: React.FC = () => {
  const { language, barbers, branches, bookings, manualBlocks, startBookingWithBarber } =
    useBooking();

  const [specialty, setSpecialty] = useState<ServiceCategory>('all');
  const [branchFilter, setBranchFilter] = useState<string>('all');
  const [profileBarberId, setProfileBarberId] = useState<string | null>(null);
  const [portfolioViewer, setPortfolioViewer] = useState<{
    images: ViewerImageItem[];
    index: number;
  } | null>(null);

  const today = getTodayLocal();

  const filteredBarbers = useMemo(() => {
    return barbers.filter((b) => {
      const specOk = specialty === 'all' || b.specialtyTag === specialty;
      const brOk = branchFilter === 'all' || b.branchIds.includes(branchFilter);
      return specOk && brOk;
    });
  }, [barbers, specialty, branchFilter]);

  const activeProfileBarber = useMemo(
    () => barbers.find((b) => b.id === profileBarberId) ?? null,
    [barbers, profileBarberId]
  );

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-6 lg:px-8 lg:pt-16">
      <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-4xl font-extrabold text-[var(--text-primary)] sm:text-5xl">
            {UI_TEXT.barbers.title[language]}
          </h1>
          <p className="mt-2.5 max-w-xl text-sm text-[var(--text-secondary)] sm:text-base">
            {UI_TEXT.barbers.subtitle[language]}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBranchFilter('all')}
            className={`min-h-[42px] rounded-full px-4 text-xs font-semibold ${
              branchFilter === 'all'
                ? 'bg-[var(--text-primary)] text-[var(--bg-page)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {UI_TEXT.barbers.allBranches[language]}
          </button>
          {branches.map((br) => (
            <button
              key={br.id}
              type="button"
              onClick={() => setBranchFilter(br.id)}
              className={`min-h-[42px] rounded-full px-4 text-xs font-semibold ${
                branchFilter === br.id
                  ? 'bg-[var(--text-primary)] text-[var(--bg-page)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {br.name[language]}
            </button>
          ))}
        </div>
      </div>

      <div data-swipe-ignore="true" className="no-scrollbar mb-12 flex gap-2.5 overflow-x-auto pb-1">
        {SPECIALTY_FILTERS.map((cat) => {
          const active = specialty === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSpecialty(cat)}
              className={`min-h-[42px] shrink-0 rounded-full px-5 text-sm font-medium ${
                active
                  ? 'bg-[#A92616] text-white'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat === 'all'
                ? UI_TEXT.barbers.allSpecialties[language]
                : CATEGORY_LABELS[cat][language]}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
        {filteredBarbers.map((barber) => {
          const worksToday = isBarberWorkingOnDate(barber, today);
          const nextSlot = getNextAvailableSlot(barber, bookings, manualBlocks, 30);
          return (
            <div
              key={barber.id}
              className="group flex flex-col overflow-hidden rounded-[26px] bg-[var(--bg-surface)] ring-1 ring-white/[0.06] transition-all duration-300 hover:-translate-y-1 hover:ring-[#C5A059]/35"
            >
              {/* Unobstructed Portrait */}
              <div
                onClick={() => setProfileBarberId(barber.id)}
                className="media-card-interactive relative aspect-[4/3.4] w-full cursor-pointer overflow-hidden"
              >
                <LuxuryImage
                  src={barber.avatar}
                  alt={`${barber.name[language]} — ${barber.title[language]}`}
                  width={600}
                  height={510}
                  containerClassName="h-full w-full"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                  style={{
                    background: 'linear-gradient(to top, var(--bg-surface) 0%, transparent 100%)',
                  }}
                />

                <div className="absolute top-4 end-4 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-md">
                  <Star className="h-3.5 w-3.5 fill-[#C5A059] text-[#C5A059]" strokeWidth={1.6} />
                  <span className="tabular-nums">{barber.rating.toFixed(1)}</span>
                </div>
              </div>

              {/* Structured Info Header + Details */}
              <div className="flex flex-1 flex-col gap-4 p-6 pt-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#C5A059]">{barber.title[language]}</p>
                    <h2 className="mt-0.5 font-display text-2xl font-bold text-[var(--text-primary)]">
                      {barber.name[language]}
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {barber.specialty[language]}
                    </p>
                  </div>
                </div>

                <div>
                  {nextSlot?.isToday ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C5A059]/12 px-3 py-1 text-[11px] font-semibold text-[#E5C98B]">
                      <Clock className="h-3 w-3" strokeWidth={1.6} />
                      {UI_TEXT.barbers.availableToday[language]}{' '}
                      <span className="tabular-nums">
                        {formatTimeDisplay(nextSlot.time, language)}
                      </span>
                    </span>
                  ) : !worksToday ? (
                    <span className="inline-flex rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
                      {UI_TEXT.home.offToday[language]}
                    </span>
                  ) : (
                    <span className="inline-flex rounded-full bg-amber-950/60 px-3 py-1 text-[11px] font-medium text-amber-300">
                      {UI_TEXT.home.fullyBookedToday[language]}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-[var(--text-primary)]">
                    <Award className="h-3.5 w-3.5 text-[#C5A059]" strokeWidth={1.6} />
                    {barber.experienceYears} {UI_TEXT.barbers.yearsExp[language]}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-3 py-1">
                    <Globe className="h-3.5 w-3.5" strokeWidth={1.6} />
                    {barber.languages.map((l) => l[language]).join(', ')}
                  </span>
                </div>

                <div className="space-y-2 rounded-2xl bg-[var(--bg-subtle)] p-3.5 text-xs">
                  <div className="flex items-center justify-between text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                      {UI_TEXT.barbers.workingDays[language]}
                    </span>
                    <span className="flex items-center gap-1 text-[var(--text-primary)]">
                      <Clock className="h-3 w-3 text-[var(--text-muted)]" strokeWidth={1.6} />
                      {formatTimeDisplay(barber.shiftStart, language)} –{' '}
                      {formatTimeDisplay(barber.shiftEnd, language)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {DAY_NAMES_SHORT.map((d, idx) => {
                      const active = barber.workingDays.includes(idx);
                      return (
                        <span
                          key={idx}
                          className={`rounded-md px-2 py-0.5 text-[10px] font-medium ${
                            active
                              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                              : 'text-[var(--text-muted)] line-through opacity-50'
                          }`}
                        >
                          {d[language]}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-[11px] font-semibold text-[var(--text-muted)]">
                    {UI_TEXT.barbers.portfolio[language]}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {barber.portfolio.map((img, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-label={
                          language === 'ar'
                            ? `معاينة عمل ${i + 1} للحلاق ${barber.name.ar}`
                            : `Preview work ${i + 1} by ${barber.name.en}`
                        }
                        onClick={() =>
                          setPortfolioViewer({
                            images: barber.portfolio.map((pImg, pIdx) => ({
                              src: pImg,
                              alt: `${barber.name[language]} — ${pIdx + 1}`,
                              title: barber.name[language],
                              subtitle: `${UI_TEXT.barbers.portfolio[language]} #${pIdx + 1}`,
                            })),
                            index: i,
                          })
                        }
                        className="media-card-interactive group/thumb relative aspect-square overflow-hidden rounded-xl"
                      >
                        <LuxuryImage
                          src={img}
                          alt={`${barber.name[language]} portfolio sample ${i + 1}`}
                          width={240}
                          height={240}
                          containerClassName="h-full w-full"
                          className="object-cover transition-transform duration-500 group-hover/thumb:scale-110"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute bottom-1.5 end-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur-sm transition group-hover/thumb:opacity-100"
                        >
                          <Expand className="h-3 w-3" strokeWidth={1.8} />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className="mt-auto flex items-center gap-2.5 pt-4"
                  style={{ borderTop: '1px solid var(--divider)' }}
                >
                  <button
                    type="button"
                    onClick={() => setProfileBarberId(barber.id)}
                    className="min-h-[42px] rounded-full bg-[var(--bg-elevated)] px-5 text-xs font-semibold text-[var(--text-primary)] hover:opacity-90"
                  >
                    {UI_TEXT.barbers.viewProfile[language]}
                  </button>
                  <button
                    type="button"
                    onClick={() => startBookingWithBarber(barber.id)}
                    className="cta-primary flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full px-5 text-xs font-bold"
                  >
                    <Scissors className="h-3.5 w-3.5" strokeWidth={1.6} />
                    {language === 'ar' ? 'احجز' : 'Book'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <BarberProfileModal
        barber={activeProfileBarber}
        onClose={() => setProfileBarberId(null)}
      />

      <LuxuryImageViewer
        images={portfolioViewer?.images ?? []}
        initialIndex={portfolioViewer?.index ?? 0}
        open={Boolean(portfolioViewer)}
        onClose={() => setPortfolioViewer(null)}
      />
    </div>
  );
};
