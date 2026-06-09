"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  MapPin,
  Users,
  X,
} from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCalendarStore, useEmployeeStore } from "@/lib/stores";
import { CalendarEvent } from "@/lib/types";

const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  date: z.string().min(1, "Date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  location: z.string().optional(),
  attendees: z.array(z.string()).optional(),
  type: z.enum(["meeting", "deadline", "event", "reminder"]),
  color: z.string(),
});

type EventFormData = z.infer<typeof eventSchema>;

const eventColors = [
  { name: "Purple", value: "#a855f7" },
  { name: "Cyan", value: "#06b6d4" },
  { name: "Indigo", value: "#6366f1" },
  { name: "Green", value: "#22c55e" },
  { name: "Orange", value: "#f59e0b" },
  { name: "Red", value: "#ef4444" },
];

const eventTypeIcons = {
  meeting: Users,
  deadline: Clock,
  event: CalendarIcon,
  reminder: Clock,
};

export function CalendarModule() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  
  const { events, addEvent, updateEvent, deleteEvent } = useCalendarStore();
  const { employees } = useEmployeeStore();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      type: "meeting",
      color: "#a855f7",
      attendees: [],
    },
  });

  const selectedColor = watch("color");
  const selectedAttendees = watch("attendees") || [];

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days: Date[] = [];
  let day = startDate;
  while (day <= endDate) {
    days.push(day);
    day = addDays(day, 1);
  }

  const getEventsForDay = (date: Date) => {
    return events.filter((event) => isSameDay(new Date(event.date), date));
  };

  const openNewEventModal = (date?: Date) => {
    setSelectedEvent(null);
    reset({
      title: "",
      description: "",
      date: date ? format(date, "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
      startTime: "09:00",
      endTime: "10:00",
      location: "",
      attendees: [],
      type: "meeting",
      color: "#a855f7",
    });
    setShowEventModal(true);
  };

  const openEditEventModal = (event: CalendarEvent) => {
    setSelectedEvent(event);
    reset({
      title: event.title,
      description: event.description || "",
      date: format(new Date(event.date), "yyyy-MM-dd"),
      startTime: event.startTime,
      endTime: event.endTime,
      location: event.location || "",
      attendees: event.attendees || [],
      type: event.type,
      color: event.color,
    });
    setShowEventModal(true);
  };

  const onSubmit = (data: EventFormData) => {
    if (selectedEvent) {
      updateEvent(selectedEvent.id, {
        ...data,
        date: new Date(data.date),
      });
    } else {
      addEvent({
        ...data,
        date: new Date(data.date),
      });
    }
    setShowEventModal(false);
    reset();
  };

  const handleDeleteEvent = () => {
    if (selectedEvent) {
      deleteEvent(selectedEvent.id);
      setShowEventModal(false);
      setSelectedEvent(null);
    }
  };

  const toggleAttendee = (employeeId: string) => {
    const current = selectedAttendees;
    if (current.includes(employeeId)) {
      setValue(
        "attendees",
        current.filter((id) => id !== employeeId)
      );
    } else {
      setValue("attendees", [...current, employeeId]);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: "Syne, sans-serif" }}>
            Calendar
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your schedule and events
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => openNewEventModal()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-bg text-white font-medium"
        >
          <Plus className="w-4 h-4" />
          New Event
        </motion.button>
      </div>

      {/* Calendar Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6"
      >
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">
            {format(currentMonth, "MMMM yyyy")}
          </h2>
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setCurrentMonth(new Date())}
              className="px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm text-white"
            >
              Today
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </motion.button>
          </div>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((dayName) => (
            <div
              key={dayName}
              className="text-center text-sm font-medium text-muted-foreground py-2"
            >
              {dayName}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((dayItem, index) => {
            const dayEvents = getEventsForDay(dayItem);
            const isCurrentMonth = isSameMonth(dayItem, currentMonth);
            const isSelected = selectedDate && isSameDay(dayItem, selectedDate);
            const isTodayDate = isToday(dayItem);

            return (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02 }}
                onClick={() => {
                  setSelectedDate(dayItem);
                  if (dayEvents.length === 0) {
                    openNewEventModal(dayItem);
                  }
                }}
                className={`
                  min-h-24 p-2 rounded-lg cursor-pointer transition-all
                  ${isCurrentMonth ? "bg-white/5" : "bg-white/[0.02]"}
                  ${isSelected ? "ring-2 ring-primary" : ""}
                  ${isTodayDate ? "bg-primary/10" : ""}
                  hover:bg-white/10
                `}
              >
                <div
                  className={`
                    text-sm font-medium mb-1
                    ${!isCurrentMonth ? "text-muted-foreground/50" : ""}
                    ${isTodayDate ? "text-primary" : "text-white"}
                  `}
                >
                  {format(dayItem, "d")}
                </div>
                <div className="space-y-1">
                  {dayEvents.slice(0, 3).map((event) => (
                    <motion.div
                      key={event.id}
                      whileHover={{ scale: 1.05 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditEventModal(event);
                      }}
                      className="text-xs px-2 py-1 rounded truncate text-white"
                      style={{ backgroundColor: event.color + "40" }}
                    >
                      {event.title}
                    </motion.div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-xs text-muted-foreground px-2">
                      +{dayEvents.length - 3} more
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Upcoming Events Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">
            Events on {selectedDate ? format(selectedDate, "MMMM d, yyyy") : "Selected Date"}
          </h3>
          {selectedDate ? (
            <div className="space-y-3">
              {getEventsForDay(selectedDate).length > 0 ? (
                getEventsForDay(selectedDate).map((event) => {
                  const Icon = eventTypeIcons[event.type];
                  return (
                    <motion.div
                      key={event.id}
                      whileHover={{ scale: 1.01 }}
                      onClick={() => openEditEventModal(event)}
                      className="p-4 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer transition-all"
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: event.color + "30" }}
                        >
                          <Icon className="w-5 h-5" style={{ color: event.color }} />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-white">{event.title}</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            {event.startTime} - {event.endTime}
                          </p>
                          {event.location && (
                            <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              {event.location}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No events scheduled for this day
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Select a date to view events
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Upcoming Events</h3>
          <div className="space-y-3">
            {events
              .filter((e) => new Date(e.date) >= new Date())
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .slice(0, 5)
              .map((event) => (
                <motion.div
                  key={event.id}
                  whileHover={{ x: 4 }}
                  onClick={() => openEditEventModal(event)}
                  className="p-3 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-2 h-8 rounded-full"
                      style={{ backgroundColor: event.color }}
                    />
                    <div>
                      <p className="text-sm font-medium text-white">{event.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(event.date), "MMM d")} at {event.startTime}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
          </div>
        </motion.div>
      </div>

      {/* Event Modal */}
      <AnimatePresence>
        {showEventModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowEventModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-strong rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white">
                  {selectedEvent ? "Edit Event" : "New Event"}
                </h3>
                <button
                  onClick={() => setShowEventModal(false)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Title
                  </label>
                  <input
                    {...register("title")}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Event title"
                  />
                  {errors.title && (
                    <p className="text-red-400 text-sm mt-1">{errors.title.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Description
                  </label>
                  <textarea
                    {...register("description")}
                    rows={3}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    placeholder="Event description (optional)"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Date
                    </label>
                    <input
                      type="date"
                      {...register("date")}
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Start Time
                    </label>
                    <input
                      type="time"
                      {...register("startTime")}
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      End Time
                    </label>
                    <input
                      type="time"
                      {...register("endTime")}
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Location
                  </label>
                  <input
                    {...register("location")}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Event location (optional)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Type
                  </label>
                  <select
                    {...register("type")}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="meeting">Meeting</option>
                    <option value="deadline">Deadline</option>
                    <option value="event">Event</option>
                    <option value="reminder">Reminder</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Color
                  </label>
                  <div className="flex gap-2">
                    {eventColors.map((color) => (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => setValue("color", color.value)}
                        className={`w-8 h-8 rounded-full transition-all ${
                          selectedColor === color.value
                            ? "ring-2 ring-white ring-offset-2 ring-offset-black"
                            : ""
                        }`}
                        style={{ backgroundColor: color.value }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-2">
                    Attendees
                  </label>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                    {employees.map((employee) => (
                      <button
                        key={employee.id}
                        type="button"
                        onClick={() => toggleAttendee(employee.id)}
                        className={`px-3 py-1 rounded-full text-sm transition-all ${
                          selectedAttendees.includes(employee.id)
                            ? "bg-primary text-white"
                            : "bg-white/5 text-white hover:bg-white/10"
                        }`}
                      >
                        {employee.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  {selectedEvent && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleDeleteEvent}
                      className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                    >
                      Delete
                    </motion.button>
                  )}
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShowEventModal(false)}
                    className="flex-1 px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 px-4 py-2 rounded-lg gradient-bg text-white font-medium"
                  >
                    {selectedEvent ? "Update" : "Create"}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
