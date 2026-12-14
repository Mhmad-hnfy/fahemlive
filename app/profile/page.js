"use client";

import React from "react";
import { useGlobalStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import {
  User,
  Settings,
  BookOpen,
  History,
  LogOut,
  GraduationCap,
  Mail,
  Phone,
  Layout,
  School,
  ArrowRight,
  TrendingUp,
  Bell,
  Trash2,
  Clock,
  Video,
} from "lucide-react";
import Link from "next/link";
import StudentPrivateBookingsList from "@/Components/StudentPrivateBookingsList";
import { getCurriculumLabel } from "@/lib/privateSessionsHelper";

export default function ProfilePage() {
  const {
    currentUser,
    logoutUser,
    classes,
    categories,
    unlockedChapters,
    chapters: allChapters,
    courses,
    lessonViews,
    lessons,
    notifications,
    dismissedNotifications,
    dismissNotification,
  } = useGlobalStore();
  const router = useRouter();

  const analytics = React.useMemo(() => {
    if (!currentUser) return null;

    // User specific data
    const myUnlocked = (unlockedChapters || []).filter(
      (u) => u.userId === currentUser.id,
    );
    const myUnlockedChapterIds = myUnlocked.map((u) => u.chapterId);

    const chapterObjects = (allChapters || []).filter((c) =>
      myUnlockedChapterIds.includes(c.id),
    );
    const courseIds = new Set(chapterObjects.map((c) => c.courseId));

    // Calculate total lessons in unlocked chapters
    const unlockedLessons = (lessons || []).filter((l) =>
      myUnlockedChapterIds.includes(l.chapterId),
    );
    const totalLessonsCount = unlockedLessons.length;

    // Calculate watched lessons
    const watchedLessonIds = new Set(
      (lessonViews || [])
        .filter((v) => v.userId === currentUser.id)
        .map((v) => v.lessonId),
    );

    // Lessons that are both watched AND in unlocked chapters
    const watchedInUnlockedCount = unlockedLessons.filter((l) =>
      watchedLessonIds.has(l.id),
    ).length;

    const progress =
      totalLessonsCount > 0
        ? Math.round((watchedInUnlockedCount / totalLessonsCount) * 100)
        : 0;

    // View activity for last 7 days
    const last7Days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayStr = d.toLocaleDateString("ar-EG", { weekday: "short" });
      const dateStr = d.toDateString();
      const viewsCount = (lessonViews || []).filter(
        (v) =>
          v.userId === currentUser.id &&
          new Date(v.timestamp).toDateString() === dateStr,
      ).length;
      last7Days.push({ label: dayStr, value: viewsCount });
    }

    return {
      unlockedCount: myUnlocked.length,
      coursesCount: courseIds.size,
      progress,
      activity: last7Days,
    };
  }, [currentUser, unlockedChapters, allChapters, lessons, lessonViews]);

  React.useEffect(() => {
    if (!currentUser && typeof window !== "undefined") {
      router.push("/login");
    }
  }, [currentUser, router]);

  if (!currentUser) {
    return null;
  }

  const userClass = classes.find((c) => c.id === parseInt(currentUser.classId));
  const userCategory = categories.find(
    (c) => c.id === parseInt(currentUser.categoryId),
  );
  const userUnlockedChapters = unlockedChapters.filter(
    (u) => u.userId === currentUser.id,
  );

  const handleLogout = () => {
    logoutUser();
    router.push("/");
  };

  return (
    <main className="min-h-screen bg-gray-50 pt-10 pb-20" dir="rtl">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Info */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-7 rounded-3xl shadow-sm border border-gray-200 text-center">
              <div className="relative w-28 h-28 mx-auto mb-5">
                <div className="w-full h-full bg-red-600 rounded-3xl flex items-center justify-center text-white text-4xl font-black shadow-sm">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="absolute -bottom-2 -right-2 w-9 h-9 bg-white rounded-xl shadow-sm flex items-center justify-center text-red-600 border border-gray-200">
                  <Settings className="w-4 h-4" />
                </div>
              </div>
              <h2 className="text-xl font-black text-gray-900 mb-1">
                {currentUser.name}
              </h2>
              <p className="text-gray-500 font-bold text-sm mb-5">
                طالب في <span className="text-red-600">منصة فاهم</span>
              </p>

              <div className="space-y-3 pt-5 border-t border-gray-100">
                <button
                  onClick={handleLogout}
                  className="w-full py-3 flex items-center justify-center gap-2 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white rounded-xl font-bold transition-colors text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  تسجيل الخروج
                </button>
              </div>
            </div>

            <div className="bg-gray-900 p-7 rounded-3xl text-white space-y-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <School className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400">
                    المسار / المنهج
                  </p>
                  <p className="text-sm font-black">
                    {currentUser.schoolName
                      ? getCurriculumLabel(currentUser.schoolName)
                      : userCategory?.name || "لم يحدد"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400">
                    الصف الدراسي
                  </p>
                  <p className="text-sm font-black">
                    {userClass?.name || "لم يحدد"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <Mail className="w-5 h-5 text-red-400" />
                </div>
                <div className="truncate">
                  <p className="text-[10px] font-bold text-gray-400">
                    البريد الإلكتروني
                  </p>
                  <p className="text-sm font-black truncate">
                    {currentUser.email}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <Phone className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400">
                    رقم الهاتف
                  </p>
                  <p className="text-sm font-black">{currentUser.phone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Areas */}
          <div className="lg:col-span-3 space-y-8">
            {/* Stats Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-black text-gray-900">
                    {analytics?.unlockedCount || 0}
                  </p>
                  <p className="text-xs font-bold text-gray-500">أبواب مفعلة</p>
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                  <Layout className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-black text-gray-900">
                    {analytics?.coursesCount || 0}
                  </p>
                  <p className="text-xs font-bold text-gray-500">
                    كورسات ملتحق بها
                  </p>
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex items-center gap-4 col-span-2 sm:col-span-1">
                <div className="w-12 h-12 bg-gray-100 text-gray-900 rounded-xl flex items-center justify-center">
                  <History className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl font-black text-gray-900">
                    {analytics?.progress || 0}%
                  </p>
                  <p className="text-xs font-bold text-gray-500">
                    نسبة الإنجاز
                  </p>
                </div>
              </div>
            </div>

            {/* Progress Analytics Chart */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-7">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                <div>
                  <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                    <TrendingUp className="w-6 h-6 text-red-600" />
                    تحليلات المستوى والنشاط
                  </h3>
                  <p className="text-gray-500 text-xs font-bold mt-1">
                    رصد مستواك التعليمي خلال الأسبوع الماضي
                  </p>
                </div>
                <div className="bg-red-50 border border-red-200 px-4 py-2 rounded-xl text-red-700 font-black text-xs">
                  نسبة إنجازك {analytics?.progress || 0}%
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* Left: Progress Ring */}
                <div className="flex flex-col items-center justify-center p-6 bg-gray-50 rounded-2xl border border-gray-200">
                  <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="58"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-gray-200"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="58"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        style={{
                          strokeDasharray: 364.4,
                          strokeDashoffset:
                            364.4 - (364.4 * (analytics?.progress || 0)) / 100,
                        }}
                        className="text-red-600 transition-all duration-1000"
                      />
                    </svg>
                    <span className="absolute text-2xl font-black text-gray-900">
                      {analytics?.progress || 0}%
                    </span>
                  </div>
                  <p className="text-sm font-bold text-gray-600 text-center">
                    إجمالي التقدم في المنهج
                  </p>
                </div>

                {/* Right: Activity Bars */}
                <div className="space-y-4 flex flex-col justify-end h-full">
                  <div className="flex items-end justify-between h-32 gap-2">
                    {analytics?.activity?.map((day, idx) => (
                      <div
                        key={idx}
                        className="flex-1 flex flex-col items-center gap-2 h-full"
                      >
                        <div className="w-full bg-gray-100 rounded-lg relative overflow-hidden flex-1 group">
                          <div
                            className="absolute bottom-0 left-0 right-0 bg-red-600 rounded-t-lg transition-all duration-500 group-hover:bg-gray-900"
                            style={{
                              height: `${Math.min(100, (day.value / 10) * 100)}%`,
                            }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-gray-400">
                          {day.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs font-bold text-gray-500 text-center">
                    عدد حصص المشاهدة اليومية
                  </p>
                </div>
              </div>
            </div>

            {/* Private Live Sessions Bookings */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-7 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                  <Video className="w-6 h-6 text-red-600" />
                  حجوزات الحصص البرايفت (لايف / Zoom)
                </h3>
                <Link
                  href="/private-lessons"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  حجز حصة جديدة
                </Link>
              </div>
              <div className="p-6">
                <StudentPrivateBookingsList compact />
              </div>
            </div>

            {/* Unlocked Chapters List */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-7 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                  <History className="w-6 h-6 text-red-600" />
                  سجل تفعيل الأبواب
                </h3>
              </div>
              <div className="p-4">
                {userUnlockedChapters.length > 0 ? (
                  <div className="space-y-3">
                    {userUnlockedChapters.map((u, i) => {
                      const chapter = allChapters.find(
                        (ch) => parseInt(ch.id) === parseInt(u.chapterId),
                      );
                      const course = chapter
                        ? courses.find(
                            (crs) =>
                              parseInt(crs.id) === parseInt(chapter.courseId),
                          )
                        : null;
                      return (
                        <div
                          key={i}
                          className="flex flex-col sm:flex-row items-center justify-between p-5 bg-gray-50 rounded-2xl group hover:bg-gray-100 transition-colors gap-4 border border-gray-200"
                        >
                          <div className="flex items-center gap-4 w-full">
                            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-gray-200">
                              <BookOpen className="w-6 h-6 text-gray-500 group-hover:text-red-600 transition-colors" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-black text-gray-900 text-base">
                                {chapter?.name || "باب غير معروف"}
                              </h4>
                              <p className="text-xs font-bold text-gray-500">
                                {course?.name || "كورس غير معروف"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-6">
                            <div className="text-right whitespace-nowrap">
                              <p className="text-[10px] font-bold text-gray-400">
                                تاريخ التفعيل
                              </p>
                              <p className="text-xs font-black text-gray-700">
                                {new Date(u.unlockedAt).toLocaleDateString(
                                  "ar-EG",
                                )}
                              </p>
                            </div>
                            <Link
                              href={`/chapter/${u.chapterId}`}
                              className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors"
                            >
                              تصفح الدروس
                              <ArrowRight className="w-4 h-4 rotate-180" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <History className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 font-bold text-sm">
                      لم تقم بتفعيل أي أبواب بعد
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Notifications Section */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-7 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xl font-black text-gray-900 flex items-center gap-2">
                  <Bell size={22} className="text-red-600" />
                  التنبيهات والإشعارات
                </h3>
              </div>
              <div className="p-6">
                {notifications.filter((notif) => {
                  const isDismissed = dismissedNotifications.some(
                    (d) =>
                      d.notificationId === notif.id &&
                      d.userId === currentUser.id,
                  );
                  if (isDismissed) return false;
                  if (notif.targetType === "all") return true;
                  if (
                    notif.targetType === "category" &&
                    notif.categoryId === currentUser.categoryId
                  )
                    return true;
                  if (
                    notif.targetType === "class" &&
                    notif.classId === currentUser.classId
                  )
                    return true;
                  return false;
                }).length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {notifications
                      .filter((notif) => {
                        const isDismissed = dismissedNotifications.some(
                          (d) =>
                            d.notificationId === notif.id &&
                            d.userId === currentUser.id,
                        );
                        if (isDismissed) return false;
                        if (notif.targetType === "all") return true;
                        if (
                          notif.targetType === "category" &&
                          notif.categoryId === currentUser.categoryId
                        )
                          return true;
                        if (
                          notif.targetType === "class" &&
                          notif.classId === currentUser.classId
                        )
                          return true;
                        return false;
                      })
                      .map((notif) => (
                        <div
                          key={notif.id}
                          className="p-5 bg-gray-50 rounded-2xl border border-gray-200 relative group transition-all hover:bg-white hover:shadow-sm"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-black text-gray-900 leading-tight">
                              {notif.title}
                            </h4>
                            <button
                              onClick={() =>
                                dismissNotification(currentUser.id, notif.id)
                              }
                              className="p-1.5 text-gray-300 hover:text-red-600 rounded-lg transition-colors"
                              title="حذف الإشعار"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                          <p className="text-gray-600 text-sm leading-relaxed mb-3">
                            {notif.message}
                          </p>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                            <Clock size={12} className="text-red-600" />
                            {new Date(notif.createdAt).toLocaleDateString(
                              "ar-EG",
                              {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              },
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <Bell className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                    <p className="text-gray-400 font-bold text-sm">
                      لا يوجد إشعارات نشطة حالياً
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
