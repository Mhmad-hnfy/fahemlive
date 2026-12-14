"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useGlobalStore } from "@/lib/store";
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  LogOut, 
  User as UserIcon,
  ChevronLeft,
  Calendar
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function ParentDashboard() {
  const router = useRouter();
  const { 
    currentParent, 
    users, 
    lessons, 
    viewCounts, 
    logoutParent, 
    isLoaded 
  } = useGlobalStore();

  const [myStudents, setMyStudents] = useState([]);

  useEffect(() => {
    if (isLoaded && !currentParent) {
      router.push("/parent/login");
    }
  }, [isLoaded, currentParent, router]);

  useEffect(() => {
    if (currentParent && users.length > 0) {
      const related = users.filter(u => u.parentPhone === currentParent.parentPhone);
      setMyStudents(related);
    }
  }, [currentParent, users]);

  const calculateProgress = (studentId, classId) => {
    const studentViews = (viewCounts || []).filter(v => v.userId === studentId && v.count > 0);
    const classLessons = lessons.filter(l => l.classId === classId);
    
    if (classLessons.length === 0) return 0;
    
    // Unique lessons watched
    const watchedCount = studentViews.length;
    return Math.round((watchedCount / classLessons.length) * 100);
  };

  if (!isLoaded || !currentParent) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 lg:p-12" dir="rtl">
      {/* Header */}
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div className="flex items-center gap-4">
          <div className="w-20 h-12 rounded-xl overflow-hidden bg-white p-1 border border-gray-200 shadow-sm">
            <Image
              src="/fahem-logo.png"
              alt="منصة فاهم"
              width={80}
              height={48}
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="text-3xl lg:text-4xl font-black text-gray-900">مرحباً بك، ولي الأمر</h1>
            <p className="text-gray-500 font-bold flex items-center gap-2 text-xs mt-1">
               <Calendar className="w-3.5 h-3.5 text-red-600" />
               لوحة متابعة <span className="text-red-600">منصة فاهم</span> — {new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>
        <button 
          onClick={() => {
            logoutParent();
            router.push("/parent/login");
          }}
          className="flex items-center gap-2 px-6 py-3 bg-white text-gray-800 hover:text-red-600 rounded-2xl font-bold shadow-sm border border-gray-200 transition-all"
        >
          <LogOut className="w-5 h-5 text-red-600" />
          تسجيل الخروج
        </button>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Statistics Cards */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex items-center gap-4">
             <div className="w-14 h-14 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center">
                <Users className="w-7 h-7" />
             </div>
             <div>
                <p className="text-gray-400 text-xs font-bold">عدد الأبناء المسجلين</p>
                <p className="text-2xl font-black text-gray-900">{myStudents.length}</p>
             </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex items-center gap-4">
             <div className="w-14 h-14 bg-gray-100 text-gray-900 rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-7 h-7" />
             </div>
             <div>
                <p className="text-gray-400 text-xs font-bold">متوسط الإنجاز الأكاديمي</p>
                <p className="text-2xl font-black text-gray-900">
                   {myStudents.length > 0 
                     ? Math.round(myStudents.reduce((acc, s) => acc + calculateProgress(s.id, s.classId), 0) / myStudents.length)
                     : 0}%
                </p>
             </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex items-center gap-4">
             <div className="w-14 h-14 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center">
                <BookOpen className="w-7 h-7" />
             </div>
             <div>
                <p className="text-gray-400 text-xs font-bold">إجمالي المحاضرات المشاهدة</p>
                <p className="text-2xl font-black text-gray-900">
                   {viewCounts.filter(v => myStudents.some(s => s.id === v.userId) && v.count > 0).length} محاضرة
                </p>
             </div>
          </div>
        </div>

        {/* Students List */}
        <div className="lg:col-span-3 space-y-6">
          <h2 className="text-2xl font-black text-gray-900 flex items-center gap-3">
             <UserIcon className="w-6 h-6 text-red-600" />
             قائمة الأبناء المسجلين في منصة فاهم
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {myStudents.map(student => {
              const progress = calculateProgress(student.id, student.classId);
              return (
                <Link 
                  href={`/parent/student/${student.id}`}
                  key={student.id}
                  className="group bg-white rounded-3xl p-8 shadow-sm border border-gray-200 hover:shadow-md hover:border-red-300 transition-all"
                >
                  <div className="flex items-center gap-5">
                    <img 
                      src={student.image || "https://i.pravatar.cc/150?u="+student.id} 
                      alt={student.name} 
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-red-200"
                    />
                    <div>
                      <h3 className="text-xl font-black text-gray-900 mb-1">{student.name}</h3>
                      <p className="text-gray-500 font-bold text-xs">طالب - {student.schoolName || "منصة فاهم التعليمية"}</p>
                    </div>
                    <div className="mr-auto w-11 h-11 bg-gray-50 rounded-xl flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-colors border border-gray-200">
                       <ChevronLeft className="w-5 h-5 text-red-600 group-hover:text-white" />
                    </div>
                  </div>

                  <div className="mt-8 space-y-3">
                    <div className="flex justify-between items-center mb-1">
                       <span className="text-xs font-black text-gray-600">نسبة التقدم في المنهج</span>
                       <span className="text-sm font-black text-red-600">{progress}%</span>
                    </div>
                    <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-red-600 rounded-full transition-all duration-700"
                         style={{ width: `${progress}%` }}
                       ></div>
                    </div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-400">
                       <span>بداية المنهج</span>
                       <span>اكتمال المنهج</span>
                    </div>
                  </div>
                </Link>
              );
            })}
            {myStudents.length === 0 && (
               <div className="col-span-full bg-white p-16 rounded-3xl text-center border-2 border-dashed border-gray-200">
                  <p className="text-gray-500 font-bold text-lg">لم يتم العثور على أبناء مسجلين بهذا الرقم.</p>
                  <p className="text-gray-400 text-xs mt-2">يرجى التأكد من أن الطالب قام بإضافة رقم هاتفك في حسابه.</p>
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
