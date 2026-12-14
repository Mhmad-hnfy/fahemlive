import React from "react";

const teamMembers = [
  {
    id: 1,
    name: "م. أحمد مصطفى",
    image: "https://i.pravatar.cc/300?img=11",
  },
  {
    id: 2,
    name: "م. سارة إبراهيم",
    image: "https://i.pravatar.cc/300?img=5",
  },
  {
    id: 3,
    name: "د. خالد منصور",
    image: "https://i.pravatar.cc/300?img=8",
  },
  {
    id: 4,
    name: "أ. ندى حسين",
    image: "https://i.pravatar.cc/300?img=9",
  },
];

export default function Corsus() {
  return (
    <section className="py-16 bg-gray-50" dir="rtl">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-3">
            الصفوف والمسارات الدراسية
          </h2>
          <p className="text-gray-500 text-base max-w-2xl mx-auto font-medium">
            المرحلة الإعدادية · ثانوية عامة · نظام البكالوريا · طلاب دول الخليج · طلاب الجامعات
          </p>
          <div className="w-16 h-1 bg-red-600 mx-auto mt-4 rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {teamMembers.map((member, index) => (
            <div
              key={member.id || index}
              className="group bg-white text-gray-800 rounded-2xl flex flex-col overflow-hidden shadow-sm border border-gray-200 hover:border-red-300 hover:shadow-md transition-all"
            >
              <div className="relative h-64 overflow-hidden bg-gray-100">
                <img
                  src={member.image}
                  alt={member.name}
                  className="h-full w-full group-hover:scale-105 transition-transform duration-500 object-cover object-top"
                />
              </div>

              <div className="px-6 py-6 text-center flex-1 bg-white border-t border-gray-100">
                <h3 className="text-lg font-black text-gray-900 group-hover:text-red-600 transition-colors">
                  {member.name}
                </h3>

                <div className="mt-4 pt-4 border-t border-gray-100">
                  <button className="text-xs font-bold text-red-600 hover:text-red-700 transition-colors">
                    عرض الكورسات &larr;
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
