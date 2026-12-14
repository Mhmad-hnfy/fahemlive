"use client";

import React from "react";
import Link from "next/link";
import { CalendarClock, Presentation } from "lucide-react";
import PrivateBookingsManager from "@/Components/PrivateBookingsManager";

export default function AdminPrivateBookingsPage() {
  return (
    <div className="space-y-6 pb-12" dir="rtl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
            <CalendarClock className="w-8 h-8 text-red-600" />
            إدارة حجوزات الحصص البرايفت
          </h1>
          <p className="text-slate-500 mt-1.5 font-medium text-sm">
            مراجعة طلبات حجز الحصص اللايف (Zoom / Google Meet)، تأكيد الدفع، وإرسال روابط الميتنج للطلاب.
          </p>
        </div>

        <Link
          href="/admin/private-tutors"
          className="px-4 py-2.5 bg-white border border-slate-200 hover:border-[#DC2626] text-slate-700 font-bold text-sm rounded-xl flex items-center gap-2 shadow-sm transition-all"
        >
          <Presentation className="w-4 h-4 text-[#DC2626]" />
          مدرسي البرايفت والمواعيد
        </Link>
      </div>

      <PrivateBookingsManager />
    </div>
  );
}
