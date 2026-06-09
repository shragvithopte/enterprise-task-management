"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  Edit2,
  Camera,
  Save,
  X,
  Shield,
  Award,
  Clock,
  CheckCircle,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { useAuthStore, useTaskStore, useProjectStore } from "@/lib/stores";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  location: z.string().optional(),
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
  department: z.string().optional(),
  title: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export function ProfileModule() {
  const [isEditing, setIsEditing] = useState(false);
  const { user } = useAuthStore();
  const { tasks } = useTaskStore();
  const { projects } = useProjectStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      phone: "",
      location: "San Francisco, CA",
      bio: "Passionate about building great products and leading high-performing teams.",
      department: user?.department || "",
      title: user?.role === "admin" ? "System Administrator" : user?.role === "manager" ? "Team Manager" : user?.role === "hr" ? "HR Specialist" : "Software Engineer",
    },
  });

  if (!user) return null;

  // Calculate user stats
  const userTasks = tasks.filter((t) => t.assigneeId === user.id);
  const completedTasks = userTasks.filter((t) => t.status === "done").length;
  const userProjects = projects.filter((p) => p.teamMembers.includes(user.id));

  const stats = [
    {
      label: "Tasks Completed",
      value: completedTasks,
      icon: CheckCircle,
      color: "#22c55e",
    },
    {
      label: "Active Projects",
      value: userProjects.length,
      icon: Briefcase,
      color: "#a855f7",
    },
    {
      label: "Hours Logged",
      value: Math.floor(Math.random() * 200) + 100,
      icon: Clock,
      color: "#06b6d4",
    },
    {
      label: "Achievements",
      value: Math.floor(Math.random() * 10) + 5,
      icon: Award,
      color: "#f59e0b",
    },
  ];

  const onSubmit = (data: ProfileFormData) => {
    console.log("Profile updated:", data);
    setIsEditing(false);
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
  };

  const roleColors = {
    admin: "#ef4444",
    manager: "#a855f7",
    hr: "#22c55e",
    employee: "#06b6d4",
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: "Syne, sans-serif" }}>
            My Profile
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your personal information
          </p>
        </div>
        {!isEditing ? (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-bg text-white font-medium"
          >
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </motion.button>
        ) : (
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              <X className="w-4 h-4" />
              Cancel
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit(onSubmit)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-bg text-white font-medium"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </motion.button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-6"
        >
          <div className="text-center">
            {/* Avatar */}
            <div className="relative inline-block">
              <div className="w-32 h-32 rounded-full gradient-bg p-1">
                <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-white">
                      {user.name.charAt(0)}
                    </span>
                  )}
                </div>
              </div>
              {isEditing && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-primary flex items-center justify-center"
                >
                  <Camera className="w-5 h-5 text-white" />
                </motion.button>
              )}
            </div>

            {/* Name & Role */}
            <h2 className="text-2xl font-bold text-white mt-4">{user.name}</h2>
            <div className="flex items-center justify-center gap-2 mt-2">
              <Shield className="w-4 h-4" style={{ color: roleColors[user.role] }} />
              <span
                className="text-sm font-medium capitalize"
                style={{ color: roleColors[user.role] }}
              >
                {user.role}
              </span>
            </div>
            <p className="text-muted-foreground text-sm mt-1">{user.department}</p>

            {/* Quick Info */}
            <div className="mt-6 space-y-3 text-left">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span className="text-white">{user.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span className="text-white">San Francisco, CA</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span className="text-white">
                  Joined {format(new Date(2023, 5, 15), "MMMM yyyy")}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Profile Details & Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 space-y-6"
        >
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="glass rounded-xl p-4"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                    style={{ backgroundColor: stat.color + "20" }}
                  >
                    <Icon className="w-5 h-5" style={{ color: stat.color }} />
                  </div>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </motion.div>
              );
            })}
          </div>

          {/* Profile Form */}
          <div className="glass rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">
              Personal Information
            </h3>
            <form className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Full Name
                  </label>
                  <input
                    {...register("name")}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                  />
                  {errors.name && (
                    <p className="text-red-400 text-sm mt-1">{errors.name.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Email Address
                  </label>
                  <input
                    {...register("email")}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                  />
                  {errors.email && (
                    <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Phone Number
                  </label>
                  <input
                    {...register("phone")}
                    disabled={!isEditing}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Location
                  </label>
                  <input
                    {...register("location")}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Department
                  </label>
                  <input
                    {...register("department")}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Job Title
                  </label>
                  <input
                    {...register("title")}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-white mb-2">
                  Bio
                </label>
                <textarea
                  {...register("bio")}
                  disabled={!isEditing}
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 resize-none"
                />
                {errors.bio && (
                  <p className="text-red-400 text-sm mt-1">{errors.bio.message}</p>
                )}
              </div>
            </form>
          </div>

          {/* Recent Activity */}
          <div className="glass rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {[
                { action: "Completed task", item: "Update dashboard UI", time: "2 hours ago", color: "#22c55e" },
                { action: "Commented on", item: "Project Alpha", time: "4 hours ago", color: "#06b6d4" },
                { action: "Created task", item: "Review pull requests", time: "1 day ago", color: "#a855f7" },
                { action: "Joined project", item: "Mobile App Development", time: "3 days ago", color: "#f59e0b" },
              ].map((activity, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-4"
                >
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: activity.color }}
                  />
                  <div className="flex-1">
                    <p className="text-sm text-white">
                      <span className="text-muted-foreground">{activity.action}</span>{" "}
                      <span className="font-medium">{activity.item}</span>
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
