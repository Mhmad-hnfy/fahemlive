"use client";

import Link from "next/link";
import { Home, BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6" dir="rtl">
      <div className="bg-white border border-gray-200 rounded-3xl p-10 max-w-lg w-full text-center shadow-sm space-y-5">
        <div className="text-7xl font-black text-red-600 leading-none">404</div>
        <h1 className="text-2xl font-black text-gray-900">الصفحة غير موجودة</h1>
        <p className="text-sm text-gray-500 font-medium leading-relaxed">
          الرابط الذي تحاول الوصول إليه غير موجود أو تم نقله. يمكنك العودة إلى الصفحة الرئيسية
          لمنصة فاهم أو تصفح الكورسات والحصص البرايفت.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
          <Link
            href="/"
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-4 h-4" />
            العودة للرئيسية
          </Link>
          <Link
            href="/private-lessons"
            className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <BookOpen className="w-4 h-4 text-red-600" />
            الحصص البرايفت
          </Link>
        </div>
      </div>
    </div>
  );
}
