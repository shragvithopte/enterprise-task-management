"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  LayoutDashboard,
  CheckSquare,
  Users,
  FolderKanban,
  BarChart3,
  Calendar,
  Bell,
  Settings,
  User,
  ArrowRight,
  Command,
} from "lucide-react";
import { useNavigationStore, useTaskStore, useEmployeeStore, useProjectStore } from "@/lib/stores";
import { Task, Employee, Project } from "@/lib/types";

interface SearchResult {
  id: string;
  type: "page" | "task" | "employee" | "project";
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  action: () => void;
}

const pages = [
  { id: "dashboard", title: "Dashboard", icon: LayoutDashboard },
  { id: "tasks", title: "Tasks", icon: CheckSquare },
  { id: "employees", title: "Employees", icon: Users },
  { id: "projects", title: "Projects", icon: FolderKanban },
  { id: "reports", title: "Reports", icon: BarChart3 },
  { id: "calendar", title: "Calendar", icon: Calendar },
  { id: "notifications", title: "Notifications", icon: Bell },
  { id: "settings", title: "Settings", icon: Settings },
  { id: "profile", title: "Profile", icon: User },
];

export function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { setActivePage } = useNavigationStore();
  const { tasks } = useTaskStore();
  const { employees } = useEmployeeStore();
  const { projects } = useProjectStore();

  // Open search with Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const getSearchResults = useCallback((): SearchResult[] => {
    const results: SearchResult[] = [];
    const searchQuery = query.toLowerCase().trim();

    if (!searchQuery) {
      // Show default pages when no query
      pages.forEach((page) => {
        const Icon = page.icon;
        results.push({
          id: `page-${page.id}`,
          type: "page",
          title: page.title,
          subtitle: "Navigate to page",
          icon: <Icon className="w-5 h-5" />,
          action: () => {
            setActivePage(page.id);
            setIsOpen(false);
          },
        });
      });
      return results;
    }

    // Search pages
    pages
      .filter((page) => page.title.toLowerCase().includes(searchQuery))
      .forEach((page) => {
        const Icon = page.icon;
        results.push({
          id: `page-${page.id}`,
          type: "page",
          title: page.title,
          subtitle: "Navigate to page",
          icon: <Icon className="w-5 h-5" />,
          action: () => {
            setActivePage(page.id);
            setIsOpen(false);
          },
        });
      });

    // Search tasks
    tasks
      .filter(
        (task) =>
          task.title.toLowerCase().includes(searchQuery) ||
          task.description?.toLowerCase().includes(searchQuery)
      )
      .slice(0, 5)
      .forEach((task) => {
        results.push({
          id: `task-${task.id}`,
          type: "task",
          title: task.title,
          subtitle: `Task - ${task.status}`,
          icon: <CheckSquare className="w-5 h-5" />,
          action: () => {
            setActivePage("tasks");
            setIsOpen(false);
          },
        });
      });

    // Search employees
    employees
      .filter(
        (emp) =>
          emp.name.toLowerCase().includes(searchQuery) ||
          emp.email.toLowerCase().includes(searchQuery) ||
          emp.department.toLowerCase().includes(searchQuery)
      )
      .slice(0, 5)
      .forEach((emp) => {
        results.push({
          id: `employee-${emp.id}`,
          type: "employee",
          title: emp.name,
          subtitle: `${emp.department} - ${emp.position}`,
          icon: <Users className="w-5 h-5" />,
          action: () => {
            setActivePage("employees");
            setIsOpen(false);
          },
        });
      });

    // Search projects
    projects
      .filter(
        (proj) =>
          proj.name.toLowerCase().includes(searchQuery) ||
          proj.description?.toLowerCase().includes(searchQuery)
      )
      .slice(0, 5)
      .forEach((proj) => {
        results.push({
          id: `project-${proj.id}`,
          type: "project",
          title: proj.name,
          subtitle: `Project - ${proj.status}`,
          icon: <FolderKanban className="w-5 h-5" />,
          action: () => {
            setActivePage("projects");
            setIsOpen(false);
          },
        });
      });

    return results;
  }, [query, tasks, employees, projects, setActivePage]);

  const results = getSearchResults();

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      }
      if (e.key === "Enter" && results[selectedIndex]) {
        e.preventDefault();
        results[selectedIndex].action();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, results, selectedIndex]);

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const typeColors = {
    page: "#a855f7",
    task: "#06b6d4",
    employee: "#22c55e",
    project: "#f59e0b",
  };

  return (
    <>
      {/* Search Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all w-full max-w-xs"
      >
        <Search className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground flex-1 text-left">Search...</span>
        <kbd className="hidden md:flex items-center gap-1 px-2 py-1 rounded bg-white/5 text-xs text-muted-foreground">
          <Command className="w-3 h-3" />K
        </kbd>
      </motion.button>

      {/* Search Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[10vh] z-50 p-4"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: -20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: -20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="glass-strong rounded-2xl w-full max-w-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Search Input */}
              <div className="flex items-center gap-4 p-4 border-b border-white/10">
                <Search className="w-5 h-5 text-muted-foreground" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search pages, tasks, employees, projects..."
                  className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none text-lg"
                />
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              {/* Search Results */}
              <div className="max-h-[60vh] overflow-y-auto p-2">
                {results.length > 0 ? (
                  <div className="space-y-1">
                    {results.map((result, index) => (
                      <motion.button
                        key={result.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
                        onClick={result.action}
                        onMouseEnter={() => setSelectedIndex(index)}
                        className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all ${
                          selectedIndex === index
                            ? "bg-white/10"
                            : "hover:bg-white/5"
                        }`}
                      >
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: typeColors[result.type] + "20" }}
                        >
                          <div style={{ color: typeColors[result.type] }}>
                            {result.icon}
                          </div>
                        </div>
                        <div className="flex-1 text-left">
                          <p className="font-medium text-white">{result.title}</p>
                          {result.subtitle && (
                            <p className="text-sm text-muted-foreground">
                              {result.subtitle}
                            </p>
                          )}
                        </div>
                        <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
                      </motion.button>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-white font-medium">No results found</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Try searching for something else
                    </p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between p-4 border-t border-white/10 text-xs text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 rounded bg-white/10">↑</kbd>
                    <kbd className="px-1.5 py-0.5 rounded bg-white/10">↓</kbd>
                    to navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 rounded bg-white/10">↵</kbd>
                    to select
                  </span>
                </div>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-white/10">esc</kbd>
                  to close
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
