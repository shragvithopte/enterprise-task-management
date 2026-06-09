"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  User,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useAuthStore, useNotificationStore, useNavigationStore } from "@/lib/stores";
import { useClickOutside } from "@/lib/hooks";
import { formatDistanceToNow } from "date-fns";
import { GlobalSearch } from "@/components/modules/global-search";

export function Header() {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);
  
  const { user, logout } = useAuthStore();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotificationStore();
  const { setActivePage } = useNavigationStore();

  useClickOutside(userMenuRef, () => setUserMenuOpen(false));
  useClickOutside(notifMenuRef, () => setNotifMenuOpen(false));

  const recentNotifications = notifications.slice(0, 5);

  return (
    <header className="h-16 border-b border-border bg-black/50 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-30">
      {/* Search bar */}
      <GlobalSearch />

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <div ref={notifMenuRef} className="relative">
          <button
            onClick={() => setNotifMenuOpen(!notifMenuOpen)}
            className="relative p-2 rounded-xl hover:bg-secondary/50 transition-colors"
          >
            <Bell className="w-5 h-5 text-muted-foreground" />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full gradient-bg text-xs font-bold flex items-center justify-center notification-badge text-white"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </motion.span>
            )}
          </button>

          <AnimatePresence>
            {notifMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-2 w-80 glass-strong rounded-xl overflow-hidden"
              >
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <h3 className="font-semibold text-white">Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-primary hover:text-primary/80"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {recentNotifications.length === 0 ? (
                    <p className="p-4 text-center text-muted-foreground text-sm">
                      No notifications
                    </p>
                  ) : (
                    recentNotifications.map((notif) => (
                      <button
                        key={notif.id}
                        onClick={() => {
                          markAsRead(notif.id);
                          setNotifMenuOpen(false);
                        }}
                        className={`w-full p-4 text-left hover:bg-secondary/30 transition-colors border-b border-border last:border-0 ${
                          !notif.read ? "bg-primary/5" : ""
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                              notif.type === "error"
                                ? "bg-red-500"
                                : notif.type === "warning"
                                ? "bg-yellow-500"
                                : notif.type === "success"
                                ? "bg-green-500"
                                : "bg-primary"
                            }`}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-white">
                              {notif.title}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {notif.message}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatDistanceToNow(new Date(notif.createdAt), {
                                addSuffix: true,
                              })}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>

                <button
                  onClick={() => {
                    setActivePage("notifications");
                    setNotifMenuOpen(false);
                  }}
                  className="w-full p-3 text-center text-sm text-primary hover:bg-secondary/30 border-t border-border"
                >
                  View all notifications
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User menu */}
        <div ref={userMenuRef} className="relative">
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-secondary/50 transition-colors"
          >
            <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white font-semibold text-sm">
              {user?.name?.charAt(0) || "U"}
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-medium text-white">{user?.name}</p>
              <p className="text-xs text-muted-foreground capitalize">
                {user?.role}
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          </button>

          <AnimatePresence>
            {userMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-2 w-56 glass-strong rounded-xl overflow-hidden"
              >
                <div className="p-4 border-b border-border">
                  <p className="font-medium text-white">{user?.name}</p>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                </div>

                <div className="p-2">
                  <button
                    onClick={() => {
                      setActivePage("profile");
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-secondary/50 transition-colors text-left"
                  >
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-white">Profile</span>
                  </button>

                  <button
                    onClick={() => {
                      setActivePage("settings");
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-secondary/50 transition-colors text-left"
                  >
                    <Settings className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-white">Settings</span>
                  </button>

                  <hr className="my-2 border-border" />

                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-500/10 transition-colors text-left text-red-400"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm">Sign Out</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
