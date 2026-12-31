import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, PanInfo, useDragControls, useMotionValue } from 'framer-motion';
import {
  Check,
  Clock,
  Plus,
  Scissors,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { CATEGORY_LABELS, formatSelectedServicesCount, UI_TEXT } from '../data/translations';
import { ServiceCategory, ServiceItem, StyleItem } from '../types/booking';
import { LuxuryImage } from '../components/LuxuryImage';
import { DetailModal } from '../components/DetailModal';

const CATEGORIES: ServiceCategory[] = [
  'all',
  'haircuts',
  'beard',
  'skin-fade',
  'vip',
  'kids',
  'skincare',
];

type SortOption = 'popular' | 'price-low' | 'price-high' | 'duration';
type DurationFilter = 'all' | 'short' | 'medium' | 'long';

export const ExplorePage: React.FC = () => {
  const {
    language,
    styles,
    services,
    bookingDraft,
    draftTotalDuration,
    draftTotalPrice,
    toggleDraftService,
    startBookingWithStyle,
    navigateTo,
    updateDraft,
    registerBackHandler,
  } = useBooking();

  const filterSheetY = useMotionValue(0);
  const filterSheetDrag = useDragControls();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');
  const [modalStyle, setModalStyle] = useState<StyleItem | null>(null);
  const [modalService, setModalService] = useState<ServiceItem | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const filterWrapRef = useRef<HTMLDivElement>(null);

  // Outside click dismissal on desktop popover
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (window.innerWidth < 640) return;
      if (filterWrapRef.current && !filterWrapRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  // Lock body scroll on mobile when filter sheet is open + register back handler
  useEffect(() => {
    if (!filterOpen) return;
    const unregister = registerBackHandler('explore-filter-sheet', () => {
      setFilterOpen(false);
      return true;
    });
    let prevOverflow = '';
    if (window.innerWidth < 640) {
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    return () => {
      unregister();
      if (window.innerWidth < 640) {
        document.body.style.overflow = prevOverflow;
      }
    };
  }, [filterOpen, registerBackHandler]);

  const handleFilterDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const velocity = filterSheetY.getVelocity();
    if (info.offset.y > 100 || velocity > 440) {
      animate(filterSheetY, 500, { type: 'spring', duration: 0.38, bounce: 0, velocity });
      window.setTimeout(() => {
        filterSheetY.set(0);
        setFilterOpen(false);
      }, 150);
    } else {
      animate(filterSheetY, 0, { type: 'spring', stiffness: 360, damping: 32, velocity });
    }
  };

  const matchesDuration = (minutes: number): boolean => {
    if (durationFilter === 'short') return minutes <= 30;
    if (durationFilter === 'medium') return minutes > 30 && minutes <= 60;
    if (durationFilter === 'long') return minutes > 60;
    return true;
  };

  const filteredStyles = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = styles.filter((s) => {
      const catOk = category === 'all' || s.category === category;
      const durOk = matchesDuration(s.durationMinutes);
      const qOk =
        !q ||
        s.name.ar.toLowerCase().includes(q) ||
        s.name.en.toLowerCase().includes(q) ||
        s.shortDesc.ar.toLowerCase().includes(q) ||
        s.shortDesc.en.toLowerCase().includes(q);
      return catOk && durOk && qOk;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'duration') return a.durationMinutes - b.durationMinutes;
      return Number(Boolean(b.trending)) - Number(Boolean(a.trending));
    });
  }, [styles, query, category, sortBy, durationFilter]);

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = services.filter((s) => {
      const catOk = category === 'all' || s.category === category;
      const durOk = matchesDuration(s.durationMinutes);
      const qOk =
        !q ||
        s.name.ar.toLowerCase().includes(q) ||
        s.name.en.toLowerCase().includes(q) ||
        s.shortDesc.ar.toLowerCase().includes(q) ||
        s.shortDesc.en.toLowerCase().includes(q);
      return catOk && durOk && qOk;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'duration') return a.durationMinutes - b.durationMinutes;
      return Number(Boolean(b.popular)) - Number(Boolean(a.popular));
    });
  }, [services, query, category, sortBy, durationFilter]);

  const resetAll = () => {
    setQuery('');
    setCategory('all');
    setSortBy('popular');
    setDurationFilter('all');
  };

  const hasActiveFilters = sortBy !== 'popular' || durationFilter !== 'all';

  const renderFilterBody = () => (
    <div className="space-y-5">
      <div>
        <p className="mb-2.5 text-xs font-semibold text-[var(--text-muted)]">
          {UI_TEXT.explore.sortBy[language]}
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              ['popular', UI_TEXT.explore.sortPopular[language]],
              ['price-low', UI_TEXT.explore.sortPriceLow[language]],
              ['price-high', UI_TEXT.explore.sortPriceHigh[language]],
              ['duration', UI_TEXT.explore.sortDuration[language]],
            ] as [SortOption, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setSortBy(value)}
              className={`min-h-[44px] rounded-xl px-3 text-xs font-semibold ${
                sortBy === value
                  ? 'bg-[#A92616] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2.5 text-xs font-semibold text-[var(--text-muted)]">
          {UI_TEXT.explore.durationFilter[language]}
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              ['all', UI_TEXT.explore.durAll[language]],
              ['short', UI_TEXT.explore.dur30[language]],
              ['medium', UI_TEXT.explore.dur60[language]],
              ['long', UI_TEXT.explore.dur90[language]],
            ] as [DurationFilter, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setDurationFilter(value)}
              className={`min-h-[44px] rounded-xl px-3 text-xs font-semibold ${
                durationFilter === value
                  ? 'bg-[#A92616] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`mx-auto max-w-7xl px-5 pt-10 sm:px-6 lg:px-8 lg:pt-16 ${
        bookingDraft.serviceIds.length > 0 ? 'pb-48 lg:pb-28' : 'pb-28 lg:pb-20'
      }`}
    >
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-4xl font-extrabold text-[var(--text-primary)] sm:text-5xl">
            {UI_TEXT.explore.title[language]}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[var(--text-secondary)] sm:text-base">
            {UI_TEXT.explore.subtitle[language]}
          </p>
        </div>

        <div ref={filterWrapRef} className="relative flex w-full max-w-lg items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 start-4 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              strokeWidth={1.6}
            />
            <input
              type="search"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={UI_TEXT.explore.searchPlaceholder[language]}
              placeholder={UI_TEXT.explore.searchPlaceholder[language]}
              className="h-12 w-full rounded-full bg-[var(--bg-surface)] ps-11 pe-11 text-base text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[#A92616] sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={language === 'ar' ? 'مسح البحث' : 'Clear search'}
                className="absolute top-1/2 end-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" strokeWidth={1.8} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFilterOpen((prev) => !prev)}
            aria-label={UI_TEXT.explore.filters[language]}
            aria-expanded={filterOpen}
            className={`relative inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold ${
              filterOpen || hasActiveFilters
                ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.7} />
            <span className="hidden sm:inline">{UI_TEXT.explore.filters[language]}</span>
            {hasActiveFilters && (
              <span className="absolute top-2 end-2 h-2 w-2 rounded-full bg-[#A92616]" />
            )}
          </button>

          {/* Desktop Popover */}
          <AnimatePresence>
            {filterOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.97, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 4 }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                className="surface-card hidden sm:block sm:absolute sm:top-14 sm:end-0 sm:z-30 sm:w-80 sm:rounded-3xl sm:p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--text-primary)]">
                    {UI_TEXT.explore.filters[language]}
                  </span>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="text-xs font-medium text-[var(--accent-text)] hover:opacity-80"
                  >
                    {UI_TEXT.explore.resetFilters[language]}
                  </button>
                </div>
                {renderFilterBody()}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Category Filter Pills with subtle edge scroll fade */}
      <div data-swipe-ignore="true" className="relative mb-10">
        <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[42px] shrink-0 rounded-full px-5 text-sm font-medium ${
                  active
                    ? 'bg-[#A92616] text-white'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                {CATEGORY_LABELS[cat][language]}
              </button>
            );
          })}
        </div>
      </div>

      {filteredStyles.length === 0 && filteredServices.length === 0 ? (
        <div className="surface-card rounded-3xl py-20 text-center">
          <Search className="mx-auto h-10 w-10 text-[var(--text-muted)]" strokeWidth={1.5} />
          <h3 className="mt-4 font-display text-xl font-bold text-[var(--text-primary)]">
            {UI_TEXT.explore.noResults[language]}
          </h3>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {UI_TEXT.explore.noResultsHint[language]}
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="cta-primary mt-6 min-h-[44px] rounded-full px-6 text-sm font-semibold"
          >
            {UI_TEXT.explore.resetFilters[language]}
          </button>
        </div>
      ) : (
        <div className="space-y-16 lg:space-y-20">
          {filteredStyles.length > 0 && (
            <section>
              <div className="mb-6 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                  <Sparkles className="h-5 w-5 text-[var(--accent-text)]" strokeWidth={1.6} />
                  {UI_TEXT.explore.trendingStyles[language]}
                </h2>
                <span className="rounded-full bg-[var(--bg-surface)] px-3 py-1 text-xs tabular-nums text-[var(--text-muted)]">
                  {filteredStyles.length}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {filteredStyles.map((style) => (
                  <div
                    key={style.id}
                    onClick={() => setModalStyle(style)}
                    className="media-card-interactive surface-card group cursor-pointer overflow-hidden rounded-3xl"
                  >
                    <div className="relative aspect-[3/4] w-full">
                      <LuxuryImage
                        src={style.image}
                        alt={`${style.name[language]} — ${style.shortDesc[language]}`}
                        width={600}
                        height={800}
                        containerClassName="h-full w-full"
                        className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(to top, rgba(11,11,13,0.95) 8%, rgba(11,11,13,0.42) 45%, transparent 78%)',
                        }}
                      />

                      <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between">
                        <span className="rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                          {CATEGORY_LABELS[style.category][language]}
                        </span>
                        <span className="rounded-full bg-[#A92616] px-2.5 py-1 text-[11px] font-bold text-white">
                          {style.price} {UI_TEXT.currency[language]}
                        </span>
                      </div>

                      <div className="absolute bottom-0 inset-x-0 p-4">
                        <h3 className="font-display text-lg font-bold text-white">
                          {style.name[language]}
                        </h3>
                        <p className="mt-1 line-clamp-1 text-xs text-[#D0D0D8]">
                          {style.shortDesc[language]}
                        </p>
                        <div className="mt-3.5 flex items-center gap-2">
                          <span className="inline-flex min-h-[42px] items-center gap-1 rounded-full bg-white/14 px-3 text-xs text-white backdrop-blur-sm">
                            <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
                            {style.durationMinutes} {UI_TEXT.minUnit[language]}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              startBookingWithStyle(style.id);
                            }}
                            className="cta-primary min-h-[42px] flex-1 rounded-full px-3 text-xs font-bold"
                          >
                            {UI_TEXT.home.bookThisStyle[language]}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {filteredServices.length > 0 && (
            <section>
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  {UI_TEXT.explore.fullServiceMenu[language]}
                </h2>
                <span className="rounded-full bg-[var(--bg-surface)] px-3 py-1 text-xs tabular-nums text-[var(--text-muted)]">
                  {filteredServices.length}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {filteredServices.map((service) => {
                  const selected = bookingDraft.serviceIds.includes(service.id);
                  return (
                    <div
                      key={service.id}
                      onClick={() => setModalService(service)}
                      className={`media-card-interactive group flex cursor-pointer gap-4 rounded-3xl p-4 sm:p-5 transition ${
                        selected
                          ? 'bg-[var(--accent-soft)] ring-1 ring-[#A92616]'
                          : 'surface-card hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl sm:h-32 sm:w-28">
                        <LuxuryImage
                          src={service.image}
                          alt={service.name[language]}
                          width={240}
                          height={280}
                          containerClassName="h-full w-full"
                          className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        />
                        {service.popular && (
                          <span className="absolute top-1.5 start-1.5 rounded-full bg-[#A92616] px-2 py-0.5 text-[10px] font-bold text-white">
                            VIP
                          </span>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-base font-bold text-[var(--text-primary)] sm:text-lg">
                              {service.name[language]}
                            </h3>
                            <span className="shrink-0 text-sm font-extrabold tabular-nums text-[var(--text-primary)]">
                              {service.price}{' '}
                              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                                {UI_TEXT.currency[language]}
                              </span>
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {service.shortDesc[language]}
                          </p>
                          {service.includes && service.includes.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {service.includes.slice(0, 3).map((inc, idx) => (
                                <span
                                  key={idx}
                                  className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
                                >
                                  {inc[language]}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)]">
                            <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
                            {service.durationMinutes} {UI_TEXT.minUnit[language]}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleDraftService(service.id);
                            }}
                            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold ${
                              selected
                                ? 'bg-[#A92616] text-white'
                                : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[#A92616] hover:text-white'
                            }`}
                          >
                            {selected ? (
                              <>
                                <Check className="h-4 w-4" strokeWidth={2} />
                                {UI_TEXT.explore.added[language]}
                              </>
                            ) : (
                              <>
                                <Plus className="h-4 w-4" strokeWidth={1.8} />
                                {UI_TEXT.explore.addToBooking[language]}
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Mobile Opaque Bottom Sheet — Filters & Sort */}
      <AnimatePresence>
        {filterOpen && (
          <div className="fixed inset-0 z-[85] flex items-end sm:hidden" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setFilterOpen(false)}
              className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              style={{ y: filterSheetY }}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              drag="y"
              dragControls={filterSheetDrag}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 280 }}
              dragElastic={{ top: 0.04, bottom: 0.45 }}
              onDragEnd={handleFilterDragEnd}
              className="relative z-10 w-full rounded-t-3xl bg-[var(--bg-surface)] pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
            >
              <div
                onPointerDown={(e) => filterSheetDrag.start(e)}
                className="flex cursor-grab touch-none justify-center pt-3 pb-2"
              >
                <span className="h-1 w-10 rounded-full bg-[var(--text-muted)]/45" />
              </div>
              <div
                className="flex items-center justify-between px-5 pb-3.5 pt-1"
                style={{ borderBottom: '1px solid var(--divider)' }}
              >
                <span className="font-display text-base font-bold text-[var(--text-primary)]">
                  {UI_TEXT.explore.filters[language]}
                </span>
                <button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  aria-label={language === 'ar' ? 'إغلاق التصفية' : 'Close filters'}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>
              <div className="p-5">
                {renderFilterBody()}
                <div className="mt-6 flex gap-2.5">
                  <button
                    type="button"
                    onClick={resetAll}
                    className="min-h-[46px] flex-1 rounded-full bg-[var(--bg-elevated)] text-sm font-semibold text-[var(--text-primary)]"
                  >
                    {UI_TEXT.explore.resetFilters[language]}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterOpen(false)}
                    className="cta-primary min-h-[46px] flex-[1.5] rounded-full text-sm font-bold"
                  >
                    {language === 'ar' ? 'تطبيق' : 'Apply'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Opaque Floating Cart Bar */}
      <AnimatePresence>
        {bookingDraft.serviceIds.length > 0 && !searchFocused && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            className="fixed bottom-[90px] inset-x-3 z-40 mx-auto max-w-2xl lg:bottom-6 lg:inset-x-4"
          >
            <div
              className="flex items-center justify-between gap-3 rounded-full bg-[var(--bg-surface)] px-4 py-2.5 shadow-2xl sm:px-5 sm:py-3"
              style={{ boxShadow: '0 20px 50px -14px rgba(0,0,0,0.75), 0 0 0 1px var(--divider)' }}
            >
              <div className="min-w-0 ps-1">
                <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                  {formatSelectedServicesCount(bookingDraft.serviceIds.length, language)}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {draftTotalDuration} {UI_TEXT.minUnit[language]} • {draftTotalPrice}{' '}
                  {UI_TEXT.currency[language]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  updateDraft({ step: 2 });
                  navigateTo('book');
                }}
                className="cta-primary inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full px-5 text-xs font-bold sm:text-sm"
              >
                <Scissors className="h-4 w-4" strokeWidth={1.6} />
                {UI_TEXT.explore.continueBooking[language]}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <DetailModal
        styleItem={modalStyle}
        serviceItem={modalService}
        onClose={() => {
          setModalStyle(null);
          setModalService(null);
        }}
      />
    </div>
  );
};
