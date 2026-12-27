"use client";

import React, { useMemo } from "react";
import { Calendar, Clock, Video, Users } from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import PrivateSlotsManager from "@/Components/PrivateSlotsManager";
import {
  formatDateArabic,
  formatTime12,
  getDayName,
  getRecurringSessionTiming,
} from "@/lib/privateSessionsHelper";

export default function PrivateTeacherSchedulePage() {
  const { currentPrivateTutor, recurringSessions = [] } = useGlobalStore();

  const myRecurring = useMemo(() => {
    if (!currentPrivateTutor) return [];
    return recurringSessions
      .filter(
        (s) =>
          Number(s.tutorId) === Number(currentPrivateTutor.id) &&
          s.status !== "paused"
      )
      .map((s) => ({ session: s, timing: getRecurringSessionTiming(s) }))
      .sort((a, b) => a.timing.daysDiff - b.timing.daysDiff);
  }, [recurringSessions, currentPrivateTutor]);

  if (!currentPrivateTutor) return null;

  return (
    <div className="space-y-6 pb-12" dir="rtl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 flex items-center gap-3">
          <Calendar className="w-8 h-8 text-red-600" />
          جدول مواعيدي المتاحة أسبوعياً
        </h1>
        <p className="text-slate-500 mt-1 text-sm font-medium">
          أضف الأيام والساعات التي تكون متاحاً فيها للحصص البرايفت، وسيتمكن الطلاب من حجز المواعيد غير المحجوزة تلقائياً.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <PrivateSlotsManager tutor={currentPrivateTutor} />
      </div>

      {myRecurring.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-red-600" />
            مواعيد الطلاب الثابتة أسبوعياً ({myRecurring.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {myRecurring.map(({ session, timing }) => (
              <div
                key={session.id}
                className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black text-gray-900">
                    {session.studentName}
                  </span>
                  <span className="text-xs font-bold text-red-600 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    كل {getDayName(session.dayOfWeek)} — {formatTime12(session.startTime)}
                  </span>
                </div>
                <p className="text-xs font-bold text-gray-600">
                  {session.subject} · {formatDateArabic(timing.nextDateIso)}
                </p>
                {session.meetingLink && (
                  <a
                    href={session.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1 w-fit mt-1"
                  >
                    <Video className="w-3.5 h-3.5" />
                    فتح رابط الحصة
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
