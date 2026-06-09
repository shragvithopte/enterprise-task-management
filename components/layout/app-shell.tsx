"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { Dashboard } from "@/components/modules/dashboard";
import { TasksModule } from "@/components/modules/tasks";
import { EmployeesModule } from "@/components/modules/employees";
import { ProjectsModule } from "@/components/modules/projects";
import { ReportsModule } from "@/components/modules/reports";
import { CalendarModule } from "@/components/modules/calendar";
import { NotificationsModule } from "@/components/modules/notifications";
import { SettingsModule } from "@/components/modules/settings";
import { ProfileModule } from "@/components/modules/profile";
import { useNavigationStore, useSettingsStore } from "@/lib/stores";
import { useRealTimeSimulation } from "@/lib/real-time-simulation";

type ModuleKey =
  | "dashboard"
  | "tasks"
  | "employees"
  | "projects"
  | "reports"
  | "calendar"
  | "notifications"
  | "settings"
  | "profile";

const modules: Record<ModuleKey, React.ComponentType> = {
  dashboard: Dashboard,
  tasks: TasksModule,
  employees: EmployeesModule,
  projects: ProjectsModule,
  reports: ReportsModule,
  calendar: CalendarModule,
  notifications: NotificationsModule,
  settings: SettingsModule,
  profile: ProfileModule,
};

export function AppShell() {
  const { activePage } = useNavigationStore();
  const { settings } = useSettingsStore();

  // Initialize real-time simulation
  useRealTimeSimulation();

  const ActiveModule = modules[activePage as ModuleKey] || Dashboard;

  return (
    <div className="flex h-screen bg-black overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          settings.sidebarCollapsed ? "ml-20" : "ml-64"
        }`}
      >
        {/* Header */}
        <Header />

        {/* Module content */}
        <main className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={settings.animations ? { opacity: 0, y: 20 } : undefined}
              animate={settings.animations ? { opacity: 1, y: 0 } : undefined}
              exit={settings.animations ? { opacity: 0, y: -20 } : undefined}
              transition={{ duration: 0.2 }}
              className="h-full overflow-auto"
            >
              <ActiveModule />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
