const fs = require("fs");

const globalsCss = `@tailwind base;
@tailwind components;
@tailwind utilities;

@keyframes shimmer {
  0% { transform: translateX(-120%) skewX(-20deg); }
  100% { transform: translateX(220%) skewX(-20deg); }
}

.btn-shimmer:hover .shimmer-streak {
  animation: shimmer 0.85s ease-in-out forwards;
}`;

const layoutJsx = `import "./globals.css";

export const metadata = {
  title: "AQUA JET CHITA — Премиальная автомойка и детейлинг",
  description: "Технологичная онлайн-запись на автомойку в Чите без очередей",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru" className="scroll-smooth">
      <body className="bg-[#090A0F] text-slate-100 antialiased selection:bg-[#00E5FF] selection:text-[#090A0F]">
        {children}
      </body>
    </html>
  );
}`;

const pageJsx = `"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  motion, AnimatePresence, useScroll, useSpring, useTransform, useMotionValue, animate
} from "framer-motion";
import {
  Droplets, Clock, ShieldCheck, CheckCircle2, Calendar,
  Phone, User, MapPin, Star, Building2, Car, Sparkles,
  Send, MessageCircle, Camera, ChevronRight, Lock, Loader2, Check
} from "lucide-react";
import { siteConfig } from "../../config";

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
  return h("span", { className: "tabular-nums" }, displayValue.toLocaleString("ru-RU"));
}

function SafeImage({ src, alt, className }) {
  const [error, setError] = useState(false);
  if (error || !src) {
    return h("div", { className: \`flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-[#090A0F] text-slate-400 \${className}\` },
      h(Car, { className: "w-10 h-10 mb-2 text-[#00E5FF]/50" }),
      h("span", { className: "text-[11px] uppercase tracking-widest text-slate-500" }, siteConfig.brand.name)
    );
  }
  return h("img", { src, alt, onError: () => setError(true), className, loading: "lazy" });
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
      style: { rotateX, rotateY, transformStyle: "preserve-3d" },
      whileTap: { scale: 0.985 },
      className: \`group relative cursor-pointer rounded-2xl border backdrop-blur-md transition-colors duration-300 flex flex-col h-full overflow-hidden \${
        isSelected
          ? "bg-white/[0.06] border-[#00E5FF] shadow-[0_0_30px_-5px_rgba(0,229,255,0.3)]"
          : "bg-white/[0.025] border-white/10 hover:border-white/25 hover:bg-white/[0.04]"
      }\`
    },
      isSelected && h("div", { className: "absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#00E5FF] to-transparent z-20" }),
      h("div", { className: "h-40 relative overflow-hidden" },
        h(SafeImage, { src: service.image, alt: service.title, className: "w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" }),
        h("div", { className: "absolute inset-0 bg-gradient-to-t from-[#090A0F] via-[#090A0F]/20 to-transparent" }),
        h("span", { className: "absolute top-3 left-3 px-2.5 py-1 rounded-md text-[11px] font-semibold tracking-wider uppercase bg-[#090A0F]/80 text-slate-200 border border-white/10 backdrop-blur-md" }, service.category),
        isSelected && h(motion.div, { initial: { scale: 0 }, animate: { scale: 1 }, className: "absolute top-3 right-3 w-7 h-7 rounded-full bg-[#00E5FF] text-[#090A0F] flex items-center justify-center shadow-[0_0_15px_rgba(0,229,255,0.7)]" },
          h(Check, { className: "w-4 h-4 stroke-[3]" })
        )
      ),
      h("div", { className: "p-5 flex-1 flex flex-col justify-between" },
        h("div", null,
          h("h3", { className: "font-bold text-white text-base tracking-tight leading-snug mb-2 group-hover:text-[#00E5FF] transition-colors" }, service.title),
          h("p", { className: "text-xs text-slate-400 leading-relaxed line-clamp-3 mb-5" }, service.description)
        ),
        h("div", { className: "pt-3.5 border-t border-white/10 flex items-center justify-between" },
          h("div", null,
            h("span", { className: "font-extrabold text-lg text-white tabular-nums tracking-tight" }, \`\${service.price.toLocaleString("ru-RU")} \${currency}\`),
            h("span", { className: "block text-[11px] text-slate-400 tabular-nums" }, \`~ \${service.durationMin} мин\`)
          ),
          h("span", { className: \`px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-wide transition-all \${isSelected ? "bg-[#00E5FF] text-[#090A0F]" : "bg-white/[0.06] text-slate-200 border border-white/10"}\` },
            isSelected ? "Выбрано" : "+ Выбрать"
          )
        )
      )
    )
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
  const [bookedCounts, setBookedCounts] = useState({});
  const [loadingSlots, setLoadingSlots] = useState(false);

  const { scrollYProgress, scrollY } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const heroBgY = useTransform(scrollY, [0, 600], [0, 140]);
  const heroGlowOpacity = useTransform(scrollY, [0, 500], [1, 0.25]);

  const baysCount = siteConfig.brand.baysCount || 1;
  const isSupabaseConfigured =
    siteConfig.supabase?.url && !siteConfig.supabase.url.includes("ВАШ_") &&
    siteConfig.supabase?.anonKey && !siteConfig.supabase.anonKey.includes("ВАШ_");

  useEffect(() => { setDate(new Date().toISOString().split("T")[0]); }, []);

  const fetchBookedSlots = useCallback(async (selectedDate) => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    try {
      let rows = [];
      if (isSupabaseConfigured) {
        const res = await fetch(\`\${siteConfig.supabase.url}/rest/v1/bookings?date=eq.\${encodeURIComponent(selectedDate)}&status=neq.cancelled&select=time\`, {
          headers: { apikey: siteConfig.supabase.anonKey, Authorization: \`Bearer \${siteConfig.supabase.anonKey}\` },
        });
        if (res.ok) rows = await res.json();
      } else {
        const local = JSON.parse(localStorage.getItem("carwash_bookings") || "[]");
        rows = local.filter((b) => b.date === selectedDate && b.status !== "cancelled");
      }
      const counts = {};
      rows.forEach((item) => { if (item.time) counts[item.time] = (counts[item.time] || 0) + 1; });
      setBookedCounts(counts);
      setTime((prev) => (prev && (counts[prev] || 0) < baysCount ? prev : siteConfig.timeSlots.find((s) => (counts[s] || 0) < baysCount) || ""));
    } catch (e) { console.error(e); } finally { setLoadingSlots(false); }
  }, [isSupabaseConfigured, baysCount]);

  useEffect(() => { if (date) fetchBookedSlots(date); }, [date, fetchBookedSlots]);

  const toggleService = (id) => setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));

  const summary = useMemo(() => {
    const chosen = siteConfig.services.filter((s) => selectedIds.includes(s.id));
    return {
      chosen,
      totalPrice: chosen.reduce((sum, i) => sum + i.price, 0),
      totalDuration: chosen.reduce((sum, i) => sum + i.durationMin, 0),
    };
  }, [selectedIds]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (selectedIds.length === 0) return alert("Выберите хотя бы одну услугу.");
    if (!time) return alert("Нет свободных слотов на выбранную дату.");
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
        const res = await fetch(\`\${siteConfig.supabase.url}/rest/v1/bookings\`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
