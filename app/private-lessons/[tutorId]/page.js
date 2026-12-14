"use client";

import React, { use, useMemo, useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  MessageCircle,
  Phone,
  Star,
  User,
  Video,
  AlertCircle,
} from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import {
  DAYS_OF_WEEK,
  PAYMENT_METHODS,
  PLATFORM_WHATSAPP,
  formatDateArabic,
  formatTime12,
  getCurriculumLabel,
  getDayName,
  getUpcomingDatesForDay,
  isSlotDateBooked,
  normalizeWhatsappNumber,
  parseCurricula,
} from "@/lib/privateSessionsHelper";

export default function PrivateTutorDetailAndBookingPage({ params }) {
  const unwrapped = use(params);
  const tutorId = parseInt(unwrapped.tutorId, 10);

  const {
    privateTutors = [],
    privateTutorSlots = [],
    privateBookings = [],
    currentUser,
    isLoaded,
    createPrivateBooking,
  } = useGlobalStore();

  const tutor = privateTutors.find((t) => Number(t.id) === tutorId);

  const tutorSubjects = useMemo(() => {
    if (!tutor) return [];
    const list = [
      tutor.subject,
      ...(Array.isArray(tutor.subjects) ? tutor.subjects : []),
    ].filter(Boolean);
    return Array.from(new Set(list.map((s) => String(s).trim())));
  }, [tutor]);

  const platformChoices = useMemo(() => {
    const raw = (tutor?.meetingPlatform || "Zoom").toLowerCase();
    const list = [];
    if (raw.includes("zoom")) list.push("Zoom");
    if (raw.includes("meet")) list.push("Google Meet");
    return list.length > 0 ? list : ["Zoom"];
  }, [tutor?.meetingPlatform]);

  const activeSlots = useMemo(() => {
    return privateTutorSlots
      .filter((s) => Number(s.tutorId) === tutorId && s.isActive !== false)
      .sort((a, b) => {
        const idxA = DAYS_OF_WEEK.findIndex((d) => d.value === Number(a.dayOfWeek));
        const idxB = DAYS_OF_WEEK.findIndex((d) => d.value === Number(b.dayOfWeek));
        if (idxA !== idxB) return idxA - idxB;
        return String(a.startTime).localeCompare(String(b.startTime));
      });
  }, [privateTutorSlots, tutorId]);

  const [selectedChoice, setSelectedChoice] = useState(null);
  const [studentName, setStudentName] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("Zoom");
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [paymentReference, setPaymentReference] = useState("");
  const [studentNotes, setStudentNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    if (currentUser) {
      setStudentName((prev) => prev || currentUser.name || "");
      setStudentPhone((prev) => prev || currentUser.phone || "");
    }
  }, [currentUser]);

  useEffect(() => {
    if (tutorSubjects.length > 0 && !selectedSubject) {
      setSelectedSubject(tutorSubjects[0]);
    }
  }, [tutorSubjects, selectedSubject]);

  useEffect(() => {
    if (platformChoices.length > 0) {
      setSelectedPlatform(platformChoices[0]);
    }
  }, [platformChoices]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8 text-center" dir="rtl">
        <div className="bg-white rounded-3xl border border-gray-200 p-10 max-w-md">
          <h1 className="text-2xl font-black text-gray-900 mb-3">المدرس غير موجود</h1>
          <Link href="/private-lessons" className="text-red-600 font-bold hover:underline">
            العودة لقائمة مدرسي البرايفت
          </Link>
        </div>
      </div>
    );
  }

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!selectedChoice) {
      setErrorMsg("يرجى اختيار يوم وميعاد متاح من جدول المدرس أولاً.");
      return;
    }
    if (!studentName.trim() || !studentPhone.trim()) {
      setErrorMsg("يرجى إدخال اسم الطالب ورقم الهاتف.");
      return;
    }

    const res = await createPrivateBooking({
      tutorId: tutor.id,
      slotId: selectedChoice.slot.id,
      studentId: currentUser?.id || null,
      studentName: studentName.trim(),
      studentPhone: studentPhone.trim(),
      subject: selectedSubject || tutor.subject,
      bookingDate: selectedChoice.dateIso,
      dayOfWeek: selectedChoice.slot.dayOfWeek,
      startTime: selectedChoice.slot.startTime,
      endTime: selectedChoice.slot.endTime,
      meetingPlatform: selectedPlatform,
      price: Number(tutor.sessionPrice || 0),
      paymentMethod,
      paymentReference: paymentReference.trim(),
      studentNotes: studentNotes.trim(),
    });

    if (!res.success) {
      setErrorMsg(res.message || "تعذر إتمام الحجز.");
      return;
    }

    setCreatedBooking(res.booking);
    setSelectedChoice(null);
  };

  const whatsappTarget = normalizeWhatsappNumber(tutor.whatsapp || PLATFORM_WHATSAPP);
  const bookingWhatsappLink = createdBooking
    ? `https://wa.me/${whatsappTarget}?text=${encodeURIComponent(
        [
          `مرحباً، قمت بحجز حصة برايفت لايف على منصة فاهم التعليمية:`,
          `• المدرس: ${tutor.name}`,
          `• المادة: ${createdBooking.subject}`,
          `• الموعد: ${formatDateArabic(createdBooking.bookingDate)} (${formatTime12(
            createdBooking.startTime
          )} - ${formatTime12(createdBooking.endTime)})`,
          `• المنصة: ${createdBooking.meetingPlatform}`,
          `• السعر: ${Number(createdBooking.price || 0)} ج.م`,
          `• وسيلة الدفع: ${createdBooking.paymentMethod}${
            createdBooking.paymentReference ? ` (مرجع: ${createdBooking.paymentReference})` : ""
          }`,
          `• اسم الطالب: ${createdBooking.studentName}`,
          `• رقم الهاتف: ${createdBooking.studentPhone}`,
        ].join("\n")
      )}`
    : "#";

  return (
    <main className="min-h-screen bg-gray-50 pt-8 pb-24" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Link
            href="/private-lessons"
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-red-600 transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            العودة لاختيار المادة والمدرسين
          </Link>
        </div>

        {/* Tutor Header Card */}
        <section className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="h-28 bg-gray-900 border-b-4 border-red-600" />
          <div className="px-6 sm:px-10 pb-10">
            <div className="flex flex-col md:flex-row gap-6 items-center md:items-end -mt-14 mb-8">
              {tutor.image ? (
                <img
                  src={tutor.image}
                  alt={tutor.name}
                  className="w-28 h-28 rounded-2xl object-cover border-4 border-white shadow-md bg-gray-100 shrink-0"
                />
              ) : (
                <div className="w-28 h-28 rounded-2xl border-4 border-white shadow-md bg-red-600 text-white flex items-center justify-center font-black text-4xl shrink-0">
                  {tutor.name?.charAt(0)}
                </div>
              )}

              <div className="flex-1 text-center md:text-right">
                <h1 className="text-2xl sm:text-3xl font-black text-gray-900">{tutor.name}</h1>
                <p className="text-red-600 font-bold text-base sm:text-lg mt-0.5">
                  {tutor.subject}
                </p>
                {tutor.title && (
                  <p className="text-sm font-semibold text-gray-500 mt-1 flex items-center justify-center md:justify-start gap-1.5">
                    <Award className="w-4 h-4 text-red-600" />
                    {tutor.title}
                  </p>
                )}
              </div>

              <div className="bg-red-50 border border-red-200 rounded-2xl px-6 py-4 text-center shrink-0">
                <span className="text-xs font-bold text-gray-600 block">سعر الحصة البرايفت</span>
                <span className="text-3xl font-black text-gray-900">
                  {Number(tutor.sessionPrice || 0).toLocaleString("ar-EG")}
                </span>{" "}
                <span className="text-sm font-black text-red-600">ج.م</span>
                <span className="block text-[11px] font-bold text-gray-500 mt-1">
                  مدة الحصة: {tutor.sessionDuration || 60} دقيقة
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h2 className="text-lg font-black text-gray-900 mb-2">عن المدرس وطريقة الشرح</h2>
                  <p className="text-gray-600 leading-relaxed font-medium whitespace-pre-line">
                    {tutor.bio ||
                      "مدرس متخصص في تدريس طلاب الثانوية العامة، البكالوريا، مناهج الخليج، والجامعات."}
                  </p>
                </div>

                {parseCurricula(tutor.curricula).length > 0 && (
                  <div>
                    <h3 className="text-sm font-black text-gray-900 mb-2">المناهج التي يدرّسها:</h3>
                    <div className="flex flex-wrap gap-2">
                      {parseCurricula(tutor.curricula).map((cid) => (
                        <span
                          key={cid}
                          className="px-3.5 py-1.5 rounded-xl bg-gray-900 text-white text-xs font-bold"
                        >
                          {getCurriculumLabel(cid)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {tutorSubjects.length > 0 && (
                  <div>
                    <h3 className="text-sm font-black text-gray-900 mb-2">المواد والتخصصات:</h3>
                    <div className="flex flex-wrap gap-2">
                      {tutorSubjects.map((sub) => (
                        <span
                          key={sub}
                          className="px-3.5 py-1.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {Array.isArray(tutor.highlights) && tutor.highlights.length > 0 && (
                  <div>
                    <h3 className="text-sm font-black text-gray-900 mb-2">مميزات الحصة:</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {tutor.highlights.map((hl, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-gray-700"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{hl}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200 space-y-4 h-fit">
                <h3 className="text-base font-black text-gray-900">معلومات الحصة</h3>
                <div className="space-y-3 text-sm font-bold text-gray-700">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 flex items-center gap-2">
                      <Video className="w-4 h-4 text-red-600" /> منصة اللايف
                    </span>
                    <span>{tutor.meetingPlatform || "Zoom"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-red-600" /> مدة الحصة
                    </span>
                    <span>{tutor.sessionDuration || 60} دقيقة</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 flex items-center gap-2">
                      <Star className="w-4 h-4 text-red-600" /> الخبرة
                    </span>
                    <span>{tutor.experienceYears || 1}+ سنوات</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Booking Section */}
        {createdBooking ? (
          <section className="bg-white rounded-3xl border-2 border-emerald-200 p-8 sm:p-10 shadow-sm text-center max-w-2xl mx-auto space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
              تم إرسال طلب حجز الحصة بنجاح!
            </h2>
            <p className="text-sm text-gray-600 font-medium leading-relaxed">
              طلبك الآن <strong className="text-amber-700">قيد المراجعة</strong>. بعد تأكيد الدفع من
              الإدارة أو المدرس سيظهر لك رابط الـ {createdBooking.meetingPlatform} مباشرة في صفحة{" "}
              <strong>حجوزاتي</strong>.
            </p>

            <div className="bg-gray-50 rounded-2xl p-4 text-right text-xs sm:text-sm font-bold text-gray-700 space-y-1.5 border border-gray-200">
              <p>المدرس: {tutor.name}</p>
              <p>المادة: {createdBooking.subject}</p>
              <p>
                الموعد: {formatDateArabic(createdBooking.bookingDate)} |{" "}
                {formatTime12(createdBooking.startTime)} — {formatTime12(createdBooking.endTime)}
              </p>
              <p>السعر: {Number(createdBooking.price || 0).toLocaleString("ar-EG")} ج.م</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={bookingWhatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3.5 px-5 bg-[#25D366] hover:bg-[#1FA855] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                إرسال تفاصيل الحجز على واتساب
              </a>
              <Link
                href="/private-lessons?tab=bookings"
                className="flex-1 py-3.5 px-5 bg-gray-900 hover:bg-gray-800 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors"
              >
                متابعة حالة الحجز والرابط
              </Link>
            </div>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Step 1: Weekly Available Slots */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm space-y-6">
              <div>
                <h2 className="text-xl font-black text-gray-900 flex items-center gap-2.5">
                  <Calendar className="w-6 h-6 text-red-600" />
                  1. اختر الموعد المتاح المناسب لك
                </h2>
                <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
                  اضغط على التاريخ المتاح تحت الميعاد الأسبوعي الذي يناسبك.
                </p>
              </div>

              {activeSlots.length === 0 ? (
                <div className="bg-gray-50 rounded-2xl p-10 text-center border border-dashed border-gray-200">
                  <Clock className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p className="font-black text-gray-600 text-sm">
                    لا توجد مواعيد متاحة مضافة لهذا المدرس حالياً
                  </p>
                  <a
                    href={`https://wa.me/${whatsappTarget}?text=${encodeURIComponent(
                      `مرحباً، أرغب في تنسيق ميعاد حصة برايفت مع ${tutor.name} (${tutor.subject})`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-[#25D366] text-white text-xs font-bold rounded-xl"
                  >
                    <MessageCircle className="w-4 h-4" />
                    تواصل واتساب لتحديد ميعاد
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeSlots.map((slot) => {
                    const upcomingDates = getUpcomingDatesForDay(slot.dayOfWeek, 2, false);
                    return (
                      <div
                        key={slot.id}
                        className="p-4 sm:p-5 rounded-2xl border border-gray-200 bg-gray-50 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="px-3 py-1 rounded-lg bg-gray-900 text-white text-xs font-bold">
                              كل {getDayName(slot.dayOfWeek)}
                            </span>
                            <span className="text-sm font-black text-gray-900 flex items-center gap-1.5">
                              <Clock className="w-4 h-4 text-red-600" />
                              {formatTime12(slot.startTime)} — {formatTime12(slot.endTime)}
                            </span>
                          </div>
                          {slot.notes && (
                            <span className="text-xs font-semibold text-gray-500">{slot.notes}</span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {upcomingDates.map((d) => {
                            const booked = isSlotDateBooked(privateBookings, tutor.id, slot, d.iso);
                            const isSelected =
                              selectedChoice?.slot?.id === slot.id &&
                              selectedChoice?.dateIso === d.iso;

                            return (
                              <button
                                key={d.iso}
                                type="button"
                                disabled={booked}
                                onClick={() =>
                                  setSelectedChoice({
                                    slot,
                                    dateIso: d.iso,
                                    fullLabel: d.fullLabel,
                                  })
                                }
                                className={`p-3 rounded-xl border text-right transition-all flex items-center justify-between ${
                                  booked
                                    ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                                    : isSelected
                                    ? "bg-red-600 border-red-600 text-white shadow-sm"
                                    : "bg-white border-gray-200 text-gray-900 hover:border-red-300"
                                }`}
                              >
                                <div>
                                  <span className="block text-xs font-black">{d.fullLabel}</span>
                                  <span
                                    className={`text-[11px] font-bold ${
                                      isSelected ? "text-red-100" : "text-gray-500"
                                    }`}
                                  >
                                    {formatTime12(slot.startTime)}
                                  </span>
                                </div>
                                <span
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-black ${
                                    booked
                                      ? "bg-rose-100 text-rose-600"
                                      : isSelected
                                      ? "bg-white text-red-600"
                                      : "bg-emerald-50 text-emerald-700"
                                  }`}
                                >
                                  {booked ? "محجوز" : isSelected ? "مختار" : "متاح"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Step 2: Booking Form */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm h-fit">
              <h2 className="text-xl font-black text-gray-900 mb-5">
                2. تأكيد بيانات الحجز والدفع
              </h2>

              {selectedChoice ? (
                <div className="mb-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900 space-y-1">
                  <p className="font-black text-sm">الموعد المختار:</p>
                  <p>
                    {selectedChoice.fullLabel} • {formatTime12(selectedChoice.slot.startTime)} —{" "}
                    {formatTime12(selectedChoice.slot.endTime)}
                  </p>
                </div>
              ) : (
                <div className="mb-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800">
                  اختر موعداً متاحاً من الجدول أولاً للمتابعة.
                </div>
              )}

              {errorMsg && (
                <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">اسم الطالب *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      required
                      placeholder="الاسم ثلاثي"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-10 pl-3 text-sm font-bold focus:border-red-600 focus:bg-white outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    رقم الهاتف (يفضل واتساب) *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={studentPhone}
                      onChange={(e) => setStudentPhone(e.target.value)}
                      required
                      dir="ltr"
                      placeholder="010XXXXXXXX"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-10 pl-3 text-sm font-mono focus:border-red-600 focus:bg-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">المادة *</label>
                    <select
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-sm font-bold focus:border-red-600 outline-none"
                    >
                      {tutorSubjects.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      منصة الميتنج
                    </label>
                    <select
                      value={selectedPlatform}
                      onChange={(e) => setSelectedPlatform(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-sm font-bold focus:border-red-600 outline-none"
                    >
                      {platformChoices.map((plat) => (
                        <option key={plat} value={plat}>
                          {plat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-red-600" />
                    وسيلة الدفع
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-sm font-bold focus:border-red-600 outline-none"
                  >
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm} value={pm}>
                        {pm}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    رقم التحويل / المرجع (إن وُجد)
                  </label>
                  <input
                    type="text"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="مثال: رقم المحفظة المحول منها"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-sm focus:border-red-600 focus:bg-white outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    ملاحظات أو موضوع الحصة (اختياري)
                  </label>
                  <textarea
                    rows={2}
                    value={studentNotes}
                    onChange={(e) => setStudentNotes(e.target.value)}
                    placeholder="اكتب اسم الدرس أو الجزء المطلوب شرحه..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-sm focus:border-red-600 focus:bg-white outline-none"
                  />
                </div>

                <div className="bg-red-50 border border-red-100 rounded-2xl p-3.5 flex items-center justify-between text-sm font-black text-gray-900">
                  <span>إجمالي تكلفة الحصة:</span>
                  <span className="text-lg text-red-600">
                    {Number(tutor.sessionPrice || 0).toLocaleString("ar-EG")} ج.م
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={!selectedChoice}
                  className="w-full py-3.5 bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white font-bold text-sm rounded-xl shadow-sm transition-colors"
                >
                  تأكيد طلب حجز الحصة الآن
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
