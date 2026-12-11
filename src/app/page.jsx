'use client';
import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useScroll, useSpring, useTransform, useMotionValue, animate } from 'framer-motion';
import { Droplets, Clock, ShieldCheck, CheckCircle2, Calendar, Phone, User, MapPin, Star, Building2, Car, Sparkles, Send, MessageCircle, Camera, ChevronRight, Lock, Loader2, Check } from 'lucide-react';
import { siteConfig } from '../../config';
const h = React.createElement;

function AnimatedNumber({ value }) {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValue = useRef(value);
  useEffect(() => {
    const controls = animate(prevValue.current, value, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    prevValue.current = value;
    return () => controls.stop();
  }, [value]);
  return h('span', { className: 'tabular-nums' }, displayValue.toLocaleString('ru-RU'));
}

function SafeImage({ src, alt, className }) {
  const [error, setError] = useState(false);
  if (error || !src) {
    return h('div', { className: 'flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-[#090A0F] text-slate-400 ' + className },
      h(Car, { className: 'w-10 h-10 mb-2 text-[#00E5FF]/50' }),
      h('span', { className: 'text-[11px] uppercase tracking-widest text-slate-500' }, siteConfig.brand.name)
    );
  }
  return h('img', { src, alt, onError: () => setError(true), className, loading: 'lazy' });
}

function ServiceTiltCard({ service, isSelected, onToggle, currency }) {
  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), { stiffness: 260, damping: 22 });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), { stiffness: 260, damping: 22 });
  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  return h(motion.div, {
    variants: { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } },
    style: { perspective: 1000 }
  },
    h(motion.div, {
      ref: cardRef,
      onMouseMove: handleMouseMove,
      onMouseLeave: () => { mouseX.set(0); mouseY.set(0); },
      onClick: () => onToggle(service.id),
      style: { rotateX, rotateY, transformStyle: 'preserve-3d' },
      whileTap: { scale: 0.985 },
      className: 'group relative cursor-pointer rounded-2xl border backdrop-blur-md transition-colors duration-300 flex flex-col h-full overflow-hidden ' + (isSelected ? 'bg-white/10 border-[#00E5FF] shadow-[0_0_30px_-5px_rgba(0,229,255,0.3)]' : 'bg-white/5 border-white/10 hover:border-white/25')
    },
      isSelected && h('div', { className: 'absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5FF] to-transparent z-20' }),
      h('div', { className: 'h-40 relative overflow-hidden' },
        h(SafeImage, { src: service.image, alt: service.title, className: 'w-full h-full object-cover group-hover:scale-105 transition-transform duration-500' }),
        h('div', { className: 'absolute inset-0 bg-gradient-to-t from-[#090A0F] via-[#090A0F]/20 to-transparent' }),
        h('span', { className: 'absolute top-3 left-3 px-2.5 py-1 rounded-md text-[11px] font-semibold tracking-wider uppercase bg-[#090A0F]/80 text-slate-200 border border-white/10 backdrop-blur-md' }, service.category),
        isSelected && h(motion.div, { initial: { scale: 0 }, animate: { scale: 1 }, className: 'absolute top-3 right-3 w-7 h-7 rounded-full bg-[#00E5FF] text-[#090A0F] flex items-center justify-center shadow-[0_0_15px_rgba(0,229,255,0.7)]' },
          h(Check, { className: 'w-4 h-4 stroke-[3]' })
        )
      ),
      h('div', { className: 'p-5 flex-1 flex flex-col justify-between' },
        h('div', null,
          h('h3', { className: 'font-bold text-white text-base tracking-tight leading-snug mb-2 group-hover:text-[#00E5FF] transition-colors' }, service.title),
          h('p', { className: 'text-xs text-slate-400 leading-relaxed line-clamp-3 mb-5' }, service.description)
        ),
        h('div', { className: 'pt-3.5 border-t border-white/10 flex items-center justify-between' },
          h('div', null,
            h('span', { className: 'font-extrabold text-lg text-white tabular-nums tracking-tight' }, service.price.toLocaleString('ru-RU') + ' ' + currency),
            h('span', { className: 'block text-[11px] text-slate-400 tabular-nums' }, '~ ' + service.durationMin + ' мин')
          ),
          h('span', { className: 'px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wide transition-all ' + (isSelected ? 'bg-[#00E5FF] text-[#090A0F]' : 'bg-white/10 text-slate-200 border border-white/10') },
            isSelected ? 'Выбрано' : '+ Выбрать'
          )
        )
      )
    )
  );
}

