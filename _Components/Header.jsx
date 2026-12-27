"use client";

import React, { useState, useEffect } from "react";
import { X, Menu, User, LogOut, LayoutDashboard, Bell, Clock, Trash2, GraduationCap } from "lucide-react";
import Link from "next/link";
import { useGlobalStore } from "@/lib/store";
import { useRouter, usePathname } from "next/navigation";
import Image from "next/image";

function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const {
    currentUser,
    currentTeacher,
    currentPrivateTutor,
    logoutUser,
    notifications,
    dismissedNotifications,
    dismissNotification,
  } = useGlobalStore();
  const router = useRouter();
  const pathname = usePathname();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const studentNotifications = notifications.filter((notif) => {
    if (!currentUser || currentUser.role === "admin") return false;
    const isDismissed = dismissedNotifications.some(
      (d) => d.notificationId === notif.id && d.userId === currentUser.id
    );
    if (isDismissed) return false;
    if (notif.targetType === "all") return true;
    if (notif.targetType === "category" && notif.categoryId === currentUser.categoryId) return true;
    if (notif.targetType === "class" && notif.classId === currentUser.classId) return true;
    return false;
  });

  const handleLogout = () => {
    logoutUser();
    setIsMobileMenuOpen(false);
    router.push("/");
  };

  const navLinks = [
    { name: "الرئيسية", href: "/" },
    { name: "المسارات التعليمية", href: "/courses" },
    { name: "حصص برايفت", href: "/private-lessons" },
    { name: "المدرسون", href: "/Team" },
    { name: "تواصل معنا", href: "/contact" },
  ];

  const isLinkActive = (href) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("#")) return false;
    return pathname?.startsWith(href);
  };

  return (
    <header
      className={`sticky top-0 z-[1000] w-full bg-white border-b border-gray-200 transition-shadow duration-200 ${
        scrolled ? "shadow-md" : ""
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[84px] flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="relative w-36 sm:w-40 h-[66px] overflow-hidden">
            <Image
              src="/fahem-logo.png"
              alt="منصة فاهم"
              fill
              className="object-contain"
              priority
            />
          </div>
          <div className="hidden md:flex flex-col leading-tight border-r border-gray-200 pr-3">
            <span className="text-lg font-black text-gray-900">منصة فاهم</span>
            <span className="text-[11px] font-bold text-red-600">طريقك للتفوق والنجاح</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => {
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm font-bold py-2 border-b-2 transition-colors ${
                  active
                    ? "text-red-600 border-red-600"
                    : "text-gray-600 border-transparent hover:text-red-600"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {currentUser && currentUser.role !== "admin" && (
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2.5 rounded-xl text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors relative"
                title="الإشعارات"
              >
                <Bell size={21} />
                {studentNotifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-600 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                    {studentNotifications.length}
                  </span>
                )}
              </button>

              {isNotificationsOpen && (
                <div
                  className="absolute left-0 mt-3 w-80 bg-white rounded-2xl border border-gray-200 shadow-xl z-[1100] overflow-hidden"
                  dir="rtl"
                >
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="font-black text-sm text-gray-900 flex items-center gap-2">
                      <Bell size={16} className="text-red-600" />
                      التنبيهات الجديدة
                    </h3>
                    <button
                      onClick={() => setIsNotificationsOpen(false)}
                      className="text-gray-400 hover:text-gray-700"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {studentNotifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <Bell size={34} className="mx-auto mb-2 text-gray-300" />
                        <p className="text-sm font-bold text-gray-500">لا توجد تنبيهات حالياً</p>
                      </div>
                    ) : (
                      studentNotifications.map((notif) => (
                        <div
                          key={notif.id}
                          className="p-4 border-b border-gray-100 group hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex justify-between items-start gap-3">
                            <div className="flex-1">
                              <h4 className="font-black text-sm text-gray-900 mb-1">
                                {notif.title}
                              </h4>
                              <p className="text-xs text-gray-600 leading-relaxed mb-2 line-clamp-2">
                                {notif.message}
                              </p>
                              <span className="text-[10px] font-bold text-red-600 flex items-center gap-1">
                                <Clock size={10} />
                                {new Date(notif.createdAt).toLocaleDateString("ar-EG", {
                                  day: "numeric",
                                  month: "short",
                                })}
                              </span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                dismissNotification(currentUser.id, notif.id);
                              }}
                              className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-600"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  {studentNotifications.length > 0 && (
                    <Link
                      href="/profile"
                      onClick={() => setIsNotificationsOpen(false)}
                      className="block w-full py-3 text-center text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                    >
                      عرض كل الإشعارات في حسابي
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}

          {currentPrivateTutor && (
            <div className="hidden sm:flex items-center">
              <Link
                href="/private-teacher/dashboard"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-xs font-bold transition-colors"
              >
                <GraduationCap size={15} className="text-red-400" />
                بوابة البرايفت
              </Link>
            </div>
          )}

          {currentTeacher && (
            <div className="hidden sm:flex items-center">
              <Link
                href="/teacher/dashboard"
                className="flex items-center gap-1.5 px-3.5 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-xs font-bold transition-colors"
              >
                <GraduationCap size={15} className="text-red-400" />
                لوحة المعلم
              </Link>
            </div>
          )}

          {currentUser ? (
            <div className="hidden sm:flex items-center gap-2.5">
              {currentUser.role === "admin" && (
                <Link
                  href="/admin"
                  className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-xl text-sm font-bold transition-colors"
                >
                  <LayoutDashboard size={16} />
                  لوحة التحكم
                </Link>
              )}
              <Link
                href="/profile"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors"
              >
                <User size={16} />
                حسابي
              </Link>
              <button
                onClick={handleLogout}
                className="p-2.5 rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                title="تسجيل الخروج"
              >
                <LogOut size={19} />
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden sm:inline-block px-4 py-2.5 rounded-xl text-sm font-bold text-gray-800 border border-gray-200 hover:border-red-300 hover:text-red-600 transition-colors"
              >
                تسجيل الدخول
              </Link>
              <Link
                href="/register"
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-bold shadow-sm transition-colors"
              >
                حساب جديد
              </Link>
            </>
          )}

          {/* Mobile toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-lg lg:hidden text-gray-800 hover:bg-gray-100"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div
        className={`lg:hidden fixed inset-0 z-[1100] transition-all duration-300 ${
          isMobileMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      >
        <div
          className="absolute inset-0 bg-black/50"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <div
          className={`absolute right-0 top-0 bottom-0 w-[85%] max-w-[320px] bg-white shadow-2xl transition-transform duration-300 border-l border-gray-200 ${
            isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5"
              >
                <div className="relative w-28 h-14">
                  <Image src="/fahem-logo.png" alt="منصة فاهم" fill className="object-contain" />
                </div>
                <span className="text-base font-black text-gray-900">منصة فاهم</span>
              </Link>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-1.5 flex-1">
              {navLinks.map((link) => {
                const active = isLinkActive(link.href);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
                      active
                        ? "bg-red-50 text-red-600"
                        : "text-gray-700 hover:bg-gray-50 hover:text-red-600"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
              {currentUser?.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-xl text-sm font-bold text-gray-900 hover:bg-gray-50 flex items-center gap-2"
                >
                  <LayoutDashboard size={17} className="text-red-600" />
                  لوحة التحكم
                </Link>
              )}
              {currentPrivateTutor && (
                <Link
                  href="/private-teacher/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-xl text-sm font-bold text-gray-900 hover:bg-gray-50 flex items-center gap-2"
                >
                  <GraduationCap size={17} className="text-red-600" />
                  بوابة مدرس البرايفت
                </Link>
              )}
              {currentTeacher && (
                <Link
                  href="/teacher/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-xl text-sm font-bold text-gray-900 hover:bg-gray-50 flex items-center gap-2"
                >
                  <GraduationCap size={17} className="text-red-600" />
                  لوحة المعلم
                </Link>
              )}
            </nav>

            <div className="pt-5 border-t border-gray-100 flex flex-col gap-2.5">
              {currentUser ? (
                <>
                  <Link
                    href="/profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full py-3 flex items-center justify-center gap-2 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700"
                  >
                    <User size={18} />
                    حسابي الشخصي
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full py-3 flex items-center justify-center gap-2 rounded-xl font-bold bg-gray-100 text-gray-700"
                  >
                    <LogOut size={18} />
                    تسجيل الخروج
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full py-3 text-center rounded-xl border border-gray-200 font-bold text-gray-800"
                  >
                    تسجيل الدخول
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full py-3 text-center text-white rounded-xl font-bold bg-red-600 hover:bg-red-700"
                  >
                    إنشاء حساب جديد
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
