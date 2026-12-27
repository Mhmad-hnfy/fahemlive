"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Plus,
  Clock,
  MessageCircle,
  Copy,
  CheckCircle2,
  AlertCircle,
  Pause,
  Play,
  Trash2,
  Edit2,
  X,
  Search,
  Video,
  Bell,
  Ban,
  RotateCcw,
  Users,
  UserCheck,
  CalendarClock,
} from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import {
  DAYS_OF_WEEK,
  STUDENT_CURRICULA,
  TIMEZONE_OPTIONS,
  buildRecurringReminderMessage,
  formatDateArabic,
  formatMinutesCountdown,
  formatTime12,
  getCurriculumLabel,
  getDayName,
  getGradeLabel,
  getGradesForCurriculum,
  getRecurringSessionTiming,
  normalizeWhatsappNumber,
  parseJsonArray,
  parseJsonObject,
} from "@/lib/privateSessionsHelper";

const EMPTY_FORM = {
  tutorId: "",
  tutorName: "",
  tutorPhone: "",
  studentName: "",
  studentPhone: "",
  parentPhone: "",
  subject: "",
  curriculum: "egypt_thanawya",
  grade: "",
  dayOfWeek: 0,
  startTime: "17:00",
  sessionDuration: 60,
  meetingPlatform: "Zoom",
  meetingLink: "",
  timezone: "Africa/Cairo",
  price: 0,
  status: "active",
  notes: "",
};

