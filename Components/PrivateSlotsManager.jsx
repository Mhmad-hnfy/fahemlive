"use client";

import React, { useState } from "react";
import { Calendar, Clock, Plus, Trash2, CheckCircle2, PauseCircle } from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import { DAYS_OF_WEEK, formatTime12, getDayName } from "@/lib/privateSessionsHelper";

export default function PrivateSlotsManager({ tutor }) {
  const { privateTutorSlots = [], addPrivateTutorSlot, updatePrivateTutorSlot, deletePrivateTutorSlot } =
    useGlobalStore();

  const [dayOfWeek, setDayOfWeek] = useState(6);
  const [startTime, setStartTime] = useState("16:00");
  const [endTime, setEndTime] = useState("17:00");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");

  const tutorSlots = privateTutorSlots
    .filter((s) => Number(s.tutorId) === Number(tutor?.id))
    .sort((a, b) => {
      const idxA = DAYS_OF_WEEK.findIndex((d) => d.value === Number(a.dayOfWeek));
      const idxB = DAYS_OF_WEEK.findIndex((d) => d.value === Number(b.dayOfWeek));
      if (idxA !== idxB) return idxA - idxB;
      return String(a.startTime).localeCompare(String(b.startTime));
    });

  const handleAddSlot = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!startTime || !endTime) {
      setFormError("يرجى تحديد وقت البداية والنهاية.");
      return;
    }
    if (startTime >= endTime) {
      setFormError("وقت النهاية يجب أن يكون بعد وقت البداية.");
      return;
    }

    await addPrivateTutorSlot({
      tutorId: tutor.id,
      dayOfWeek: Number(dayOfWeek),
      startTime,
      endTime,
      isActive: true,
      notes: notes.trim(),
    });
    setNotes("");
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Add Slot Form */}
      <form
        onSubmit={handleAddSlot}
        className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-black text-gray-900">
          <Plus className="w-4 h-4 text-red-600" />
          إضافة ميعاد أسبوعي متاح جديد
        </div>

        {formError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">اليوم</label>
            <select
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(Number(e.target.value))}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-800 focus:border-[#DC2626] outline-none"
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">من الساعة</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-mono focus:border-[#DC2626] outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">إلى الساعة</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-mono focus:border-[#DC2626] outline-none"
              required
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="ملاحظة اختيارية (مثال: حصة حل مسائل / مراجعة شاملة)"
            className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:border-[#DC2626] outline-none"
          />
          <button
            type="submit"
            className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            إضافة الميعاد
          </button>
        </div>
      </form>

      {/* Existing Slots List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-black text-gray-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-red-600" />
            المواعيد المجدولة ({tutorSlots.length})
          </h4>
        </div>

        {tutorSlots.length === 0 ? (
          <div className="text-center py-10 bg-white border border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold text-sm">
            لا توجد مواعيد مضافة بعد. أضف أول ميعاد متاح من النموذج بالأعلى.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {tutorSlots.map((slot) => {
              const active = slot.isActive !== false;
              return (
                <div
                  key={slot.id}
                  className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    active
                      ? "bg-white border-slate-200 shadow-sm"
                      : "bg-slate-50 border-slate-200/70 opacity-70"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 font-black text-xs">
                        كل {getDayName(slot.dayOfWeek)}
                      </span>
                      <span className="flex items-center gap-1 text-sm font-black text-gray-900">
                        <Clock className="w-3.5 h-3.5 text-red-600" />
                        {formatTime12(slot.startTime)} — {formatTime12(slot.endTime)}
                      </span>
                    </div>
                    {slot.notes && (
                      <p className="text-xs text-slate-500 font-medium mt-1.5 truncate">
                        {slot.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updatePrivateTutorSlot(slot.id, { isActive: !active })}
                      title={active ? "إيقاف الميعاد مؤقتاً" : "تفعيل الميعاد"}
                      className={`p-2 rounded-xl border text-xs font-bold transition-colors ${
                        active
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                          : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200"
                      }`}
                    >
                      {active ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <PauseCircle className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("هل تريد حذف هذا الميعاد؟")) {
                          deletePrivateTutorSlot(slot.id);
                        }
                      }}
                      title="حذف الميعاد"
                      className="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
