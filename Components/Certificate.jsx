"use client";

import React, { useRef } from "react";
import { Trophy, Download, Star, Award, CheckCircle2 } from "lucide-react";

export default function Certificate({ studentName, chapterName, courseName, issuedAt, certificateId }) {
  const certRef = useRef(null);

  const handleDownload = () => {
    if (!certRef.current) return;
    // Simple print-to-PDF approach
    const printContent = certRef.current.outerHTML;
    const win = window.open("", "_blank");
    win.document.write(`
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>شهادة إتمام - منصة فاهم التعليمية</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: 'Cairo', sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #f9fafb; }
          .cert { width: 900px; min-height: 620px; padding: 60px; background: white; border: 3px solid #DC2626; border-radius: 24px; text-align: center; position: relative; }
          .cert-title { font-size: 48px; font-weight: 900; color: #111827; margin-bottom: 10px; }
          .cert-subtitle { font-size: 18px; color: #DC2626; font-weight: 700; margin-bottom: 40px; }
          .student-name { font-size: 36px; font-weight: 900; color: #111827; border-bottom: 3px solid #DC2626; display: inline-block; padding-bottom: 8px; margin: 20px 0; }
          .cert-text { font-size: 18px; color: #555; font-weight: 700; margin: 10px 0; }
          .chapter-name { font-size: 28px; font-weight: 900; color: #DC2626; margin: 10px 0; }
          .cert-date { font-size: 14px; color: #888; margin-top: 40px; font-weight: 700; }
          .cert-id { font-size: 11px; color: #ccc; margin-top: 5px; }
          @media print { body { background: white; } }
        </style>
      </head>
      <body>
        <div class="cert">
          <div class="cert-title">منصة فاهم التعليمية</div>
          <div class="cert-subtitle">🏆 شهادة إتمام وتفوق</div>
          <div class="cert-text">نشهد بأن الطالب / الطالبة</div>
          <div class="student-name">${studentName}</div>
          <div class="cert-text">قد أتم/أتمت بنجاح</div>
          <div class="chapter-name">${chapterName}</div>
          ${courseName ? `<div class="cert-text">في كورس: ${courseName}</div>` : ""}
          <div class="cert-date">تاريخ الإصدار: ${new Date(issuedAt || Date.now()).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" })}</div>
          ${certificateId ? `<div class="cert-id">رقم الشهادة: ${certificateId}</div>` : ""}
        </div>
      </body>
      </html>
    `);
    win.document.close();
    setTimeout(() => { win.print(); }, 500);
  };

  const formattedDate = new Date(issuedAt || Date.now()).toLocaleDateString("ar-EG", {
    year: "numeric", month: "long", day: "numeric"
  });

  return (
    <div className="space-y-6" dir="rtl">
      {/* شهادة */}
      <div
        ref={certRef}
        className="relative bg-white border-4 border-red-600 rounded-[28px] p-10 text-center overflow-hidden"
        style={{ fontFamily: "'Cairo', sans-serif" }}
      >
        <div className="absolute top-4 right-4 w-10 h-10 border-t-4 border-r-4 border-red-600 rounded-tr-xl" />
        <div className="absolute top-4 left-4 w-10 h-10 border-t-4 border-l-4 border-red-600 rounded-tl-xl" />
        <div className="absolute bottom-4 right-4 w-10 h-10 border-b-4 border-r-4 border-red-600 rounded-br-xl" />
        <div className="absolute bottom-4 left-4 w-10 h-10 border-b-4 border-l-4 border-red-600 rounded-bl-xl" />

        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-md">
            <Trophy className="w-8 h-8 text-white" />
          </div>
        </div>

        <h2 className="text-3xl font-black text-gray-900 mb-1">منصة فاهم التعليمية</h2>
        <div className="flex items-center justify-center gap-2 mb-6">
          <Star className="w-4 h-4 text-red-600 fill-current" />
          <p className="text-red-600 font-black text-base">شهادة إتمام وتفوق</p>
          <Star className="w-4 h-4 text-red-600 fill-current" />
        </div>

        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-red-200" />
          <Award className="w-5 h-5 text-red-600" />
          <div className="flex-1 h-px bg-red-200" />
        </div>

        <p className="text-gray-600 font-bold text-base mb-3">نشهد بأن الطالب / الطالبة</p>

        <div className="inline-block">
          <h3 className="text-3xl font-black text-gray-900 mb-1">{studentName}</h3>
          <div className="h-1 bg-red-600 rounded-full" />
        </div>

        <p className="text-gray-600 font-bold text-base mt-4 mb-2">قد أتم/أتمت بنجاح</p>

        <h4 className="text-2xl font-black text-red-600 mb-1">{chapterName}</h4>
        {courseName && <p className="text-gray-500 font-bold text-sm">في كورس: {courseName}</p>}

        <div className="flex justify-center gap-1 my-5">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-5 h-5 text-red-600 fill-current" />
          ))}
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-red-200" />
          <CheckCircle2 className="w-5 h-5 text-green-600" />
          <div className="flex-1 h-px bg-red-200" />
        </div>

        <p className="text-slate-400 text-xs font-bold">تاريخ الإصدار: {formattedDate}</p>
        {certificateId && (
          <p className="text-slate-300 text-[10px] mt-1 font-mono">رقم الشهادة: {certificateId}</p>
        )}
      </div>

      {/* زر التحميل */}
      <button
        onClick={handleDownload}
        className="w-full flex items-center justify-center gap-3 py-4 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl transition-colors text-lg"
      >
        <Download className="w-5 h-5" />
        تحميل الشهادة / طباعة
      </button>
    </div>
  );
}