export default function HomePage() {
  const [selectedIds, setSelectedIds] = useState(['complex-3phase']);
  const [clientType, setClientType] = useState('private');
  const [carType, setCarType] = useState('sedan');
  const CAR_TYPES = { sedan: { label: 'Седан', mult: 1 }, crossover: { label: 'Кроссовер', mult: 1.2 }, suv: { label: 'Внедорожник', mult: 1.4 } };
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);
  const [bookedCounts, setBookedCounts] = useState({});
  const [loadingSlots, setLoadingSlots] = useState(false);

  const { scrollYProgress, scrollY } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const heroBgY = useTransform(scrollY, [0, 600], [0, 140]);
  const heroGlowOpacity = useTransform(scrollY, [0, 500], [1, 0.25]);

  const baysCount = siteConfig.brand.baysCount || 1;
  const isSupabaseConfigured = siteConfig.supabase && siteConfig.supabase.url && !siteConfig.supabase.url.includes('ВАШ_') && siteConfig.supabase.anonKey && !siteConfig.supabase.anonKey.includes('ВАШ_');

  useEffect(() => { setDate(new Date().toISOString().split('T')[0]); }, []);

  const fetchBookedSlots = useCallback(async (selectedDate) => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    try {
      let rows = [];
      if (isSupabaseConfigured) {
        const res = await fetch(siteConfig.supabase.url + '/rest/v1/rpc/get_busy_slots', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: siteConfig.supabase.anonKey, Authorization: 'Bearer ' + siteConfig.supabase.anonKey },
          body: JSON.stringify({ target_date: selectedDate }),
        });
        if (res.ok) rows = await res.json();
      } else {
        const local = JSON.parse(localStorage.getItem('carwash_bookings') || '[]');
        rows = local.filter((b) => b.date === selectedDate && b.status !== 'cancelled');
      }
      const counts = {};
      rows.forEach((item) => { if (item.time) counts[item.time] = (counts[item.time] || 0) + 1; });
      setBookedCounts(counts);
      setTime((prev) => (prev && (counts[prev] || 0) < baysCount ? prev : siteConfig.timeSlots.find((s) => (counts[s] || 0) < baysCount) || ''));
    } catch (e) { console.error(e); } finally { setLoadingSlots(false); }
  }, [isSupabaseConfigured, baysCount]);

  useEffect(() => { if (date) fetchBookedSlots(date); }, [date, fetchBookedSlots]);

  const toggleService = (id) => setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));

  const summary = useMemo(() => {
    const chosen = siteConfig.services.filter((s) => selectedIds.includes(s.id));
    return {
      chosen,
      totalPrice: Math.round(chosen.reduce((sum, i) => sum + i.price, 0) * (CAR_TYPES[carType]?.mult || 1)),
      totalDuration: chosen.reduce((sum, i) => sum + i.durationMin, 0),
    };
  }, [selectedIds, carType]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (selectedIds.length === 0) return alert('Выберите хотя бы одну услугу.');
    if (!time) return alert('Нет свободных слотов на выбранную дату.');
    if (!name.trim() || !phone.trim()) return alert('Укажите имя и телефон.');
    setIsSubmitting(true);
    const newBooking = {
      id: 'BK-' + Math.floor(1000 + Math.random() * 9000),
      createdAt: new Date().toISOString(),
      clientType,
      carType: CAR_TYPES[carType]?.label || 'Седан',
      companyName: clientType === 'corporate' ? companyName.trim() : '',
      name: name.trim(),
      phone: phone.trim(),
      date,
      time,
      services: summary.chosen.map((s) => ({ id: s.id, title: s.title, price: s.price })),
      totalPrice: summary.totalPrice,
      totalDuration: summary.totalDuration,
      status: 'new',
    };
    try {
      if (isSupabaseConfigured) {
        const res = await fetch(siteConfig.supabase.url + '/rest/v1/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: siteConfig.supabase.anonKey, Authorization: 'Bearer ' + siteConfig.supabase.anonKey, Prefer: 'return=minimal' },
          body: JSON.stringify(newBooking),
        });
        if (!res.ok) throw new Error(await res.text());
      } else {
        const existing = JSON.parse(localStorage.getItem('carwash_bookings') || '[]');
        localStorage.setItem('carwash_bookings', JSON.stringify([newBooking, ...existing]));
      }
      setSubmittedBooking(newBooking);
      fetchBookedSlots(date);
    } catch (err) { alert('Ошибка: ' + err.message); } finally { setIsSubmitting(false); }
  };

  return h('div', { className: 'min-h-screen flex flex-col bg-[#090A0F] text-slate-100 relative overflow-x-hidden' },
    h(motion.div, { style: { scaleX }, className: 'fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-sky-500 via-[#00E5FF] to-white origin-left z-50 shadow-[0_0_12px_#00E5FF]' }),
    h('header', { className: 'sticky top-0 z-40 backdrop-blur-xl bg-[#090A0F]/80 border-b border-white/10' },
      h('div', { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between' },
        h('div', { className: 'flex items-center gap-3' },
          h('div', { className: 'w-9 h-9 rounded-xl bg-gradient-to-br from-[#00E5FF] to-sky-600 flex items-center justify-center text-[#090A0F] shadow-[0_0_20px_rgba(0,229,255,0.4)]' }, h(Droplets, { className: 'w-5 h-5' })),
          h('div', null,
            h('span', { className: 'font-extrabold tracking-tight text-white text-base sm:text-lg block leading-none' }, siteConfig.brand.name),
            h('span', { className: 'text-[11px] text-slate-400 tracking-wide' }, 'г. ' + siteConfig.brand.city)
          )
        ),
        h('nav', { className: 'hidden md:flex items-center gap-7 text-sm font-medium text-slate-300' },
          h('a', { href: '#services', className: 'hover:text-[#00E5FF] transition' }, 'Услуги и прайс'),
          h('a', { href: '#booking', className: 'hover:text-[#00E5FF] transition' }, 'Онлайн-запись'),
          h('a', { href: '#reviews', className: 'hover:text-[#00E5FF] transition' }, 'Отзывы'),
          h('a', { href: '#contacts', className: 'hover:text-[#00E5FF] transition' }, 'Контакты')
        ),
        h('div', { className: 'flex items-center gap-2.5' },
          h('a', { href: '#booking', className: 'btn-shimmer relative overflow-hidden bg-[#00E5FF] hover:bg-[#33ECFF] text-[#090A0F] text-xs sm:text-sm font-bold px-4 py-2 rounded-xl transition shadow-[0_0_20px_rgba(0,229,255,0.3)]' },
            h('span', { className: 'shimmer-streak pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/70 to-transparent -translate-x-full' }),
            h('span', { className: 'relative z-10' }, 'Записаться')
          ),
          h(Link, { href: '/admin', title: 'Панель управления', className: 'p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition' }, h(Lock, { className: 'w-4 h-4' }))
        )
      )
    ),
    h('section', { className: 'relative overflow-hidden py-14 md:py-24 border-b border-white/10' },
      h(motion.div, { style: { y: heroBgY, opacity: heroGlowOpacity }, className: 'pointer-events-none absolute inset-0 -z-10' },
        h('div', { className: 'absolute inset-0 opacity-20', style: { backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)', backgroundSize: '48px 48px' } }),
        h('div', { className: 'absolute -top-32 left-1/4 w-[500px] h-[500px] bg-[#00E5FF]/15 rounded-full blur-[140px]' })
      ),
      h('div', { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center' },
        h('div', { className: 'lg:col-span-7' },
          h(motion.div, { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.65 }, className: 'inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#00E5FF] text-xs font-medium mb-6' },
            h(Sparkles, { className: 'w-3.5 h-3.5' }), 'Частные авто и корпоративные парки • г. ' + siteConfig.brand.city
          ),
          h(motion.h1, { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: 0.1 }, className: 'text-4xl md:text-6xl font-black text-white tracking-[-0.03em] leading-tight mb-5' },
            'Зеркальный блеск кузова ', h('span', { className: 'bg-gradient-to-r from-[#00E5FF] via-sky-300 to-slate-200 bg-clip-text text-transparent' }, 'без очередей')
          ),
          h(motion.p, { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: 0.22 }, className: 'text-slate-400 text-base md:text-lg mb-9 leading-relaxed max-w-xl' },
            siteConfig.brand.slogan + '. Деликатная европейская автохимия, турбосушка без единого развода и заезд в бокс точно по времени.'
          ),
          h('div', { className: 'flex flex-wrap gap-4 mb-12' },
            h('a', { href: '#booking', className: 'btn-shimmer relative overflow-hidden inline-flex items-center gap-2 bg-[#00E5FF] hover:bg-[#33ECFF] text-[#090A0F] font-extrabold text-sm px-7 py-4 rounded-2xl transition shadow-[0_0_30px_rgba(0,229,255,0.35)]' },
              h('span', { className: 'shimmer-streak pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent -translate-x-full' }),
              h('span', { className: 'relative z-10 flex items-center gap-2' }, 'Записаться онлайн', h(ChevronRight, { className: 'w-4 h-4' }))
            ),
            h('a', { href: 'tel:' + siteConfig.contacts.phoneRaw, className: 'inline-flex items-center gap-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold text-sm px-6 py-4 rounded-2xl transition tabular-nums' },
              h(Phone, { className: 'w-4 h-4 text-[#00E5FF]' }), siteConfig.contacts.phone
            )
          ),
          h('div', { className: 'grid grid-cols-3 gap-4 pt-6 border-t border-white/10' },
            h('div', { className: 'bg-white/5 border border-white/10 rounded-xl p-3.5' },
              h('div', { className: 'flex items-center gap-1.5 text-white font-bold text-sm tabular-nums' }, h(Clock, { className: 'w-4 h-4 text-[#00E5FF]' }), ' от 20 мин'),
              h('p', { className: 'text-xs text-slate-400 mt-1' }, 'Точный тайминг бокса')
            ),
            h('div', { className: 'bg-white/5 border border-white/10 rounded-xl p-3.5' },
              h('div', { className: 'flex items-center gap-1.5 text-white font-bold text-sm' }, h(ShieldCheck, { className: 'w-4 h-4 text-[#00E5FF]' }), ' 100%'),
              h('p', { className: 'text-xs text-slate-400 mt-1' }, 'Химия Koch-Chemie')
            ),
            h('div', { className: 'bg-white/5 border border-white/10 rounded-xl p-3.5' },
              h('div', { className: 'flex items-center gap-1.5 text-white font-bold text-sm' }, h(Building2, { className: 'w-4 h-4 text-[#00E5FF]' }), ' B2B / УПД'),
              h('p', { className: 'text-xs text-slate-400 mt-1' }, 'Договор для компаний')
            )
          )
        ),
        h('div', { className: 'lg:col-span-5 relative' },
          h('div', { className: 'relative rounded-3xl overflow-hidden border border-white/15 shadow-[0_25px_70px_-15px_rgba(0,229,255,0.2)] aspect-[4/3]' },
            h(SafeImage, { src: siteConfig.heroImage || 'https://unsplash.com', alt: 'Детейлинг мойка', className: 'w-full h-full object-cover' }),
            h('div', { className: 'absolute inset-0 bg-gradient-to-t from-[#090A0F] via-transparent to-transparent' }),
            h('div', { className: 'absolute bottom-4 left-4 right-4 bg-[#090A0F]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex items-center gap-2.5 text-xs font-medium text-slate-200' },
              h('span', { className: 'w-2.5 h-2.5 rounded-full bg-[#00E5FF] animate-pulse' }),
              h('span', null, 'Онлайн-запись открыта • ' + siteConfig.brand.workingHours)
            )
          )
        )
      )
    ),

    h('section', { id: 'services', className: 'py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full' },
      h('div', { className: 'flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4' },
        h('div', null,
          h('span', { className: 'text-xs font-bold uppercase tracking-widest text-[#00E5FF] block mb-2' }, 'Конфигуратор услуг'),
          h('h2', { className: 'text-3xl md:text-4xl font-extrabold text-white tracking-[-0.02em]' }, 'Услуги и прайс-лист'),
          h('p', { className: 'text-slate-400 text-sm mt-2' }, 'Нажмите на карточки для выбора — итоговая стоимость и время пересчитаются автоматически.')
        ),
        h('div', { className: 'inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-slate-300 tabular-nums' },
          'Выбрано услуг: ', h('span', { className: 'text-[#00E5FF] font-bold' }, selectedIds.length)
        )
      ),
      h(motion.div, {
        initial: 'hidden', whileInView: 'visible', viewport: { once: true, amount: 0.1 },
        variants: { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } },
        className: 'grid sm:grid-cols-2 lg:grid-cols-4 gap-5'
      },
        siteConfig.services.map((service) =>
          h(ServiceTiltCard, { key: service.id, service, isSelected: selectedIds.includes(service.id), onToggle: toggleService, currency: siteConfig.brand.currency })
        )
      )
    ),
    h('section', { id: 'booking', className: 'py-16 md:py-24 border-y border-white/10 relative' },
      h('div', { className: 'max-w-4xl mx-auto px-4 sm:px-6 relative z-10' },
        h('div', { className: 'text-center mb-10' },
          h('span', { className: 'text-xs font-bold uppercase tracking-widest text-[#00E5FF] block mb-2' }, 'Бронирование бокса'),
          h('h2', { className: 'text-3xl md:text-4xl font-extrabold text-white tracking-[-0.02em]' }, 'Онлайн-запись на мойку'),
          h('p', { className: 'text-slate-400 text-sm mt-2' }, 'Выберите свободный слот — администратор перезвонит для подтверждения заезда.')
        ),
        h(AnimatePresence, { mode: 'wait' },
          submittedBooking
            ? h(motion.div, { key: 'success', initial: { opacity: 0, scale: 0.96 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0 }, className: 'bg-white/5 backdrop-blur-xl border border-[#00E5FF]/40 rounded-3xl p-8 text-center' },
                h('div', { className: 'w-16 h-16 rounded-2xl bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/30 flex items-center justify-center mx-auto mb-5' }, h(CheckCircle2, { className: 'w-8 h-8' })),
                h('h3', { className: 'text-2xl font-extrabold text-white mb-2' }, 'Заявка #' + submittedBooking.id + ' принята'),
                h('p', { className: 'text-slate-300 text-sm max-w-md mx-auto mb-6' }, 'Спасибо, ' + submittedBooking.name + '! Администратор позвонит на номер ' + submittedBooking.phone + ' в течение 5 минут.'),
                h('div', { className: 'bg-[#090A0F]/80 border border-white/10 rounded-2xl p-5 max-w-md mx-auto text-left text-xs space-y-2.5 mb-7 tabular-nums' },
                  h('div', { className: 'flex justify-between' }, h('span', { className: 'text-slate-400' }, 'Дата и время:'), h('span', { className: 'text-white font-semibold' }, submittedBooking.date + ' в ' + submittedBooking.time)),
                  h('div', { className: 'flex justify-between' }, h('span', { className: 'text-slate-400' }, 'Длительность:'), h('span', { className: 'text-white' }, '~ ' + submittedBooking.totalDuration + ' мин')),
                  h('div', { className: 'flex justify-between pt-2 border-t border-white/10' }, h('span', { className: 'text-slate-400' }, 'Итого:'), h('span', { className: 'text-[#00E5FF] font-extrabold text-sm' }, submittedBooking.totalPrice.toLocaleString('ru-RU') + ' ' + siteConfig.brand.currency))
                ),
                h('button', { onClick: () => setSubmittedBooking(null), className: 'bg-[#00E5FF] hover:bg-[#33ECFF] text-[#090A0F] font-bold px-7 py-3 rounded-xl text-sm' }, 'Создать еще одну запись')
              )
            : h(motion.form, { key: 'form', initial: { opacity: 0 }, animate: { opacity: 1 }, onSubmit: handleBookingSubmit, className: 'bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-9 space-y-8' },
                h('div', null,
                  h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3' }, 'Формат обслуживания'),
                  h('div', { className: 'grid grid-cols-2 gap-3' },
                    h('button', { type: 'button', onClick: () => setClientType('private'), className: 'py-3 px-4 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ' + (clientType === 'private' ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]' : 'bg-[#090A0F]/60 border-white/10 text-slate-400') }, h(User, { className: 'w-4 h-4' }), ' Частный клиент'),
                    h('button', { type: 'button', onClick: () => setClientType('corporate'), className: 'py-3 px-4 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ' + (clientType === 'corporate' ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]' : 'bg-[#090A0F]/60 border-white/10 text-slate-400') }, h(Building2, { className: 'w-4 h-4' }), ' Юр. лицо / Автопарк')
                  )
                ),
                h('div', null,
                  h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3' }, 'Тип кузова'),
                  h('div', { className: 'grid grid-cols-3 gap-2' },
                    Object.entries(CAR_TYPES).map(([k, v]) =>
                      h('button', {
                        key: k,
                        type: 'button',
                        onClick: () => setCarType(k),
                        className: 'py-2.5 px-2 rounded-xl text-xs font-bold border transition flex flex-col items-center gap-0.5 ' + (carType === k ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]' : 'bg-[#090A0F]/60 border-white/10 text-slate-400')
                      }, h('span', null, v.label), h('span', { className: 'text-[10px] opacity-75' }, v.mult === 1 ? 'Базовая цена' : '×' + v.mult))
                    )
                  )
                ),
                h('div', null,
                  h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3' }, '01. Выбранные услуги'),
                  h('div', { className: 'flex flex-wrap gap-2' },
                    siteConfig.services.map((s) => {
                      const active = selectedIds.includes(s.id);
                      return h('button', { type: 'button', key: s.id, onClick: () => toggleService(s.id), className: 'px-3.5 py-2 rounded-xl text-xs font-semibold border transition tabular-nums ' + (active ? 'bg-[#00E5FF] text-[#090A0F] border-[#00E5FF]' : 'bg-[#090A0F]/70 text-slate-300 border-white/10') },
                        s.title + ' — ' + s.price.toLocaleString('ru-RU') + ' ' + siteConfig.brand.currency
                      );
                    })
                  )
                ),

                h('div', { className: 'grid md:grid-cols-2 gap-6' },
                  h('div', null,
                    h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2' }, '02. Дата заезда'),
                    h('div', { className: 'relative' },
                      h(Calendar, { className: 'w-4 h-4 text-[#00E5FF] absolute left-3.5 top-3.5' }),
                      h('input', { type: 'date', value: date, min: date, onChange: (e) => setDate(e.target.value), required: true, className: 'w-full bg-[#090A0F]/80 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white tabular-nums focus:outline-none focus:border-[#00E5FF]' })
                    )
                  ),
                  h('div', null,
                    h('div', { className: 'flex items-center justify-between mb-2' },
                      h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400' }, 'Свободные слоты'),
                      loadingSlots && h('span', { className: 'text-[11px] text-[#00E5FF] flex items-center gap-1' }, h(Loader2, { className: 'w-3 h-3 animate-spin' }), ' Обновление...')
                    ),
                    h('div', { className: 'grid grid-cols-3 sm:grid-cols-4 gap-2' },
                      siteConfig.timeSlots.map((slot) => {
                        const now = new Date();
                        const todayStr = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().split('T')[0];
                        const [sh, sm] = slot.split(':').map(Number);
                        const isPastToday = date === todayStr && (sh * 60 + sm) <= (now.getHours() * 60 + now.getMinutes() + 15);
                        const isBooked = ((bookedCounts[slot] || 0) >= baysCount) || isPastToday;
                        const isSelected = time === slot && !isBooked;
                        return h('button', { type: 'button', key: slot, disabled: isBooked, onClick: () => setTime(slot), className: 'py-2 rounded-lg text-xs font-semibold border tabular-nums transition ' + (isBooked ? 'bg-white/5 text-slate-600 border-white/5 line-through cursor-not-allowed' : isSelected ? 'bg-[#00E5FF] text-[#090A0F] border-[#00E5FF] font-bold' : 'bg-[#090A0F]/70 text-slate-300 border-white/10 hover:border-[#00E5FF]/50') }, slot);
                      })
                    )
                  )
                ),
                h('div', { className: 'grid md:grid-cols-2 gap-4' },
                  h('div', null,
                    h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2' }, '03. Ваше имя *'),
                    h('input', { type: 'text', placeholder: 'Например, Арман', value: name, onChange: (e) => setName(e.target.value), required: true, className: 'w-full bg-[#090A0F]/80 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#00E5FF]' })
                  ),
                  h('div', null,
                    h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2' }, 'Номер телефона *'),
                    h('input', { type: 'tel', placeholder: '+7 (900) 000-00-00', value: phone, onChange: (e) => setPhone(e.target.value), required: true, className: 'w-full bg-[#090A0F]/80 border border-white/10 rounded-xl px-4 py-3 text-sm text-white tabular-nums focus:outline-none focus:border-[#00E5FF]' })
                  ),
                  clientType === 'corporate' && h('div', { className: 'md:col-span-2' },
                    h('label', { className: 'block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2' }, 'Название компании / ИНН'),
                    h('input', { type: 'text', placeholder: 'ООО «Пример»', value: companyName, onChange: (e) => setCompanyName(e.target.value), className: 'w-full bg-[#090A0F]/80 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#00E5FF]' })
                  )
                ),
                h('div', { className: 'pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4' },
                  h('div', null,
                    h('div', { className: 'text-xs text-slate-400 tabular-nums' },
                      'Выбрано услуг: ', h('strong', { className: 'text-white' }, summary.chosen.length),
                      ' • Время: ', h('strong', { className: 'text-white' }, '~', h(AnimatedNumber, { value: summary.totalDuration }), ' мин')
                    ),
                    h('div', { className: 'text-3xl font-black text-white mt-1 tabular-nums tracking-tight' },
                      h(AnimatedNumber, { value: summary.totalPrice }), ' ',
                      h('span', { className: 'text-[#00E5FF]' }, siteConfig.brand.currency)
                    )
                  ),
                  h('button', { type: 'submit', disabled: isSubmitting || !time, className: 'btn-shimmer relative overflow-hidden inline-flex items-center justify-center gap-2 bg-[#00E5FF] hover:bg-[#33ECFF] disabled:opacity-50 text-[#090A0F] font-extrabold text-sm px-8 py-4 rounded-xl transition' },
                    h('span', { className: 'shimmer-streak pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent -translate-x-full' }),
                    h('span', { className: 'relative z-10 flex items-center gap-2' },
                      isSubmitting && h(Loader2, { className: 'w-4 h-4 animate-spin' }),
                      isSubmitting ? 'Бронируем...' : 'Подтвердить запись'
                    )
                  )
                )
              )
        )
      )
    ),
    h('section', { id: 'reviews', className: 'py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full' },
      h('span', { className: 'text-xs font-bold uppercase tracking-widest text-[#00E5FF] block mb-2' }, 'Репутация'),
      h('h2', { className: 'text-3xl md:text-4xl font-extrabold text-white tracking-[-0.02em] mb-10' }, 'Отзывы клиентов'),
      h('div', { className: 'grid md:grid-cols-3 gap-6' },
        siteConfig.reviews.map((rev) =>
          h('div', { key: rev.id, className: 'bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex flex-col justify-between' },
            h('div', null,
              h('div', { className: 'flex gap-1 text-[#00E5FF] mb-4' },
                Array.from({ length: rev.rating }).map((_, i) => h(Star, { key: i, className: 'w-4 h-4 fill-[#00E5FF]' }))
              ),
              h('p', { className: 'text-sm text-slate-300 leading-relaxed mb-5' }, '«' + rev.text + '»')
            ),
            h('div', { className: 'pt-4 border-t border-white/10' },
              h('div', { className: 'font-bold text-white text-sm' }, rev.author),
              h('div', { className: 'text-xs text-slate-400 mt-0.5' }, rev.car)
            )
          )
        )
      )
    ),
    h('footer', { id: 'contacts', className: 'bg-[#06070B] border-t border-white/10 py-14 mt-auto' },
      h('div', { className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-12 gap-8 items-start' },
        h('div', { className: 'md:col-span-5 space-y-4' },
          h('span', { className: 'text-xs font-bold uppercase tracking-widest text-[#00E5FF] block' }, 'Локация и связь'),
          h('h3', { className: 'text-2xl font-extrabold text-white tracking-tight' }, 'Ждем вас в г. ' + siteConfig.brand.city),
          h('p', { className: 'text-sm text-slate-400 flex items-center gap-2' }, h(MapPin, { className: 'w-4 h-4 text-[#00E5FF] shrink-0' }), ' ', siteConfig.brand.address),
          h('p', { className: 'text-sm text-slate-400 flex items-center gap-2 tabular-nums' }, h(Clock, { className: 'w-4 h-4 text-[#00E5FF] shrink-0' }), ' ', siteConfig.brand.workingHours),
          h('div', { className: 'pt-3 flex flex-wrap gap-2.5' },
            h('a', { href: (siteConfig.contacts.socials && siteConfig.contacts.socials.telegram) || siteConfig.contacts.telegram || '#', target: '_blank', rel: 'noreferrer', className: 'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-white' }, h(Send, { className: 'w-3.5 h-3.5 text-[#00E5FF]' }), ' Telegram'),
            h('a', { href: (siteConfig.contacts.socials && siteConfig.contacts.socials.max) || siteConfig.contacts.max || '#', target: '_blank', rel: 'noreferrer', className: 'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-white' }, h(MessageCircle, { className: 'w-3.5 h-3.5 text-[#00E5FF]' }), ' MAX'),
            h('a', { href: (siteConfig.contacts.socials && siteConfig.contacts.socials.instagram) || siteConfig.contacts.instagram || '#', target: '_blank', rel: 'noreferrer', className: 'inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-white' }, h(Camera, { className: 'w-3.5 h-3.5 text-[#00E5FF]' }), ' Instagram')
          )
        ),
        h('div', { className: 'md:col-span-7' },
          h('div', { className: 'rounded-2xl overflow-hidden border border-white/10 h-64 bg-white/5' },
            h('iframe', { src: siteConfig.brand.mapEmbedUrl || siteConfig.contacts.mapEmbedUrl, width: '100%', height: '100%', style: { border: 0 }, loading: 'lazy', title: 'Карта проезда' })
          )
        )
      )
    )
  );
}
