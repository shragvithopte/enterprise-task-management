"use client";

import { useEffect, useCallback, useState } from "react";
import { useNotificationStore, useTaskStore, useProjectStore } from "@/lib/stores";

const notificationTemplates = [
  { title: "Task Update", message: "A task has been completed in Project Alpha", type: "success" as const },
  { title: "New Comment", message: "Sarah Chen commented on your task", type: "info" as const },
  { title: "Deadline Approaching", message: "Project Beta deadline is in 2 days", type: "warning" as const },
  { title: "Meeting Reminder", message: "Team standup starts in 15 minutes", type: "info" as const },
  { title: "Task Assigned", message: "You have been assigned a new high-priority task", type: "info" as const },
  { title: "Project Milestone", message: "Mobile App Development reached 75% completion", type: "success" as const },
  { title: "System Alert", message: "Scheduled maintenance window tonight at 10 PM", type: "warning" as const },
  { title: "New Employee", message: "Welcome our new team member Alex Thompson!", type: "info" as const },
];

export function useRealTimeSimulation() {
  const { addNotification } = useNotificationStore();
  const { updateTask, tasks } = useTaskStore();
  const { updateProject, projects } = useProjectStore();

  const simulateNotification = useCallback(() => {
    const template = notificationTemplates[Math.floor(Math.random() * notificationTemplates.length)];
    addNotification({
      title: template.title,
      message: template.message,
      type: template.type,
    });
  }, [addNotification]);

  const simulateProjectProgress = useCallback(() => {
    const inProgressProjects = projects.filter((p) => p.status === "in-progress");
    if (inProgressProjects.length > 0) {
      const project = inProgressProjects[Math.floor(Math.random() * inProgressProjects.length)];
      const newProgress = Math.min(100, project.progress + Math.floor(Math.random() * 5) + 1);
      updateProject(project.id, { progress: newProgress });
      
      if (newProgress >= 100) {
        updateProject(project.id, { status: "completed" });
        addNotification({
          title: "Project Completed!",
          message: `${project.name} has been completed successfully`,
          type: "success",
        });
      }
    }
  }, [projects, updateProject, addNotification]);

  const simulateTaskUpdate = useCallback(() => {
    const inProgressTasks = tasks.filter((t) => t.status === "in-progress");
    if (inProgressTasks.length > 0 && Math.random() > 0.7) {
      const task = inProgressTasks[Math.floor(Math.random() * inProgressTasks.length)];
      updateTask(task.id, { status: "review" });
    }
  }, [tasks, updateTask]);

  useEffect(() => {
    // Simulate real-time notifications every 30-60 seconds
    const notificationInterval = setInterval(() => {
      if (Math.random() > 0.5) {
        simulateNotification();
      }
    }, 30000 + Math.random() * 30000);

    // Simulate project progress every 45-90 seconds
    const projectInterval = setInterval(() => {
      if (Math.random() > 0.6) {
        simulateProjectProgress();
      }
    }, 45000 + Math.random() * 45000);

    // Simulate task updates every 60-120 seconds
    const taskInterval = setInterval(() => {
      if (Math.random() > 0.7) {
        simulateTaskUpdate();
      }
    }, 60000 + Math.random() * 60000);

    return () => {
      clearInterval(notificationInterval);
      clearInterval(projectInterval);
      clearInterval(taskInterval);
    };
  }, [simulateNotification, simulateProjectProgress, simulateTaskUpdate]);
}

// Count-up animation hook
export function useCountUp(endValue: number, duration: number = 2000) {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeOutQuart * endValue));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [endValue, duration]);

  return count;
}

// Animated counter component with glow effect
export function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
  className = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const count = useCountUp(value);
  
  return (
    <span className={`count-up ${className}`}>
      {prefix}{count.toLocaleString()}{suffix}
    </span>
  );
}
