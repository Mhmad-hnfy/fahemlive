"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarClock,
  Calendar,
  UserCog,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Video,
} from "lucide-react";
import { useGlobalStore } from "@/lib/store";

export default function PrivateTeacherLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { currentPrivateTutor, isLoaded, logoutPrivateTutor, privateBookings = [] } =
    useGlobalStore();

  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isLoginPage = pathname === "/private-teacher/login";

  useEffect(() => {
    if (isLoginPage) return;
    if (isLoaded) {
      if (!currentPrivateTutor) {
        router.push("/private-teacher/login");
      } else {
        setIsAuthorized(true);
      }
    }
  }, [currentPrivateTutor, isLoaded, isLoginPage, router]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!isLoaded || !isAuthorized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const tutor = currentPrivateTutor;
  const pendingCount = privateBookings.filter(
    (b) => Number(b.tutorId) === Number(tutor?.id) && b.status === "pending"
  ).length;

  const navItems = [
    {
      name: "الحجوزات وطلبات اللايف",
      icon: CalendarClock,
      href: "/private-teacher/dashboard",
      badge: pendingCount,
    },
    {
      name: "جدول مواعيدي المتاحة",
      icon: Calendar,
      href: "/private-teacher/schedule",
    },
    {
      name: "ملفي الشخصي وأسعاري",
      icon: UserCog,
      href: "/private-teacher/profile",
    },
  ];

  const isActive = (href) => pathname.startsWith(href);

  const handleLogout = () => {
    logoutPrivateTutor();
    router.push("/private-teacher/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex" dir="rtl">
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`w-64 bg-gray-900 border-l border-gray-800 fixed top-0 bottom-0 right-0 z-50 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="h-20 flex items-center justify-between px-5 border-b border-gray-800 shrink-0">
          <Link href="/private-teacher/dashboard" className="flex items-center gap-3">
            <div className="relative w-14 h-10 rounded-lg overflow-hidden bg-white p-0.5">
              <Image src="/fahem-logo.png" alt="منصة فاهم" fill className="object-contain" />
            </div>
            <div>
              <span className="font-black text-white text-sm block leading-tight">منصة فاهم</span>
              <span className="text-[11px] font-bold text-red-400">بوابة البرايفت</span>
            </div>
          </Link>
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden p-1.5 text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-gray-800 bg-gray-950/40">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-red-600 p-[2px] shrink-0">
              {tutor?.image ? (
                <img
                  src={tutor.image}
                  alt={tutor.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-gray-800 flex items-center justify-center text-white font-black">
                  {tutor?.name?.charAt(0)}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-white font-black text-sm truncate">{tutor?.name}</h3>
              <p className="text-xs text-red-400 font-bold truncate">{tutor?.subject}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] bg-gray-800 px-2.5 py-1.5 rounded-lg text-gray-300 font-bold">
            <span className="flex items-center gap-1">
              <Video className="w-3.5 h-3.5 text-red-400" />
              {tutor?.meetingPlatform || "Zoom"}
            </span>
            <span className="text-white">
              {Number(tutor?.sessionPrice || 0).toLocaleString("ar-EG")} ج.م
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-4 py-3 rounded-xl font-bold text-sm transition-colors ${
                  active
                    ? "bg-red-600 text-white"
                    : "text-gray-300 hover:text-white hover:bg-gray-800"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? "text-white" : "text-gray-400"}`} />
                  {item.name}
                </span>
                {item.badge > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-white text-red-600">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-800 space-y-1.5 shrink-0">
          <Link
            href={`/private-lessons/${tutor?.id}`}
            target="_blank"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-300 hover:text-white hover:bg-gray-800 font-bold text-xs transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-red-400" />
            معاينة صفحتي للطلاب
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-2.5 rounded-xl text-rose-400 hover:bg-rose-500/10 font-bold text-sm transition-colors"
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <main className="flex-1 lg:mr-64 flex flex-col min-h-screen">
        <header className="h-16 bg-white border-b border-gray-200 sticky top-0 z-30 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-gray-100 text-gray-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-black text-gray-900">
              لوحة تحكم مدرس الحصص البرايفت — منصة فاهم
            </span>
          </div>
          <span className="text-xs font-bold text-gray-500 hidden sm:inline">
            أهلاً بك، {tutor?.name}
          </span>
        </header>

        <div className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</div>
      </main>
    </div>
  );
}