export default function RecurringSessionsPage() {
  const {
    recurringSessions = [],
    privateTutors = [],
    addRecurringSession,
    updateRecurringSession,
    deleteRecurringSession,
  } = useGlobalStore();

  const [activeView, setActiveView] = useState("today"); // today | week
  const [dayFilter, setDayFilter] = useState("all");
  const [tutorFilter, setTutorFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [toastMsg, setToastMsg] = useState("");
  const [tick, setTick] = useState(0);
  const [notifPermission, setNotifPermission] = useState("default");

  // Re-compute countdowns every 30s so "due within 1 hour" stays accurate live
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotifPermission(Notification.permission);
    }
    const timer = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const enrichedSessions = useMemo(() => {
    return recurringSessions.map((s) => {
      const tutor = privateTutors.find((t) => Number(t.id) === Number(s.tutorId));
      const timing = getRecurringSessionTiming(s);
      return { session: s, tutor, timing };
    });
  }, [recurringSessions, privateTutors, tick]);

  // Trigger optional browser notification once per session-date when within 60 mins
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    enrichedSessions.forEach(({ session, tutor, timing }) => {
      if (
        timing.isDueSoon &&
        timing.minutesUntilStart >= 0 &&
        timing.minutesUntilStart <= 65 &&
        !timing.remindedStudent
      ) {
        const key = `fahem_notified_${session.id}_${timing.nextDateIso}`;
        if (!sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, "1");
          try {
            new Notification("تذكير حصة قادمة خلال ساعة — منصة فاهم", {
              body: `${session.studentName} مع أ/ ${tutor?.name || session.tutorName || ""} — ${session.subject} الساعة ${formatTime12(session.startTime)}`,
              icon: "/fahem-logo.png",
            });
          } catch {
            // ignore notification errors on unsupported contexts
          }
        }
      }
    });
  }, [enrichedSessions]);

  const requestNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      showToast("المتصفح الحالي لا يدعم الإشعارات.");
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === "granted") {
      showToast("تم تفعيل إشعارات المتصفح للحصص القادمة قبلها بساعة.");
    }
  };

  const stats = useMemo(() => {
    const active = enrichedSessions.filter((x) => x.session.status !== "paused");
    const today = active.filter((x) => x.timing.isUpcomingToday);
    const dueSoon = active.filter((x) => x.timing.isDueSoon);
    const remindedToday = today.filter(
      (x) => x.timing.remindedStudent && x.timing.remindedTutor
    );
    return {
      activeCount: active.length,
      todayCount: today.length,
      dueSoonCount: dueSoon.length,
      remindedCount: remindedToday.length,
    };
  }, [enrichedSessions]);

  const dueSoonList = useMemo(() => {
    return enrichedSessions
      .filter((x) => x.timing.isDueSoon)
      .sort((a, b) => a.timing.minutesUntilStart - b.timing.minutesUntilStart);
  }, [enrichedSessions]);

  const filteredList = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    let list = enrichedSessions;

    if (activeView === "today") {
      list = list.filter((x) => x.timing.isToday && x.session.status !== "paused");
    } else if (dayFilter !== "all") {
      list = list.filter((x) => Number(x.session.dayOfWeek) === Number(dayFilter));
    }

    if (tutorFilter !== "all") {
      list = list.filter((x) => String(x.session.tutorId) === String(tutorFilter));
    }

    if (term) {
      list = list.filter(({ session, tutor }) => {
        return (
          (session.studentName || "").toLowerCase().includes(term) ||
          (session.studentPhone || "").includes(term) ||
          (session.subject || "").toLowerCase().includes(term) ||
          (session.tutorName || "").toLowerCase().includes(term) ||
          (tutor?.name || "").toLowerCase().includes(term)
        );
      });
    }

    return [...list].sort((a, b) => {
      if (activeView === "today") {
        return a.timing.minutesUntilStart - b.timing.minutesUntilStart;
      }
      if (a.timing.isDueSoon !== b.timing.isDueSoon) {
        return a.timing.isDueSoon ? -1 : 1;
      }
      return a.timing.daysDiff - b.timing.daysDiff || String(a.session.startTime).localeCompare(String(b.session.startTime));
    });
  }, [enrichedSessions, activeView, dayFilter, tutorFilter, searchTerm]);

  const openAddModal = () => {
    setEditingSession(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEditModal = (session) => {
    setEditingSession(session);
    setForm({
      tutorId: session.tutorId ? String(session.tutorId) : "",
      tutorName: session.tutorName || "",
      tutorPhone: session.tutorPhone || "",
      studentName: session.studentName || "",
      studentPhone: session.studentPhone || "",
      parentPhone: session.parentPhone || "",
      subject: session.subject || "",
      curriculum: session.curriculum || "egypt_thanawya",
      grade: session.grade || "",
      dayOfWeek: Number(session.dayOfWeek ?? 0),
      startTime: session.startTime || "17:00",
      sessionDuration: Number(session.sessionDuration || 60),
      meetingPlatform: session.meetingPlatform || "Zoom",
      meetingLink: session.meetingLink || "",
      timezone: session.timezone || "Africa/Cairo",
      price: Number(session.price || 0),
      status: session.status || "active",
      notes: session.notes || "",
    });
    setShowModal(true);
  };

  const handleTutorPick = (tutorIdVal) => {
    const found = privateTutors.find((t) => String(t.id) === String(tutorIdVal));
    if (!found) {
      setForm((prev) => ({ ...prev, tutorId: "" }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      tutorId: String(found.id),
      tutorName: found.name || prev.tutorName,
      tutorPhone: found.whatsapp || found.phone || prev.tutorPhone,
      subject: prev.subject || found.subject || "",
      meetingPlatform: found.meetingPlatform || prev.meetingPlatform,
      meetingLink: found.defaultMeetingLink || prev.meetingLink,
      sessionDuration: Number(found.sessionDuration || prev.sessionDuration || 60),
      price: Number(found.sessionPrice || prev.price || 0),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.studentName.trim() || !form.studentPhone.trim() || !form.subject.trim()) {
      alert("يرجى إدخال اسم الطالب ورقم الواتساب والمادة.");
      return;
    }
    if (!form.tutorId && !form.tutorName.trim()) {
      alert("يرجى اختيار مدرس من القائمة أو كتابة اسم المدرس يدوياً.");
      return;
    }

    const payload = {
      tutorId: form.tutorId ? Number(form.tutorId) : null,
      tutorName: form.tutorName.trim(),
      tutorPhone: form.tutorPhone.trim(),
      studentName: form.studentName.trim(),
      studentPhone: form.studentPhone.trim(),
      parentPhone: form.parentPhone.trim(),
      subject: form.subject.trim(),
      curriculum: form.curriculum || null,
      grade: form.grade || null,
      dayOfWeek: Number(form.dayOfWeek),
      startTime: form.startTime,
      sessionDuration: Number(form.sessionDuration || 60),
      meetingPlatform: form.meetingPlatform || "Zoom",
      meetingLink: form.meetingLink.trim(),
      timezone: form.timezone || "Africa/Cairo",
      price: Number(form.price || 0),
      status: form.status || "active",
      notes: form.notes.trim(),
    };

    if (editingSession) {
      const updated = await updateRecurringSession(editingSession.id, payload);
      if (updated) {
        showToast("تم تحديث الموعد الأسبوعي بنجاح.");
        setShowModal(false);
      }
    } else {
      const created = await addRecurringSession({
        ...payload,
        skippedDates: [],
        remindedLog: {},
      });
      if (created) {
        showToast("تم تسجيل الموعد الأسبوعي بنجاح!");
        setShowModal(false);
      }
    }
  };

  const handleSendWhatsApp = async (session, tutor, recipient, dateIso) => {
    const rawPhone =
      recipient === "tutor"
        ? tutor?.whatsapp || tutor?.phone || session.tutorPhone
        : recipient === "parent"
        ? session.parentPhone
        : session.studentPhone;

    if (!rawPhone) {
      alert(
        recipient === "tutor"
          ? "لا يوجد رقم واتساب مسجل لهذا المدرس."
          : recipient === "parent"
          ? "لا يوجد رقم ولي أمر مسجل."
          : "لا يوجد رقم واتساب مسجل لهذا الطالب."
      );
      return;
    }

    const phone = normalizeWhatsappNumber(rawPhone);
    const message = buildRecurringReminderMessage(session, tutor, recipient, dateIso);
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");

    // Log reminder sent for this date
    if (dateIso) {
      const prevLog = parseJsonObject(session.remindedLog);
      const nextDateLog = { ...(prevLog[dateIso] || {}), [recipient]: true };
      await updateRecurringSession(session.id, {
        remindedLog: { ...prevLog, [dateIso]: nextDateLog },
      });
    }
    showToast(
      recipient === "tutor"
        ? "تم فتح واتساب المدرس وتسجيل التذكير ✓"
        : recipient === "parent"
        ? "تم فتح واتساب ولي الأمر وتسجيل التذكير ✓"
        : "تم فتح واتساب الطالب وتسجيل التذكير ✓"
    );
  };

  const handleCopyReminder = (session, tutor, dateIso) => {
    const text = buildRecurringReminderMessage(session, tutor, "student", dateIso);
    navigator.clipboard.writeText(text).then(() => {
      showToast("تم نسخ نص تذكير الحصة بنجاح!");
    });
  };

  const handleToggleSkipNext = async (session, dateIso, isCurrentlySkipped) => {
    const current = parseJsonArray(session.skippedDates);
    const next = isCurrentlySkipped
      ? current.filter((d) => d !== dateIso)
      : Array.from(new Set([...current, dateIso]));
    const updated = await updateRecurringSession(session.id, { skippedDates: next });
    if (updated) {
      showToast(
        isCurrentlySkipped
          ? `تم إعادة تفعيل حصة يوم ${formatDateArabic(dateIso)}.`
          : `تم إلغاء حصة يوم ${formatDateArabic(dateIso)} فقط دون حذف الموعد الأسبوعي.`
      );
    }
  };

  const handleTogglePause = async (session) => {
    const nextStatus = session.status === "paused" ? "active" : "paused";
    const updated = await updateRecurringSession(session.id, { status: nextStatus });
    if (updated) {
      showToast(nextStatus === "paused" ? "تم إيقاف الموعد مؤقتاً." : "تم تفعيل الموعد الأسبوعي.");
    }
  };

  const handleDelete = async (session) => {
    if (!confirm(`هل أنت متأكد من حذف الموعد الأسبوعي للطالب "${session.studentName}"؟`)) {
      return;
    }
    const ok = await deleteRecurringSession(session.id);
    if (ok) showToast("تم حذف الموعد الأسبوعي.");
  };

  const gradesForForm = getGradesForCurriculum(form.curriculum);

  return (
    <div className="space-y-6 pb-14" dir="rtl">
      {toastMsg && (
        <div className="fixed bottom-6 left-6 z-50 bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-xl border border-gray-700 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 flex items-center gap-3">
            <CalendarDays className="w-8 h-8 text-red-600" />
            المواعيد الأسبوعية الثابتة والتذكيرات
          </h1>
          <p className="text-slate-500 mt-1.5 font-medium text-sm">
            سجّل مواعيد الطلاب الأسبوعية مع المدرسين (مثلاً: كل أحد 5:00 م) وتابع الحصص القادمة وأرسل تذكير واتساب جاهز بضغطة واحدة للطالب والمدرس.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {notifPermission !== "granted" && (
            <button
              type="button"
              onClick={requestNotifications}
              className="px-4 py-2.5 bg-white border border-slate-200 hover:border-red-400 text-slate-700 font-bold text-xs sm:text-sm rounded-xl flex items-center gap-2 transition-colors"
            >
              <Bell className="w-4 h-4 text-red-600" />
              تفعيل تنبيه المتصفح
            </button>
          )}

          <button
            type="button"
            onClick={openAddModal}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-sm rounded-xl flex items-center gap-2 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            تسجيل موعد أسبوعي جديد
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-bold text-slate-500">المواعيد النشطة أسبوعياً</p>
          <p className="text-3xl font-black text-gray-900 mt-1">{stats.activeCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-bold text-slate-500">حصص اليوم</p>
          <p className="text-3xl font-black text-red-600 mt-1">{stats.todayCount}</p>
        </div>
        <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4 shadow-sm">
          <p className="text-xs font-bold text-amber-800">تبدأ قريباً (خلال ساعة)</p>
          <p className="text-3xl font-black text-amber-700 mt-1">{stats.dueSoonCount}</p>
        </div>
        <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 shadow-sm">
          <p className="text-xs font-bold text-emerald-800">تم تذكير الطرفين اليوم</p>
          <p className="text-3xl font-black text-emerald-700 mt-1">
            {stats.remindedCount}/{stats.todayCount}
          </p>
        </div>
      </div>

      {/* Urgent Alert Banner for sessions starting within ~1 hour */}
      {dueSoonList.length > 0 && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-amber-900 font-black text-base">
            <AlertCircle className="w-5 h-5 text-amber-600" />
            تنبيه: هناك {dueSoonList.length} حصة تبدأ قريباً — أرسل التذكير الآن
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dueSoonList.map(({ session, tutor, timing }) => (
              <div
                key={session.id}
                className="bg-white border border-amber-200 rounded-2xl p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-black text-gray-900">
                      {session.studentName} ← أ/ {tutor?.name || session.tutorName}
                    </p>
                    <p className="text-xs font-bold text-gray-500 mt-0.5">
                      {session.subject} · الساعة {formatTime12(session.startTime)} ({timing.tzShort})
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-black whitespace-nowrap">
                    {formatMinutesCountdown(timing.minutesUntilStart)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleSendWhatsApp(session, tutor, "student", timing.nextDateIso)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors ${
                      timing.remindedStudent
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                        : "bg-emerald-600 hover:bg-emerald-700 text-white"
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    {timing.remindedStudent ? "تم تذكير الطالب ✓" : "واتس الطالب"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendWhatsApp(session, tutor, "tutor", timing.nextDateIso)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors ${
                      timing.remindedTutor
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                        : "bg-gray-900 hover:bg-gray-800 text-white"
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    {timing.remindedTutor ? "تم تذكير المدرس ✓" : "واتس المدرس"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Switcher & Filters */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex bg-gray-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveView("today")}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-black transition-colors flex items-center gap-1.5 ${
                activeView === "today" ? "bg-red-600 text-white" : "text-gray-700 hover:text-red-600"
              }`}
            >
              <CalendarClock className="w-4 h-4" />
              حصص اليوم ({stats.todayCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveView("week")}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-black transition-colors flex items-center gap-1.5 ${
                activeView === "week" ? "bg-red-600 text-white" : "text-gray-700 hover:text-red-600"
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              الجدول الأسبوعي الكامل ({recurringSessions.length})
            </button>
          </div>

          <Link
            href="/admin/private-bookings"
            className="text-xs font-bold text-slate-600 hover:text-red-600"
          >
            الانتقال لحجوزات البرايفت &larr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث باسم الطالب، الهاتف، المدرس، أو المادة..."
              className="w-full bg-gray-50 border border-slate-200 rounded-xl py-2.5 pr-10 pl-3 text-sm font-medium focus:border-red-600 focus:bg-white outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={tutorFilter}
              onChange={(e) => setTutorFilter(e.target.value)}
              className="w-full bg-gray-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold focus:border-red-600 outline-none"
            >
              <option value="all">كل المدرسين</option>
              {privateTutors.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.subject})
                </option>
              ))}
            </select>
          </div>

          {activeView === "week" && (
            <div className="md:col-span-3">
              <select
                value={dayFilter}
                onChange={(e) => setDayFilter(e.target.value)}
                className="w-full bg-gray-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold focus:border-red-600 outline-none"
              >
                <option value="all">كل أيام الأسبوع</option>
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d.value} value={d.value}>
                    يوم {d.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Sessions List */}
      {filteredList.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <Users className="w-11 h-11 text-slate-300 mx-auto" />
          <h3 className="text-lg font-black text-gray-900">
            {activeView === "today"
              ? "لا توجد حصص مجدولة لليوم"
              : "لا توجد مواعيد أسبوعية مسجلة بعد"}
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {activeView === "today"
              ? "يمكنك التبديل إلى تبويب الجدول الأسبوعي الكامل أو إضافة موعد جديد."
              : "اضغط على زر «تسجيل موعد أسبوعي جديد» لإضافة طالب حاجز ميعاد ثابت كل أسبوع."}
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-xl"
          >
            + تسجيل موعد أسبوعي
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredList.map(({ session, tutor, timing }) => {
            const isPaused = session.status === "paused";
            const tutorDisplayName = tutor?.name || session.tutorName || "مدرس";
            const link = session.meetingLink || tutor?.defaultMeetingLink || "";

            return (
              <div
                key={session.id}
                className={`bg-white rounded-2xl border shadow-sm overflow-hidden flex flex-col justify-between transition-all ${
                  timing.isDueSoon
                    ? "border-amber-400 ring-2 ring-amber-100"
                    : timing.isSkippedNext || isPaused
                    ? "border-slate-200 opacity-75"
                    : "border-slate-200 hover:border-red-300"
                }`}
              >
                {/* Top Strip */}
                <div className="px-5 py-3 bg-gray-900 text-white flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-black">
                    <Clock className="w-4 h-4 text-red-400" />
                    <span>
                      كل {getDayName(session.dayOfWeek)} — {formatTime12(session.startTime)}
                    </span>
                    <span className="text-gray-400 font-bold">({timing.tzShort})</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isPaused ? (
                      <span className="px-2 py-0.5 rounded-md bg-gray-700 text-gray-200 text-[11px] font-bold">
                        موقوف مؤقتاً
                      </span>
                    ) : timing.isSkippedNext ? (
                      <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[11px] font-bold">
                        ملغية هذا الأسبوع
                      </span>
                    ) : (
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-black ${
                          timing.isDueSoon
                            ? "bg-amber-400 text-gray-900"
                            : timing.isToday
                            ? "bg-red-600 text-white"
                            : "bg-white/15 text-white"
                        }`}
                      >
                        {formatMinutesCountdown(timing.minutesUntilStart)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-base font-black text-gray-900">
                        الطالب: {session.studentName}
                      </p>
                      <p className="text-xs font-bold text-slate-500 font-mono" dir="ltr">
                        {session.studentPhone}
                      </p>
                    </div>
                    <div className="text-left">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-black">
                        {session.subject}
                      </span>
                      {Number(session.price) > 0 && (
                        <p className="text-xs font-black text-gray-900 mt-1">
                          {Number(session.price).toLocaleString("ar-EG")} ج.م
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs font-bold text-gray-700">
                    <span className="px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200">
                      مع أ/ {tutorDisplayName}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200 flex items-center gap-1">
                      <Video className="w-3.5 h-3.5 text-red-600" />
                      {session.meetingPlatform || "Zoom"} · {session.sessionDuration || 60} د
                    </span>
                    {session.curriculum && (
                      <span className="px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200">
                        {getCurriculumLabel(session.curriculum, true)}
                      </span>
                    )}
                    {session.grade && (
                      <span className="px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200">
                        {getGradeLabel(session.grade)}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-500 font-medium">
                    الموعد القادم:{" "}
                    <strong className="text-gray-900">
                      {formatDateArabic(timing.nextDateIso)}
                    </strong>
                    {link && (
                      <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mr-3 text-red-600 font-bold hover:underline"
                      >
                        فتح رابط الميتنج
                      </a>
                    )}
                  </div>

                  {session.notes && (
                    <p className="text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-xl p-2.5">
                      {session.notes}
                    </p>
                  )}

                  {/* One-click WhatsApp Reminders */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => handleSendWhatsApp(session, tutor, "student", timing.nextDateIso)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors ${
                        timing.remindedStudent
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white"
                      }`}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      {timing.remindedStudent ? "الطالب ✓" : "واتس الطالب"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSendWhatsApp(session, tutor, "tutor", timing.nextDateIso)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors ${
                        timing.remindedTutor
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-gray-900 hover:bg-gray-800 text-white"
                      }`}
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      {timing.remindedTutor ? "المدرس ✓" : "واتس المدرس"}
                    </button>

                    {session.parentPhone ? (
                      <button
                        type="button"
                        onClick={() => handleSendWhatsApp(session, tutor, "parent", timing.nextDateIso)}
                        className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-colors col-span-2 sm:col-span-1 ${
                          timing.remindedParent
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-blue-600 hover:bg-blue-700 text-white"
                        }`}
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        {timing.remindedParent ? "ولي الأمر ✓" : "ولي الأمر"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleCopyReminder(session, tutor, timing.nextDateIso)}
                        className="py-2.5 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold flex items-center justify-center gap-1.5 col-span-2 sm:col-span-1"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        نسخ التذكير
                      </button>
                    )}
                  </div>

                  {/* Secondary Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs font-bold">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleSkipNext(session, timing.nextDateIso, timing.isSkippedNext)
                        }
                        className={`px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-colors ${
                          timing.isSkippedNext
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-amber-50 text-amber-800 hover:bg-amber-100"
                        }`}
                      >
                        {timing.isSkippedNext ? (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" />
                            إرجاع حصة الأسبوع
                          </>
                        ) : (
                          <>
                            <Ban className="w-3.5 h-3.5" />
                            إلغاء هذا الأسبوع
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePause(session)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1"
                      >
                        {isPaused ? (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            تفعيل
                          </>
                        ) : (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            إيقاف مؤقت
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(session)}
                        className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                        title="تعديل"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(session)}
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1200] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl my-8 overflow-hidden border border-slate-200">
            <div className="p-6 bg-gray-900 text-white flex items-center justify-between">
              <h2 className="text-xl font-black flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-red-400" />
                {editingSession ? "تعديل الموعد الأسبوعي" : "تسجيل موعد أسبوعي جديد"}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
              {/* Tutor Picker */}
              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-3">
                <label className="block text-xs font-black text-gray-800">
                  اختر المدرس من المنصة (يجلب رقمه ورابط الزووم تلقائياً)
                </label>
                <select
                  value={form.tutorId}
                  onChange={(e) => handleTutorPick(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm font-bold outline-none focus:border-red-600"
                >
                  <option value="">— أو اكتب بيانات المدرس يدوياً بالأسفل —</option>
                  {privateTutors.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} — {t.subject}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      اسم المدرس *
                    </label>
                    <input
                      type="text"
                      value={form.tutorName}
                      onChange={(e) => setForm((p) => ({ ...p, tutorName: e.target.value }))}
                      placeholder="مثال: مستر محمد"
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      واتساب المدرس
                    </label>
                    <input
                      type="tel"
                      value={form.tutorPhone}
                      onChange={(e) => setForm((p) => ({ ...p, tutorPhone: e.target.value }))}
                      placeholder="010XXXXXXXX"
                      dir="ltr"
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm font-mono outline-none focus:border-red-600"
                    />
                  </div>
                </div>
              </div>

              {/* Student Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    اسم الطالب *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.studentName}
                    onChange={(e) => setForm((p) => ({ ...p, studentName: e.target.value }))}
                    placeholder="مثال: أحمد علي"
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    واتساب الطالب *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.studentPhone}
                    onChange={(e) => setForm((p) => ({ ...p, studentPhone: e.target.value }))}
                    placeholder="010XXXXXXXX"
                    dir="ltr"
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-mono outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    واتساب ولي الأمر (اختياري)
                  </label>
                  <input
                    type="tel"
                    value={form.parentPhone}
                    onChange={(e) => setForm((p) => ({ ...p, parentPhone: e.target.value }))}
                    placeholder="010XXXXXXXX"
                    dir="ltr"
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-mono outline-none focus:border-red-600"
                  />
                </div>
              </div>

              {/* Subject / Curriculum / Grade */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    المادة *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                    placeholder="مثال: الرياضيات"
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    المرحلة / المنهج
                  </label>
                  <select
                    value={form.curriculum}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, curriculum: e.target.value, grade: "" }))
                    }
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-bold outline-none focus:border-red-600"
                  >
                    {STUDENT_CURRICULA.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.shortLabel}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    الصف الدراسي
                  </label>
                  <select
                    value={form.grade}
                    onChange={(e) => setForm((p) => ({ ...p, grade: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-bold outline-none focus:border-red-600"
                  >
                    <option value="">غير محدد</option>
                    {gradesForForm.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Day / Time / Timezone / Duration */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    يوم الحصة أسبوعياً *
                  </label>
                  <select
                    value={form.dayOfWeek}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, dayOfWeek: Number(e.target.value) }))
                    }
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-bold outline-none focus:border-red-600"
                  >
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d.value} value={d.value}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    الساعة *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.startTime}
                    onChange={(e) => setForm((p) => ({ ...p, startTime: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-mono font-bold outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    المدة (دقيقة)
                  </label>
                  <select
                    value={form.sessionDuration}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, sessionDuration: Number(e.target.value) }))
                    }
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-bold outline-none focus:border-red-600"
                  >
                    <option value={45}>45</option>
                    <option value={60}>60</option>
                    <option value={90}>90</option>
                    <option value={120}>120</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    السعر (ج.م)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: Number(e.target.value) }))}
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-bold outline-none focus:border-red-600"
                  />
                </div>
              </div>

              {/* Timezone & Platform & Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    التوقيت
                  </label>
                  <select
                    value={form.timezone}
                    onChange={(e) => setForm((p) => ({ ...p, timezone: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-bold outline-none focus:border-red-600"
                  >
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <option key={tz.id} value={tz.id}>
                        {tz.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    منصة الحصة
                  </label>
                  <select
                    value={form.meetingPlatform}
                    onChange={(e) => setForm((p) => ({ ...p, meetingPlatform: e.target.value }))}
                    className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-bold outline-none focus:border-red-600"
                  >
                    <option value="Zoom">Zoom</option>
                    <option value="Google Meet">Google Meet</option>
                    <option value="Zoom / Google Meet">Zoom / Google Meet</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  رابط الميتنج (يظهر تلقائياً في رسالة التذكير)
                </label>
                <input
                  type="url"
                  value={form.meetingLink}
                  onChange={(e) => setForm((p) => ({ ...p, meetingLink: e.target.value }))}
                  placeholder="https://zoom.us/j/..."
                  dir="ltr"
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-sm font-mono outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ملاحظات (اختياري)
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="مثال: الطالب يراجع الجبر أولاً..."
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:border-red-600 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-black"
                >
                  {editingSession ? "حفظ التعديلات" : "تسجيل الموعد الأسبوعي"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
