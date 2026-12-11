"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Droplets, Clock, ShieldCheck, CheckCircle2, Calendar,
  Phone, User, MapPin, Star, Building2, Car, Sparkles,
  Send, MessageCircle, Camera, ChevronRight, Lock, Loader2
} from "lucide-react";
import { siteConfig } from "../../config";

function SafeImage({ src, alt, className }) {
  const [error, setError] = useState(false);

  if (error || !src) {
    return (
      <div className={`flex flex-col items-center justify-center bg-slate-800 text-slate-400 ${className}`}>
        <Car className="w-10 h-10 mb-2 text-sky-500/60" />
        <span className="text-xs font-medium">{siteConfig.brand.name}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setError(true)}
      className={className}
      loading="lazy"
    />
  );
}

export default function HomePage() {
  const [selectedIds, setSelectedIds] = useState(["complex-3phase"]);
  const [clientType, setClientType] = useState("private");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);

  // Занятые слоты на выбранную дату: { "10:00": 1, ... }
  const [bookedCounts, setBookedCounts] = useState({});
  const [loadingSlots, setLoadingSlots] = useState(false);

  const baysCount = siteConfig.brand.baysCount || 1;
  const isSupabaseConfigured =
    siteConfig.supabase?.url &&
    !siteConfig.supabase.url.includes("ВАШ_") &&
    siteConfig.supabase?.anonKey &&
    !siteConfig.supabase.anonKey.includes("ВАШ_");

  useEffect(() => {
    setDate(new Date().toISOString().split("T")[0]);
  }, []);

  // Загрузка занятых записей на выбранную дату
  const fetchBookedSlots = useCallback(async (selectedDate) => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    try {
      let rows = [];
      if (isSupabaseConfigured) {
        const query = `date=eq.${encodeURIComponent(selectedDate)}&status=neq.cancelled&select=time`;
        const res = await fetch(`${siteConfig.supabase.url}/rest/v1/bookings?${query}`, {
          headers: {
            apikey: siteConfig.supabase.anonKey,
            Authorization: `Bearer ${siteConfig.supabase.anonKey}`,
          },
        });
        if (res.ok) {
          rows = await res.json();
        }
      } else {
        const local = JSON.parse(localStorage.getItem("carwash_bookings") || "[]");
        rows = local.filter((b) => b.date === selectedDate && b.status !== "cancelled");
      }

      const counts = {};
      rows.forEach((item) => {
        if (item.time) {
          counts[item.time] = (counts[item.time] || 0) + 1;
        }
      });
      setBookedCounts(counts);

      // Автоматически выбираем первый свободный слот, если текущий занят или не выбран
      setTime((prevTime) => {
        if (prevTime && (counts[prevTime] || 0) < baysCount) return prevTime;
        const firstFree = siteConfig.timeSlots.find((s) => (counts[s] || 0) < baysCount);
        return firstFree || "";
      });
    } catch (err) {
      console.error("Ошибка загрузки расписания:", err);
    } finally {
      setLoadingSlots(false);
    }
  }, [isSupabaseConfigured, baysCount]);

  useEffect(() => {
    if (date) {
      fetchBookedSlots(date);
    }
  }, [date, fetchBookedSlots]);

  const toggleService = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const summary = useMemo(() => {
    const chosen = siteConfig.services.filter((s) => selectedIds.includes(s.id));
    const totalPrice = chosen.reduce((sum, item) => sum + item.price, 0);
    const totalDuration = chosen.reduce((sum, item) => sum + item.durationMin, 0);
    return { chosen, totalPrice, totalDuration };
  }, [selectedIds]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (selectedIds.length === 0) return alert("Выберите хотя бы одну услугу.");
    if (!time) return alert("На выбранную дату все слоты заняты или не выбрано время.");
    if ((bookedCounts[time] || 0) >= baysCount) {
      return alert("Это время только что заняли. Пожалуйста, выберите другой свободный слот.");
    }
    if (!name.trim() || !phone.trim()) return alert("Укажите имя и телефон.");

    setIsSubmitting(true);

    const newBooking = {
      id: "BK-" + Math.floor(1000 + Math.random() * 9000),
      createdAt: new Date().toISOString(),
      clientType,
      companyName: clientType === "corporate" ? companyName.trim() : "",
      name: name.trim(),
      phone: phone.trim(),
      date,
      time,
      services: summary.chosen.map((s) => ({ id: s.id, title: s.title, price: s.price })),
      totalPrice: summary.totalPrice,
      totalDuration: summary.totalDuration,
      status: "new",
    };

    try {
      if (isSupabaseConfigured) {
        const res = await fetch(`${siteConfig.supabase.url}/rest/v1/bookings`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: siteConfig.supabase.anonKey,
            Authorization: `Bearer ${siteConfig.supabase.anonKey}`,
            Prefer: "return=minimal",
          },
          body: JSON.stringify(newBooking),
        });

        if (!res.ok) {
          const errText = await res.text();
          throw new Error(errText || "Ошибка сохранения в облако");
        }
      } else {
        const existing = JSON.parse(localStorage.getItem("carwash_bookings") || "[]");
        localStorage.setItem("carwash_bookings", JSON.stringify([newBooking, ...existing]));
      }

      setSubmittedBooking(newBooking);
      // Обновляем занятые слоты сразу после успешной записи
      fetchBookedSlots(date);
    } catch (err) {
      alert("Не удалось отправить заявку: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-sky-500 selection:text-white">
      {/* НАВИГАЦИЯ */}
      <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500 flex items-center justify-center text-slate-950 font-bold">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold tracking-wide text-white block leading-none">
                {siteConfig.brand.name}
              </span>
              <span className="text-xs text-slate-400">г. {siteConfig.brand.city}</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <a href="#services" className="hover:text-sky-400 transition">Услуги и цены</a>
            <a href="#booking" className="hover:text-sky-400 transition">Онлайн-запись</a>
            <a href="#reviews" className="hover:text-sky-400 transition">Отзывы</a>
            <a href="#contacts" className="hover:text-sky-400 transition">Контакты</a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#booking"
              className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm px-4 py-2 rounded-xl transition"
            >
              Записаться
            </a>
            <Link
              href="/admin"
              title="Панель управления"
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
            >
              <Lock className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* ГЛАВНЫЙ ЭКРАН */}
      <section className="relative overflow-hidden py-14 md:py-24 border-b border-slate-900">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-medium mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              Работаем с частными лицами и автопарками в г. {siteConfig.brand.city}
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white leading-tight mb-4">
              Идеальная чистота авто <span className="text-sky-400">без очередей</span> и ожидания
            </h1>
            <p className="text-slate-400 text-base md:text-lg mb-8 leading-relaxed">
              {siteConfig.brand.slogan}. Бережная европейская автохимия, турбосушка без разводов и точный заезд по онлайн-записи.
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              <a
                href="#booking"
                className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-6 py-3.5 rounded-xl transition shadow-lg shadow-sky-500/20"
              >
                Записаться за 30 секунд
                <ChevronRight className="w-5 h-5" />
              </a>
              <a
                href={`tel:${siteConfig.contacts.phoneRaw}`}
                className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-medium px-6 py-3.5 rounded-xl transition"
              >
                <Phone className="w-4 h-4 text-sky-400" />
                {siteConfig.contacts.phone}
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800/80">
              <div>
                <div className="flex items-center gap-1.5 text-sky-400 font-bold text-lg">
                  <Clock className="w-4 h-4" /> от 20 мин
                </div>
                <p className="text-xs text-slate-400 mt-0.5">Строго по таймингу</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-sky-400 font-bold text-lg">
                  <ShieldCheck className="w-4 h-4" /> 100%
                </div>
                <p className="text-xs text-slate-400 mt-0.5">Безопасная химия Koch</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-sky-400 font-bold text-lg">
                  <Building2 className="w-4 h-4" /> B2B / ЭСФ
                </div>
                <p className="text-xs text-slate-400 mt-0.5">Договор для компаний</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-2xl overflow-hidden border border-slate-800 shadow-2xl aspect-[4/3]">
              <SafeImage
                src="https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1000&q=80"
                alt="Автомойка в Алматы"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ПРАЙС-ЛИСТ */}
      <section id="services" className="py-16 max-w-6xl mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">Услуги и прайс-лист</h2>
            <p className="text-slate-400 mt-1">
              Отметьте нужные услуги — мы сразу посчитаем итоговую стоимость и время работы.
            </p>
          </div>
          <span className="text-sm text-sky-400 font-medium">
            Выбрано услуг: {selectedIds.length}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {siteConfig.services.map((service) => {
            const isSelected = selectedIds.includes(service.id);
            return (
              <div
                key={service.id}
                onClick={() => toggleService(service.id)}
                className={`group cursor-pointer rounded-2xl border transition-all flex flex-col overflow-hidden ${
                  isSelected
                    ? "bg-slate-900 border-sky-500 ring-2 ring-sky-500/30"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="h-36 relative overflow-hidden">
                  <SafeImage
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-950/80 text-slate-200 backdrop-blur-sm">
                    {service.category}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-white text-base leading-snug mb-1.5">
                      {service.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-3 mb-4">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-lg text-white">
                        {service.price.toLocaleString()} {siteConfig.brand.currency}
                      </span>
                      <span className="block text-xs text-slate-400">
                        ~ {service.durationMin} мин
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        isSelected
                          ? "bg-sky-500 text-slate-950"
                          : "bg-slate-800 text-slate-200 group-hover:bg-slate-700"
                      }`}
                    >
                      {isSelected ? "Выбрано ✓" : "+ Добавить"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ФОРМА ОНЛАЙН-ЗАПИСИ */}
      <section id="booking" className="py-16 bg-slate-900/50 border-y border-slate-800/80">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-white">Онлайн-запись на мойку</h2>
            <p className="text-slate-400 mt-1">
              Заполните 3 простых шага — администратор перезвонит для подтверждения бокса.
            </p>
          </div>

          {submittedBooking ? (
            <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                Заявка #{submittedBooking.id} принята!
              </h3>
              <p className="text-slate-300 max-w-md mx-auto mb-6">
                Спасибо, <span className="font-semibold text-white">{submittedBooking.name}</span>!
                Наш администратор позвонит вам по номеру{" "}
                <span className="text-sky-400 font-medium">{submittedBooking.phone}</span> в течение 5 минут для согласования деталей записи.
              </p>
              <div className="bg-slate-950/70 rounded-xl p-4 max-w-md mx-auto text-sm text-left space-y-1.5 mb-6 border border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-400">Дата и время:</span>
                  <span className="font-medium text-white">{submittedBooking.date} в {submittedBooking.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Длительность:</span>
                  <span className="text-white">~ {submittedBooking.totalDuration} мин</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Итоговая стоимость:</span>
                  <span className="font-bold text-sky-400">
                    {submittedBooking.totalPrice.toLocaleString()} {siteConfig.brand.currency}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSubmittedBooking(null)}
                className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold px-6 py-2.5 rounded-xl transition"
              >
                Создать еще одну запись
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleBookingSubmit}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-8 shadow-xl"
            >
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-3">
                  Тип клиента
                </label>
                <div className="grid grid-cols-2 gap-3 max-w-md">
                  <button
                    type="button"
                    onClick={() => setClientType("private")}
                    className={`py-2.5 px-4 rounded-xl text-sm font-medium border transition flex items-center justify-center gap-2 ${
                      clientType === "private"
                        ? "bg-sky-500/15 border-sky-500 text-sky-400"
                        : "bg-slate-950 border-slate-800 text-slate-400"
                    }`}
                  >
                    <User className="w-4 h-4" /> Частный клиент
                  </button>
                  <button
                    type="button"
                    onClick={() => setClientType("corporate")}
                    className={`py-2.5 px-4 rounded-xl text-sm font-medium border transition flex items-center justify-center gap-2 ${
                      clientType === "corporate"
                        ? "bg-sky-500/15 border-sky-500 text-sky-400"
                        : "bg-slate-950 border-slate-800 text-slate-400"
                    }`}
                  >
                    <Building2 className="w-4 h-4" /> Юр. лицо / Автопарк
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-3">
                  1. Выбранные услуги (можно отметить несколько)
                </label>
                <div className="flex flex-wrap gap-2">
                  {siteConfig.services.map((s) => {
                    const active = selectedIds.includes(s.id);
                    return (
                      <button
                        type="button"
                        key={s.id}
                        onClick={() => toggleService(s.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                          active
                            ? "bg-sky-500 text-slate-950 border-sky-500 font-semibold"
                            : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        {s.title} — {s.price.toLocaleString()} {siteConfig.brand.currency}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">
                    2. Выберите дату
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="date"
                      value={date}
                      min={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-semibold text-slate-300">
                      Доступное время
                    </label>
                    {loadingSlots && (
                      <span className="inline-flex items-center gap-1 text-xs text-sky-400">
                        <Loader2 className="w-3 h-3 animate-spin" /> Проверка слотов...
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-36 overflow-y-auto pr-1">
                    {siteConfig.timeSlots.map((slot) => {
                      const used = bookedCounts[slot] || 0;
                      const isBooked = used >= baysCount;
                      const isSelected = time === slot && !isBooked;

                      return (
                        <button
                          type="button"
                          key={slot}
                          disabled={isBooked}
                          onClick={() => setTime(slot)}
                          title={isBooked ? "Это время уже занято" : "Свободно для записи"}
                          className={`py-1.5 rounded-lg text-xs font-medium border transition ${
                            isBooked
                              ? "bg-slate-950/40 text-slate-600 border-slate-800/50 line-through cursor-not-allowed"
                              : isSelected
                              ? "bg-sky-500 text-slate-950 border-sky-500 font-bold"
                              : "bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    Зачеркнутые слоты уже забронированы другими клиентами.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">
                    3. Ваше имя *
                  </label>
                  <input
                    type="text"
                    placeholder="Например, Арман"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-2">
                    Номер телефона *
                  </label>
                  <input
                    type="tel"
                    placeholder="+7 (700) 000-00-00"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
                {clientType === "corporate" && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-slate-300 mb-2">
                      Название компании / БИН (для договора)
                    </label>
                    <input
                      type="text"
                      placeholder="ТОО «Пример»"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                )}
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-400 block">
                    Итого ({summary.chosen.length} усл. • ~{summary.totalDuration} мин):
                  </span>
                  <span className="text-2xl font-extrabold text-white">
                    {summary.totalPrice.toLocaleString()} {siteConfig.brand.currency}
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting || !time}
                  className="inline-flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 disabled:opacity-60 text-slate-950 font-bold px-8 py-3.5 rounded-xl transition shadow-lg shadow-sky-500/20"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSubmitting ? "Отправка..." : "Подтвердить запись"}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* ОТЗЫВЫ */}
      <section id="reviews" className="py-16 max-w-6xl mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-8">Отзывы клиентов</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {siteConfig.reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-3">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-4">«{rev.text}»</p>
              </div>
              <div className="pt-3 border-t border-slate-800">
                <div className="font-semibold text-white text-sm">{rev.author}</div>
                <div className="text-xs text-slate-400">{rev.car}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* КОНТАКТЫ И КАРТА */}
      <footer id="contacts" className="bg-slate-900 border-t border-slate-800 py-14">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">
              Ждем вас в г. {siteConfig.brand.city}
            </h2>
            <div className="space-y-3 text-sm text-slate-300 mb-6">
              <p className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                {siteConfig.brand.address}
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-sky-400 shrink-0" />
                {siteConfig.brand.workingHours}
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                <a href={`tel:${siteConfig.contacts.phoneRaw}`} className="hover:text-sky-400">
                  {siteConfig.contacts.phone}
                </a>
              </p>
            </div>

            <div className="mb-6">
              <span className="text-xs uppercase tracking-wider text-slate-400 block mb-3">
                Мы в мессенджерах и соцсетях
              </span>
              <div className="flex flex-wrap gap-3">
                <a
                  href={siteConfig.contacts.socials.telegram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 border border-sky-500/30 text-sm font-medium transition"
                >
                  <Send className="w-4 h-4" /> Telegram
                </a>
                <a
                  href={siteConfig.contacts.socials.max}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-400 border border-indigo-500/30 text-sm font-medium transition"
                >
                  <MessageCircle className="w-4 h-4" /> MAX
                </a>
                <a
                  href={siteConfig.contacts.socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 text-pink-400 border border-pink-500/30 text-sm font-medium transition"
                >
                  <Camera className="w-4 h-4" /> Instagram
                </a>
              </div>
            </div>

            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition"
            >
              <Lock className="w-3.5 h-3.5" /> Вход для сотрудников и владельца
            </Link>
          </div>

          <div className="rounded-2xl overflow-hidden border border-slate-800 h-72 bg-slate-950">
            <iframe
              src={siteConfig.brand.mapEmbedUrl}
              width="100%"
              height="100%"
              frameBorder="0"
              title="Карта проезда"
            />
          </div>
        </div>
      </footer>
    </div>
  );
}
