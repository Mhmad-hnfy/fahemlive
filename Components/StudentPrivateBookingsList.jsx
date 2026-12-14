"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Video,
  ExternalLink,
  MessageCircle,
  Search,
  FileText,
} from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import {
  BOOKING_STATUS_META,
  PLATFORM_WHATSAPP,
  formatDateArabic,
  formatTime12,
  normalizeWhatsappNumber,
} from "@/lib/privateSessionsHelper";

export default function StudentPrivateBookingsList({ compact = false }) {
  const { currentUser, privateBookings = [], privateTutors = [] } = useGlobalStore();
  const [phoneLookup, setPhoneLookup] = useState("");

  const myBookings = useMemo(() => {
    if (currentUser) {
      return privateBookings.filter(
        (b) =>
          (b.studentId && b.studentId === currentUser.id) ||
          (currentUser.phone && b.studentPhone === currentUser.phone)
      );
    }
    const cleanPhone = phoneLookup.trim();
    if (!cleanPhone) return [];
    return privateBookings.filter((b) => (b.studentPhone || "").trim() === cleanPhone);
  }, [currentUser, privateBookings, phoneLookup]);

  return (
    <div className="space-y-5" dir="rtl">
      {!currentUser && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm">
          <p className="text-sm font-black text-gray-900 mb-3">
            أدخل رقم الهاتف المستخدم في الحجز لمتابعة حالة حجوزاتك والحصول على رابط الميتنج:
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phoneLookup}
                onChange={(e) => setPhoneLookup(e.target.value)}
                placeholder="010XXXXXXXX"
                dir="ltr"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pr-10 pl-4 text-sm font-mono focus:border-red-600 focus:bg-white outline-none"
              />
            </div>
            <Link
              href="/login"
              className="px-5 py-3 bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold rounded-xl text-center flex items-center justify-center transition-colors"
            >
              أو تسجيل الدخول لحسابك
            </Link>
          </div>
        </div>
      )}

      {myBookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-10 text-center shadow-sm">
          <Video className="w-11 h-11 text-red-300 mx-auto mb-3" />
          <h3 className="text-lg font-black text-gray-900">
            {currentUser || phoneLookup.trim()
              ? "لا توجد حجوزات حصص برايفت حتى الآن"
              : "أدخل رقم هاتفك أعلاه لعرض حجوزاتك"}
          </h3>
          <p className="text-sm text-gray-500 mt-1 mb-5">
            اختر المادة والمدرس المناسب لك واحجز حصتك اللايف عبر Zoom أو Google Meet.
          </p>
          <Link
            href="/private-lessons"
            className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl transition-colors"
          >
            اختيار المادة وحجز حصة الآن
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {myBookings.map((booking) => {
            const tutor = privateTutors.find((t) => Number(t.id) === Number(booking.tutorId));
            const meta = BOOKING_STATUS_META[booking.status] || BOOKING_STATUS_META.pending;
            const whatsappTarget = normalizeWhatsappNumber(tutor?.whatsapp || PLATFORM_WHATSAPP);
            const whatsappText = encodeURIComponent(
              `مرحباً، أستفسر عن حجزي لحصة برايفت (${booking.subject}) يوم ${formatDateArabic(
                booking.bookingDate
              )} الساعة ${formatTime12(booking.startTime)} — اسم الطالب: ${booking.studentName}`
            );

            return (
              <div
                key={booking.id}
                className={`bg-white rounded-2xl border border-gray-200 shadow-sm ${
                  compact ? "p-5" : "p-6"
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-900">
                        {booking.subject}
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700">
                        {Number(booking.price || 0).toLocaleString("ar-EG")} ج.م
                      </span>
                    </div>

                    <h4 className="text-lg font-black text-gray-900">
                      {tutor ? tutor.name : "مدرس برايفت"}
                    </h4>

                    <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-bold text-gray-600">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-red-600" />
                        {formatDateArabic(booking.bookingDate)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-gray-700" />
                        {formatTime12(booking.startTime)} — {formatTime12(booking.endTime)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Video className="w-4 h-4 text-red-600" />
                        {booking.meetingPlatform || "Zoom"}
                      </span>
                    </div>

                    {booking.adminNotes && (
                      <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-700 font-medium flex items-start gap-2">
                        <FileText className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <span>ملاحظة المدرس / الإدارة: {booking.adminNotes}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 shrink-0 md:w-56">
                    {booking.status === "confirmed" && booking.meetingLink ? (
                      <a
                        href={booking.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
                      >
                        <Video className="w-4 h-4" />
                        دخول الحصة لايف الآن
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      booking.status === "pending" && (
                        <div className="px-4 py-2.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold rounded-xl text-center">
                          بانتظار التأكيد وإرسال الرابط
                        </div>
                      )
                    )}

                    <a
                      href={`https://wa.me/${whatsappTarget}?text=${whatsappText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 bg-[#25D366]/10 hover:bg-[#25D366] text-[#128C7E] hover:text-white border border-[#25D366]/30 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      تواصل واتساب للتأكيد
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
