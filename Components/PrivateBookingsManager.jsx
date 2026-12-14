"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Clock,
  Video,
  CheckCircle2,
  XCircle,
  Search,
  Phone,
  Link as LinkIcon,
  MessageCircle,
  Trash2,
  CreditCard,
  FileText,
  ExternalLink,
} from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import {
  BOOKING_STATUS_META,
  formatDateArabic,
  formatTime12,
  normalizeWhatsappNumber,
} from "@/lib/privateSessionsHelper";

export default function PrivateBookingsManager({ tutorFilterId = null, allowDelete = true }) {
  const {
    privateBookings = [],
    privateTutors = [],
    updatePrivateBooking,
    deletePrivateBooking,
  } = useGlobalStore();

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [confirmModalBooking, setConfirmModalBooking] = useState(null);
  const [meetingLinkInput, setMeetingLinkInput] = useState("");
  const [adminNotesInput, setAdminNotesInput] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const scopedBookings = useMemo(() => {
    return tutorFilterId
      ? privateBookings.filter((b) => Number(b.tutorId) === Number(tutorFilterId))
      : privateBookings;
  }, [privateBookings, tutorFilterId]);

  const stats = useMemo(() => {
    const pending = scopedBookings.filter((b) => b.status === "pending").length;
    const confirmed = scopedBookings.filter((b) => b.status === "confirmed").length;
    const completed = scopedBookings.filter((b) => b.status === "completed").length;
    const revenue = scopedBookings
      .filter((b) => b.status === "confirmed" || b.status === "completed")
      .reduce((sum, b) => sum + Number(b.price || 0), 0);
    return { total: scopedBookings.length, pending, confirmed, completed, revenue };
  }, [scopedBookings]);

  const filteredBookings = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return scopedBookings.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!term) return true;
      const tutor = privateTutors.find((t) => Number(t.id) === Number(b.tutorId));
      return (
        (b.studentName || "").toLowerCase().includes(term) ||
        (b.studentPhone || "").toLowerCase().includes(term) ||
        (b.subject || "").toLowerCase().includes(term) ||
        (b.paymentReference || "").toLowerCase().includes(term) ||
        (tutor?.name || "").toLowerCase().includes(term)
      );
    });
  }, [scopedBookings, statusFilter, searchTerm, privateTutors]);

  const openConfirmModal = (booking) => {
    const tutor = privateTutors.find((t) => Number(t.id) === Number(booking.tutorId));
    setConfirmModalBooking(booking);
    setMeetingLinkInput(booking.meetingLink || tutor?.defaultMeetingLink || "");
    setAdminNotesInput(booking.adminNotes || "");
  };

  const handleConfirmSubmit = async (e) => {
    e.preventDefault();
    if (!confirmModalBooking) return;
    await updatePrivateBooking(confirmModalBooking.id, {
      status: "confirmed",
      meetingLink: meetingLinkInput.trim(),
      adminNotes: adminNotesInput.trim(),
    });
    showToast("تم تأكيد الحجز وإضافة رابط الميتنج بنجاح!");
    setConfirmModalBooking(null);
  };

  const handleStatusChange = async (booking, nextStatus) => {
    const labels = {
      completed: "تحديد الحجز كمكتمل",
      cancelled: "إلغاء هذا الحجز",
      pending: "إعادة الحجز إلى قيد المراجعة",
    };
    if (!window.confirm(`هل تريد ${labels[nextStatus] || "تحديث الحالة"}؟`)) return;
    await updatePrivateBooking(booking.id, { status: nextStatus });
    showToast("تم تحديث حالة الحجز.");
  };

  const buildWhatsappHref = (booking, tutor) => {
    const num = normalizeWhatsappNumber(booking.studentPhone);
    const statusLabel = BOOKING_STATUS_META[booking.status]?.shortLabel || booking.status;
    const lines = [
      `مرحباً ${booking.studentName}، بخصوص حجز الحصة البرايفت في منصة فاهم:`,
      `• المادة: ${booking.subject}`,
      tutor ? `• المدرس: ${tutor.name}` : "",
      `• التاريخ: ${formatDateArabic(booking.bookingDate)} (${formatTime12(booking.startTime)} - ${formatTime12(booking.endTime)})`,
      `• الحالة: ${statusLabel}`,
      booking.meetingLink ? `• رابط الحصة (${booking.meetingPlatform}): ${booking.meetingLink}` : "",
    ].filter(Boolean);
    return `https://wa.me/${num}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  return (
    <div className="space-y-6" dir="rtl">
      {toastMsg && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-white/10">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="font-bold text-sm">{toastMsg}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500">إجمالي الحجوزات</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200 shadow-sm">
          <p className="text-xs font-bold text-amber-700">قيد المراجعة</p>
          <p className="text-2xl font-black text-amber-800 mt-1">{stats.pending}</p>
        </div>
        <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 shadow-sm">
          <p className="text-xs font-bold text-emerald-700">حصص مؤكدة</p>
          <p className="text-2xl font-black text-emerald-800 mt-1">{stats.confirmed}</p>
        </div>
        <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-200 shadow-sm">
          <p className="text-xs font-bold text-blue-700">حصص مكتملة</p>
          <p className="text-2xl font-black text-blue-800 mt-1">{stats.completed}</p>
        </div>
        <div className="col-span-2 lg:col-span-1 bg-gray-900 p-4 rounded-2xl text-white shadow-sm">
          <p className="text-xs font-bold text-red-300">الإيرادات المؤكدة</p>
          <p className="text-2xl font-black mt-1">
            {stats.revenue.toLocaleString("ar-EG")} <span className="text-xs font-bold">ج.م</span>
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "الكل" },
            { id: "pending", label: `قيد المراجعة (${stats.pending})` },
            { id: "confirmed", label: "مؤكد" },
            { id: "completed", label: "مكتمل" },
            { id: "cancelled", label: "ملغي" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                statusFilter === tab.id
                  ? "bg-red-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث باسم الطالب، الهاتف، المادة..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pr-10 pl-3 text-sm focus:border-[#DC2626] outline-none"
          />
        </div>
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-black text-slate-700">لا توجد حجوزات مطابقة</h3>
          <p className="text-sm text-slate-400 mt-1">
            ستظهر هنا طلبات الحصص البرايفت فور قيام الطلاب بالحجز.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const tutor = privateTutors.find((t) => Number(t.id) === Number(booking.tutorId));
            const meta = BOOKING_STATUS_META[booking.status] || BOOKING_STATUS_META.pending;

            return (
              <div
                key={booking.id}
                className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 transition-all hover:shadow-md"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Student & Session Info */}
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className={`px-3 py-1 rounded-full text-xs font-black ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700">
                        {booking.subject}
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 flex items-center gap-1">
                        <Video className="w-3.5 h-3.5 text-red-600" />
                        {booking.meetingPlatform || "Zoom"}
                      </span>
                      <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                        {Number(booking.price || 0).toLocaleString("ar-EG")} ج.م
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
                      <h3 className="text-lg font-black text-gray-900">{booking.studentName}</h3>
                      <span className="flex items-center gap-1.5 text-sm font-bold text-gray-600" dir="ltr">
                        <Phone className="w-3.5 h-3.5 text-red-600" />
                        {booking.studentPhone}
                      </span>
                      {!tutorFilterId && tutor && (
                        <span className="text-sm font-bold text-gray-800">
                          المدرس: {tutor.name}
                        </span>
                      )}
                    </div>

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
                        <CreditCard className="w-4 h-4 text-slate-400" />
                        {booking.paymentMethod || "غير محدد"}
                        {booking.paymentReference && (
                          <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-xs text-slate-800">
                            مرجع: {booking.paymentReference}
                          </span>
                        )}
                      </span>
                    </div>

                    {booking.studentNotes && (
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs text-slate-600 font-medium flex items-start gap-2">
                        <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <span>ملاحظة الطالب: {booking.studentNotes}</span>
                      </div>
                    )}

                    {booking.meetingLink && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 min-w-0">
                          <LinkIcon className="w-4 h-4 shrink-0" />
                          <span className="truncate" dir="ltr">
                            {booking.meetingLink}
                          </span>
                        </div>
                        <a
                          href={booking.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-black text-emerald-700 hover:underline flex items-center gap-1 shrink-0"
                        >
                          فتح الرابط <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Right: Actions */}
                  <div className="flex flex-wrap lg:flex-col gap-2 shrink-0 lg:w-52">
                    <button
                      onClick={() => openConfirmModal(booking)}
                      className="flex-1 lg:flex-none px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                      <Video className="w-4 h-4" />
                      {booking.status === "confirmed" ? "تعديل رابط الميتنج" : "تأكيد وإضافة الرابط"}
                    </button>

                    <a
                      href={buildWhatsappHref(booking, tutor)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 lg:flex-none px-4 py-2 bg-[#25D366]/10 hover:bg-[#25D366] text-[#128C7E] hover:text-white border border-[#25D366]/30 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      مراسلة الطالب واتساب
                    </a>

                    <div className="flex gap-2 w-full">
                      {booking.status === "confirmed" && (
                        <button
                          onClick={() => handleStatusChange(booking, "completed")}
                          className="flex-1 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          تمت الحصة
                        </button>
                      )}
                      {booking.status !== "cancelled" && booking.status !== "completed" && (
                        <button
                          onClick={() => handleStatusChange(booking, "cancelled")}
                          className="flex-1 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          إلغاء
                        </button>
                      )}
                      {allowDelete && (
                        <button
                          onClick={() => {
                            if (window.confirm("هل تريد حذف هذا الحجز نهائياً؟")) {
                              deletePrivateBooking(booking.id);
                            }
                          }}
                          className="p-2 bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 rounded-xl transition-colors"
                          title="حذف نهائي"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm & Meeting Link Modal */}
      {confirmModalBooking && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] w-full max-w-lg p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                <Video className="w-6 h-6 text-red-600" />
                تأكيد الحجز وإرسال رابط الحصة
              </h3>
              <button
                onClick={() => setConfirmModalBooking(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm"
              >
                إغلاق
              </button>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 text-xs space-y-1 border border-slate-200">
              <p className="font-black text-slate-800 text-sm">
                الطالب: {confirmModalBooking.studentName} ({confirmModalBooking.studentPhone})
              </p>
              <p className="text-slate-600 font-bold">
                {confirmModalBooking.subject} — {formatDateArabic(confirmModalBooking.bookingDate)} |{" "}
                {formatTime12(confirmModalBooking.startTime)}
              </p>
            </div>

            <form onSubmit={handleConfirmSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-black text-slate-700">
                    رابط الميتنج ({confirmModalBooking.meetingPlatform || "Zoom / Meet"}) *
                  </label>
                  {(() => {
                    const tutor = privateTutors.find(
                      (t) => Number(t.id) === Number(confirmModalBooking.tutorId)
                    );
                    if (!tutor?.defaultMeetingLink) return null;
                    return (
                      <button
                        type="button"
                        onClick={() => setMeetingLinkInput(tutor.defaultMeetingLink)}
                        className="text-[11px] font-bold text-red-600 hover:underline flex items-center gap-1"
                      >
                        استخدام الرابط الافتراضي للمدرس
                      </button>
                    );
                  })()}
                </div>
                <input
                  type="url"
                  value={meetingLinkInput}
                  onChange={(e) => setMeetingLinkInput(e.target.value)}
                  placeholder="https://zoom.us/j/..."
                  dir="ltr"
                  required
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm font-mono focus:border-[#DC2626] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1.5">
                  ملاحظة للطالب (اختياري)
                </label>
                <textarea
                  rows={3}
                  value={adminNotesInput}
                  onChange={(e) => setAdminNotesInput(e.target.value)}
                  placeholder="مثال: يرجى الدخول قبل الميعاد بـ 5 دقائق وتجهيز الأسئلة..."
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:border-[#DC2626] outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmModalBooking(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-600 font-bold text-sm"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm"
                >
                  تأكيد الحجز وحفظ الرابط
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
