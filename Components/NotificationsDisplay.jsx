"use client";

import React from "react";
import { Bell, Clock, Info } from "lucide-react";
import { useGlobalStore } from "@/lib/store";

export default function NotificationsDisplay() {
  const { notifications, currentUser, dismissedNotifications, dismissNotification } = useGlobalStore();

  if (!currentUser || currentUser.role === "admin") return null;

  const relevantNotifications = notifications
    .filter((notif) => {
      const isDismissed = dismissedNotifications.some(
        (d) => d.notificationId === notif.id && d.userId === currentUser.id
      );
      if (isDismissed) return false;
      if (notif.targetType === "all") return true;
      if (notif.targetType === "category" && notif.categoryId === currentUser.categoryId) return true;
      if (notif.targetType === "class" && notif.classId === currentUser.classId) return true;
      return false;
    })
    .slice(0, 3);

  if (relevantNotifications.length === 0) return null;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-4" dir="rtl">
      <div className="flex items-center gap-2.5 mb-4">
        <Bell className="text-red-600" size={22} />
        <h2 className="text-xl font-black text-gray-900">أحدث التنبيهات</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {relevantNotifications.map((notif) => (
          <div
            key={notif.id}
            className="bg-white rounded-2xl p-5 border border-gray-200 border-r-4 border-r-red-600 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-2.5">
              <h3 className="text-base font-black text-gray-900">{notif.title}</h3>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-gray-400 font-bold flex items-center gap-1">
                  <Clock size={12} />
                  {new Date(notif.createdAt).toLocaleDateString("ar-EG", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
                <button
                  onClick={() => dismissNotification(currentUser.id, notif.id)}
                  className="text-[11px] font-bold text-gray-400 hover:text-red-600 transition-colors"
                >
                  إخفاء
                </button>
              </div>
            </div>

            <p className="text-gray-600 font-medium leading-relaxed text-sm">{notif.message}</p>

            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-bold text-red-700 bg-red-50 w-fit px-2.5 py-1 rounded-lg">
              <Info size={12} />
              تنبيه هام
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
