"use client";
import React from "react";
import { BookOpen, Video, ClipboardCheck } from "lucide-react";

const FEATURES = [
  {
    icon: BookOpen,
    title: "شرح منظم ومبسط",
    desc: "دروس مسجلة ومرتبة حسب المنهج مع مذكرات PDF واضحة تساعدك تراجع في أي وقت.",
  },
  {
    icon: Video,
    title: "حصص برايفت لايف مباشرة",
    desc: "اختار المادة والمدرس اللي يناسبك واحجز ميعادك أونلاين على Zoom أو Google Meet.",
  },
  {
    icon: ClipboardCheck,
    title: "اختبارات ومتابعة مستمرة",
    desc: "بنوك أسئلة وتقارير دورية للطالب وولي الأمر لقياس المستوى أولاً بأول.",
  },
];

export default function LearningJourney() {
  return (
    <section className="py-16 bg-white border-t border-gray-200" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-3">
            ليه تذاكر على منصة فاهم؟
          </h2>
          <p className="text-gray-600 text-sm sm:text-base max-w-2xl mx-auto font-medium">
            كل اللي يحتاجه الطالب في المرحلة الإعدادية والثانوية العامة والبكالوريا ودول الخليج والجامعات في مكان واحد.
          </p>
          <div className="w-16 h-1 bg-red-600 mx-auto mt-4 rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-7 rounded-2xl bg-gray-50 border border-gray-200 hover:border-red-300 transition-colors"
              >
                <div className="w-12 h-12 bg-red-600 text-white rounded-xl flex items-center justify-center mb-5 shadow-sm">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-black text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed font-medium">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
