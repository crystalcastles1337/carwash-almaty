"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Search, PhoneCall, CheckCircle, XCircle, Edit3, Trash2,
  LogOut, ArrowLeft, Shield, DollarSign, Calendar, Clock, RefreshCw
} from "lucide-react";
import { siteConfig } from "../../../config";
const OWNER_EMAIL = "owner@aquajet.ru";

const STATUS_MAP = {
  new: { label: "Новая (нужен звонок)", color: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
  confirmed: { label: "Согласована", color: "bg-sky-500/15 text-sky-400 border-sky-500/30" },
  completed: { label: "Выполнена", color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  cancelled: { label: "Отменена", color: "bg-rose-500/15 text-rose-400 border-rose-500/30" },
};

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [loginInput, setLoginInput] = useState("");
  const [passInput, setPassInput] = useState("");
  const [authError, setAuthError] = useState("");

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingBooking, setEditingBooking] = useState(null);

  const isSupabaseConfigured =
    siteConfig.supabase?.url &&
    !siteConfig.supabase.url.includes("ВАШ_PROJECT_ID") &&
    siteConfig.supabase?.anonKey &&
    !siteConfig.supabase.anonKey.includes("ВАШ_ANON");

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      if (isSupabaseConfigured) {
        const res = await fetch(
          `${siteConfig.supabase.url}/rest/v1/bookings?select=*&order=createdAt.desc`,
          {
            headers: {
              apikey: siteConfig.supabase.anonKey,
              Authorization: `Bearer ${user?.accessToken || siteConfig.supabase.anonKey}`,
            },
          }
        );
        if (res.ok) {
          const data = await res.json();
          setBookings(data);
        }
      } else {
        const saved = JSON.parse(localStorage.getItem("carwash_bookings") || "[]");
        setBookings(saved);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [isSupabaseConfigured]);

  useEffect(() => {
    const savedUser = sessionStorage.getItem("carwash_admin_session");
    if (savedUser) setUser(JSON.parse(savedUser));
    fetchBookings();
  }, [fetchBookings]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch(`${siteConfig.supabase.url}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: { apikey: siteConfig.supabase.anonKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginInput.trim(), password: passInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.access_token) {
        setAuthError("Неверный email или пароль");
        return;
      }
      const email = data.user?.email || loginInput.trim();
      const isOwner = email.toLowerCase() === OWNER_EMAIL.toLowerCase();
      const found = { email, name: isOwner ? "Владелец" : "Админ", role: isOwner ? "owner" : "admin", accessToken: data.access_token };
      setUser(found);
      sessionStorage.setItem("carwash_admin_session", JSON.stringify(found));
    } catch {
      setAuthError("Ошибка сети");
    }
  };

  const handleLogout = () => {
    setUser(null);
    sessionStorage.removeItem("carwash_admin_session");
  };

  const updateStatus = async (id, newStatus) => {
    const updated = bookings.map((b) => (b.id === id ? { ...b, status: newStatus } : b));
    setBookings(updated);

    if (isSupabaseConfigured) {
      await fetch(`${siteConfig.supabase.url}/rest/v1/bookings?id=eq.${id}`, {
        method: "PATCH",
        headers: {
          apikey: siteConfig.supabase.anonKey,
          Authorization: `Bearer ${user?.accessToken || siteConfig.supabase.anonKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });
    } else {
      localStorage.setItem("carwash_bookings", JSON.stringify(updated));
    }
  };

  const deleteBooking = async (id) => {
    if (user?.role !== "owner") return;
    if (!confirm("Удалить запись безвозвратно?")) return;

    const updated = bookings.filter((b) => b.id !== id);
    setBookings(updated);

    if (isSupabaseConfigured) {
      await fetch(`${siteConfig.supabase.url}/rest/v1/bookings?id=eq.${id}`, {
        method: "DELETE",
        headers: {
          apikey: siteConfig.supabase.anonKey,
          Authorization: `Bearer ${user?.accessToken || siteConfig.supabase.anonKey}`,
        },
      });
    } else {
      localStorage.setItem("carwash_bookings", JSON.stringify(updated));
    }
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    const updated = bookings.map((b) => (b.id === editingBooking.id ? editingBooking : b));
    setBookings(updated);

    if (isSupabaseConfigured) {
      await fetch(`${siteConfig.supabase.url}/rest/v1/bookings?id=eq.${editingBooking.id}`, {
        method: "PATCH",
        headers: {
          apikey: siteConfig.supabase.anonKey,
          Authorization: `Bearer ${user?.accessToken || siteConfig.supabase.anonKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: editingBooking.name,
          phone: editingBooking.phone,
          date: editingBooking.date,
          time: editingBooking.time,
          status: editingBooking.status,
        }),
      });
    } else {
      localStorage.setItem("carwash_bookings", JSON.stringify(updated));
    }

    setEditingBooking(null);
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchesStatus = statusFilter === "all" || b.status === statusFilter;
      const q = search.toLowerCase();
      const matchesQuery =
        b.name.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        (b.companyName && b.companyName.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [bookings, search, statusFilter]);

  const stats = useMemo(() => {
    const activeRevenue = bookings
      .filter((b) => b.status === "confirmed" || b.status === "completed")
      .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);
    return {
      total: bookings.length,
      newCount: bookings.filter((b) => b.status === "new").length,
      activeRevenue,
    };
  }, [bookings]);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2 text-sky-400 font-bold text-lg mb-1">
            <Shield className="w-5 h-5" /> Панель управления
          </div>
          <p className="text-xs text-slate-400 mb-6">{siteConfig.brand.name}</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Логин</label>
              <input
                type="text"
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                placeholder="owner@aquajet.ru"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-sky-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Пароль</label>
              <input
                type="password"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="•••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-sky-500 focus:outline-none"
                required
              />
            </div>

            {authError && <p className="text-xs text-rose-400">{authError}</p>}

            <button
              type="submit"
              className="w-full bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold py-2.5 rounded-xl transition text-sm"
            >
              Войти
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-500 space-y-1">
            <Link href="/" className="inline-flex items-center gap-1 text-sky-400 mt-2">
              <ArrowLeft className="w-3.5 h-3.5" /> На главную сайта
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-bold text-white text-base flex items-center gap-2">
                {siteConfig.brand.name} — CRM
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${isSupabaseConfigured ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"}`}>
                  {isSupabaseConfigured ? "Облако Supabase" : "Локальный режим"}
                </span>
              </h1>
              <span className="text-xs text-slate-400">
                {user.name} • Роль:{" "}
                <span className="text-sky-400 font-semibold uppercase">
                  {user.role === "owner" ? "Владелец" : "Админ"}
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchBookings}
              disabled={loading}
              className="inline-flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg text-sky-400"
              title="Обновить список"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Обновить
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-lg text-slate-300"
            >
              <LogOut className="w-3.5 h-3.5" /> Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <span className="text-xs text-slate-400">Всего заявок</span>
            <p className="text-2xl font-bold text-white mt-1">{stats.total}</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <span className="text-xs text-amber-400">Ожидают звонка</span>
            <p className="text-2xl font-bold text-amber-400 mt-1">{stats.newCount}</p>
          </div>
          {user.role === "owner" && (
            <div className="bg-slate-900 border border-emerald-500/30 rounded-xl p-4 col-span-2 md:col-span-1">
              <span className="text-xs text-emerald-400 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" /> Подтвержденная выручка
              </span>
              <p className="text-2xl font-bold text-white mt-1">
                {stats.activeRevenue.toLocaleString()} {siteConfig.brand.currency}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Поиск по имени, телефону, ID или компании..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: "Все" },
              { id: "new", label: "Новые" },
              { id: "confirmed", label: "Согласованы" },
              { id: "completed", label: "Выполнены" },
              { id: "cancelled", label: "Отменены" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                  statusFilter === tab.id
                    ? "bg-sky-500 text-slate-950 border-sky-500 font-bold"
                    : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-sm">
            {loading ? "Загрузка заявок..." : "Заявок по выбранным параметрам пока нет."}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((b) => {
              const st = STATUS_MAP[b.status] || STATUS_MAP.new;
              const servicesList = Array.isArray(b.services) ? b.services : [];
              return (
                <div
                  key={b.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-mono text-slate-400">{b.id}</span>
                      <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${st.color}`}>
                        {st.label}
                      </span>
                      {b.carType && (
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          🚗 {b.carType}
                        </span>
                      )}
                      {b.clientType === "corporate" && (
                        <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                          B2B: {b.companyName || "Юр. лицо"}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <span className="font-bold text-white text-base">{b.name}</span>
                      <a
                        href={`tel:${b.phone}`}
                        className="inline-flex items-center gap-1.5 text-sky-400 hover:underline font-medium"
                      >
                        <PhoneCall className="w-3.5 h-3.5" /> {b.phone}
                      </a>
                      <span className="inline-flex items-center gap-1 text-slate-300">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" /> {b.date} в {b.time}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Clock className="w-3.5 h-3.5" /> ~{b.totalDuration} мин
                      </span>
                    </div>

                    <div className="text-xs text-slate-400">
                      Услуги: {servicesList.map((s) => s.title).join(", ")} •{" "}
                      <strong className="text-white">
                        {Number(b.totalPrice || 0).toLocaleString()} {siteConfig.brand.currency}
                      </strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-800">
                    {b.status === "new" && (
                      <button
                        onClick={() => updateStatus(b.id, "confirmed")}
                        className="inline-flex items-center gap-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs px-3.5 py-2 rounded-xl transition"
                      >
                        <PhoneCall className="w-3.5 h-3.5" /> Позвонил — Согласовано
                      </button>
                    )}

                    {b.status === "confirmed" && (
                      <button
                        onClick={() => updateStatus(b.id, "completed")}
                        className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs px-3.5 py-2 rounded-xl transition"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Завершить мойку
                      </button>
                    )}

                    <button
                      onClick={() => setEditingBooking(b)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                      title="Редактировать"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {b.status !== "cancelled" && (
                      <button
                        onClick={() => updateStatus(b.id, "cancelled")}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-rose-400"
                        title="Отменить заявку"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    )}

                    {user.role === "owner" && (
                      <button
                        onClick={() => deleteBooking(b.id)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600 text-slate-400 hover:text-white"
                        title="Удалить (только владелец)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {editingBooking && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleEditSave}
            className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md space-y-4"
          >
            <h3 className="font-bold text-lg text-white">
              Редактирование заявки {editingBooking.id}
            </h3>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Имя клиента</label>
              <input
                type="text"
                value={editingBooking.name}
                onChange={(e) => setEditingBooking({ ...editingBooking, name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Телефон</label>
              <input
                type="text"
                value={editingBooking.phone}
                onChange={(e) => setEditingBooking({ ...editingBooking, phone: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Дата</label>
                <input
                  type="date"
                  value={editingBooking.date}
                  onChange={(e) => setEditingBooking({ ...editingBooking, date: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Время</label>
                <select
                  value={editingBooking.time}
                  onChange={(e) => setEditingBooking({ ...editingBooking, time: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm"
                >
                  {siteConfig.timeSlots.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Статус</label>
              <select
                value={editingBooking.status}
                onChange={(e) => setEditingBooking({ ...editingBooking, status: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm"
              >
                <option value="new">Новая (нужен звонок)</option>
                <option value="confirmed">Согласована</option>
                <option value="completed">Выполнена</option>
                <option value="cancelled">Отменена</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingBooking(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-sm text-slate-300"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-sm"
              >
                Сохранить
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
