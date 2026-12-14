"use client";
import React, { useRef } from "react";
import { BookOpen, ChevronLeft, ChevronRight } from "lucide-react";
import { useGlobalStore } from "@/lib/store";
import Link from "next/link";

export default function Courses() {
  const { categories, courses } = useGlobalStore();
  const coursesRef = useRef(null);

  const scroll = (ref, dir) => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" });
  };

  return (
    <section className="py-16 bg-gray-50 border-b border-gray-200" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* صف المسارات والمراحل */}
        <div className="mb-14">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-2">
                المسارات والمراحل الدراسية
              </h2>
              <p className="text-gray-600 text-sm sm:text-base font-medium">
                المرحلة الإعدادية · ثانوية عامة · نظام البكالوريا · مناهج دول الخليج · المواد الجامعية
              </p>
              <div className="w-16 h-1 bg-red-600 mt-3 rounded-full" />
            </div>
            <div className="hidden sm:flex gap-2">
              <button
                onClick={() => scroll(coursesRef, "right")}
                className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center text-gray-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors shadow-sm"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => scroll(coursesRef, "left")}
                className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center text-gray-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors shadow-sm"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            ref={coursesRef}
            className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {categories.map((cat, index) => (
              <Link
                href={`/category/${cat.id}`}
                key={cat.id || index}
                className="snap-center shrink-0 w-[85vw] sm:w-72 group bg-white text-gray-800 rounded-2xl flex flex-col overflow-hidden shadow-sm border border-gray-200 hover:border-red-300 hover:shadow-md transition-all"
              >
                <div className="relative h-44 overflow-hidden bg-red-50">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-red-50">
                      <BookOpen className="w-12 h-12 text-red-300" />
                    </div>
                  )}
                </div>

                <div className="px-5 py-4 flex flex-col gap-2 bg-white border-t border-gray-100">
                  <h3 className="text-base font-black text-gray-900 group-hover:text-red-600 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-gray-500 font-medium">جميع كورسات {cat.name}</p>
                </div>
              </Link>
            ))}

            {categories.length === 0 && (
              <div className="w-full text-center py-10 text-gray-400 font-bold">
                لا توجد مسارات متاحة حالياً
              </div>
            )}
          </div>
        </div>

        {/* صف المواد الدراسية */}
        <IndependentSubjectsRow courses={courses} />
      </div>
    </section>
  );
}

function IndependentSubjectsRow({ courses }) {
  const subjectsRef = useRef(null);

  const scroll = (dir) => {
    if (!subjectsRef.current) return;
    subjectsRef.current.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" });
  };

  if (!courses || courses.length === 0) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-2">
            المواد الدراسية والكورسات
          </h2>
          <p className="text-gray-600 text-sm sm:text-base font-medium">
            اشترك في المادة التي تحتاجها وتابع الشرح والتدريبات خطوة بخطوة
          </p>
          <div className="w-16 h-1 bg-gray-900 mt-3 rounded-full" />
        </div>
        <div className="hidden sm:flex gap-2">
          <button
            onClick={() => scroll("right")}
            className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center text-gray-700 hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-colors shadow-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <button
            onClick={() => scroll("left")}
            className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center text-gray-700 hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-colors shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        ref={subjectsRef}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {courses.map((course, i) => (
          <Link
            href={`/course/${course.id}`}
            key={course.id || i}
            className="snap-center shrink-0 w-[85vw] sm:w-64 group bg-white rounded-2xl flex flex-col overflow-hidden shadow-sm border border-gray-200 hover:border-red-300 hover:shadow-md transition-all"
          >
            <div className="relative h-36 overflow-hidden bg-gray-100">
              {course.image ? (
                <img
                  src={course.image}
                  alt={course.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-red-50">
                  <BookOpen className="w-11 h-11 text-red-300" />
                </div>
              )}
            </div>
            <div className="px-5 py-4 border-t border-gray-100">
              <h3 className="text-sm font-black text-gray-900 group-hover:text-red-600 transition-colors mb-1.5">
                {course.name}
              </h3>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  course.active
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {course.active ? "متاح للتفعيل" : "قريباً"}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
