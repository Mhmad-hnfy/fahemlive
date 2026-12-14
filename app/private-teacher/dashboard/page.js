"use client";

import React from "react";
import Link from "next/link";
import { Calendar, CalendarClock } from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import PrivateBookingsManager from "@/Components/PrivateBookingsManager";

export default function PrivateTeacherDashboardPage() {
  const { currentPrivateTutor } = useGlobalStore();

  if (!currentPrivateTutor) return null;

  return (
    <div className="space-y-6 pb-12" dir="rtl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
            <CalendarClock className="w-8 h-8 text-red-600" />
            حجوزات الحصص البرايفت الخاصة بك
          </h1>
          <p className="text-gray-500 mt-1 text-sm font-medium">
            راجع الطلبات الجديدة، أضف رابط الـ Zoom أو Google Meet وأكد الحجز ليظهر للطالب فوراً.
          </p>
        </div>

        <Link
          href="/private-teacher/schedule"
          className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl flex items-center gap-2 transition-colors"
        >
          <Calendar className="w-4 h-4" />
          إدارة مواعيدي المتاحة
        </Link>
      </div>

      <PrivateBookingsManager tutorFilterId={currentPrivateTutor.id} allowDelete={false} />
    </div>
  );
}
