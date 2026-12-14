"use client";

import React from "react";
import { Calendar } from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import PrivateSlotsManager from "@/Components/PrivateSlotsManager";

export default function PrivateTeacherSchedulePage() {
  const { currentPrivateTutor } = useGlobalStore();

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
    </div>
  );
}
