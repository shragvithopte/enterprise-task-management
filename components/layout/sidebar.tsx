"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore, useSettingsStore, useNavigationStore } from "@/lib/stores";
import { PermissionGuard } from "@/components/auth/permission-guard";
import {
  LayoutDashboard,
  CheckSquare,
  Users,
  FolderKanban,
  BarChart3,
  Calendar,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { Permission } from "@/lib/types";

const menuItems: {
  id: string;
  label: string;
  icon: React.ElementType;
  permission: Permission;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, permission: "dashboard:view" },
  { id: "tasks", label: "Tasks", icon: CheckSquare, permission: "tasks:view" },
  { id: "employees", label: "Employees", icon: Users, permission: "employees:view" },
  { id: "projects", label: "Projects", icon: FolderKanban, permission: "projects:view" },
  { id: "reports", label: "Reports", icon: BarChart3, permission: "reports:view" },
  { id: "calendar", label: "Calendar", icon: Calendar, permission: "calendar:view" },
  { id: "notifications", label: "Notifications", icon: Bell, permission: "notifications:view" },
  { id: "settings", label: "Settings", icon: Settings, permission: "settings:view" },
];

export function Sidebar() {
  const { settings, updateSettings } = useSettingsStore();
  const { activePage, setActivePage } = useNavigationStore();
  const { user, logout } = useAuthStore();

  const sidebarCollapsed = settings.sidebarCollapsed;

  const toggleSidebar = () => {
    updateSettings({ sidebarCollapsed: !sidebarCollapsed });
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarCollapsed ? 80 : 256 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed left-0 top-0 h-screen bg-sidebar border-r border-sidebar-border flex flex-col z-40"
    >
      {/* Logo area */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
        <AnimatePresence mode="wait">
          {!sidebarCollapsed ? (
            <motion.div
              key="full-logo"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center">
                <span className="text-white font-bold text-lg" style={{ fontFamily: "Syne, sans-serif" }}>
                  E
                </span>
              </div>
              <span
                className="font-bold text-lg gradient-text"
                style={{ fontFamily: "Syne, sans-serif" }}
              >
                Enterprise
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="mini-logo"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center mx-auto"
            >
              <span className="text-white font-bold text-lg" style={{ fontFamily: "Syne, sans-serif" }}>
                E
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={toggleSidebar}
          className="w-8 h-8 rounded-lg bg-secondary/50 hover:bg-secondary flex items-center justify-center transition-colors absolute right-2"
        >
          {!sidebarCollapsed ? (
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <PermissionGuard key={item.id} permission={item.permission}>
            <SidebarItem
              icon={item.icon}
              label={item.label}
              isActive={activePage === item.id}
              isCollapsed={sidebarCollapsed}
              onClick={() => setActivePage(item.id)}
            />
          </PermissionGuard>
        ))}
      </nav>

      {/* User section */}
      <div className="p-3 border-t border-sidebar-border">
        <div className={`flex items-center ${!sidebarCollapsed ? "gap-3" : "justify-center"}`}>
          <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center text-white font-semibold">
            {user?.name?.charAt(0) || "U"}
          </div>
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                className="flex-1 min-w-0"
              >
                <p className="font-medium text-sm text-white truncate">{user?.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={logout}
          className={`mt-3 w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors ${
            sidebarCollapsed ? "justify-center" : ""
          }`}
        >
          <LogOut className="w-4 h-4" />
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-sm"
              >
                Sign Out
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  isCollapsed: boolean;
  onClick: () => void;
}

function SidebarItem({ icon: Icon, label, isActive, isCollapsed, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all relative group
        ${
          isActive
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-muted-foreground hover:text-white hover:bg-secondary/50"
        }
        ${isCollapsed ? "justify-center" : ""}
      `}
    >
      {/* Active indicator */}
      {isActive && (
        <motion.div
          layoutId="sidebar-active"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full gradient-bg"
        />
      )}

      <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-primary" : ""}`} />

      <AnimatePresence>
        {!isCollapsed && (
          <motion.span
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            className="text-sm font-medium"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>

      {/* Tooltip for collapsed state */}
      {isCollapsed && (
        <div className="absolute left-full ml-2 px-2 py-1 rounded-md bg-popover text-popover-foreground text-sm whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
          {label}
        </div>
      )}
    </button>
  );
}
