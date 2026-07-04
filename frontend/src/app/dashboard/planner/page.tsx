"use client";

import { useEffect, useState } from "react";
import { useScheduleStore } from "@/lib/store";
import { 
  Calendar as CalendarIcon, Plus, Trash2, CheckCircle, 
  Clock, ChevronLeft, ChevronRight, AlertCircle, BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function PlannerPage() {
  const { 
    schedules, loading, fetchSchedules, 
    createSchedule, toggleScheduleCompleted, deleteSchedule 
  } = useScheduleStore();

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  
  // Form State
  const [subjectName, setSubjectName] = useState("");
  const [startTime, setStartTime] = useState("16:00");
  const [duration, setDuration] = useState("60");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    fetchSchedules();
  }, []);

  // Format date to YYYY-MM-DD
  const formatDateString = (date: Date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const selectedDateStr = formatDateString(selectedDate);

  // Calendar Helper functions
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = [];
    
    // First day of current month
    const firstDay = new Date(year, month, 1);
    // Number of days in current month
    const totalDays = new Date(year, month + 1, 0).getDate();
    // Day of the week of first day (0-6)
    const startDayOfWeek = firstDay.getDay();

    // Pad previous month days
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const prevDate = new Date(year, month, -i);
      days.push({ date: prevDate, isCurrentMonth: false });
    }

    // Current month days
    for (let i = 1; i <= totalDays; i++) {
      const currDate = new Date(year, month, i);
      days.push({ date: currDate, isCurrentMonth: true });
    }

    return days;
  };

  const calendarDays = getDaysInMonth(currentMonth);

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!subjectName.trim()) {
      setFormError("Please enter a subject or task name.");
      return;
    }

    const payload = {
      subject_name: subjectName,
      date: selectedDateStr,
      start_time: startTime,
      duration: parseInt(duration),
      completed: false
    };

    await createSchedule(payload);
    setSubjectName("");
  };

  // Get schedules for a specific date string
  const getSchedulesForDate = (dateStr: string) => {
    return schedules.filter(s => s.date === dateStr);
  };

  const selectedDaySchedules = getSchedulesForDate(selectedDateStr);

  // Months names array
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="space-y-8 p-6 max-w-6xl mx-auto relative z-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl tracking-tight bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
            Study Planner & Timetable
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Schedule study blocks, track calendar commitments, and manage your daily learning time.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Calendar Grid */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl glass border border-border bg-card/45 shadow-xl relative overflow-hidden">
            {/* Header controls */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
                <CalendarIcon className="h-5 w-5 text-primary" />
                {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </h2>
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={prevMonth}
                  className="p-2 rounded-lg border border-border bg-card/40 hover:bg-card hover:text-primary transition-all"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => setCurrentMonth(new Date())}
                  className="px-3 py-1.5 rounded-lg border border-border bg-card/40 hover:bg-card text-xs font-semibold transition-all"
                >
                  Today
                </button>
                <button 
                  onClick={nextMonth}
                  className="p-2 rounded-lg border border-border bg-card/40 hover:bg-card hover:text-primary transition-all"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Days of Week names */}
            <div className="grid grid-cols-7 text-center text-xs font-bold opacity-40 mb-2 py-1 border-b border-border/30">
              <div>Sun</div>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((day, idx) => {
                const dayStr = formatDateString(day.date);
                const hasTasks = getSchedulesForDate(dayStr).length > 0;
                const isSelected = selectedDateStr === dayStr;
                const isToday = formatDateString(new Date()) === dayStr;

                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedDate(day.date)}
                    className={`aspect-square p-1 rounded-xl flex flex-col items-center justify-between transition-all border relative ${
                      day.isCurrentMonth ? "text-foreground" : "text-foreground/30 border-transparent"
                    } ${
                      isSelected 
                        ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20 scale-105" 
                        : isToday
                        ? "bg-card border-primary/40 text-primary"
                        : "bg-card/30 border-border/20 hover:bg-card/80 hover:border-border"
                    }`}
                  >
                    <span className="text-xs font-bold mt-1">{day.date.getDate()}</span>
                    
                    {/* Visual dot indicator for scheduled items */}
                    {hasTasks && (
                      <span className={`h-1.5 w-1.5 rounded-full mb-1 ${
                        isSelected ? "bg-primary-foreground" : "bg-primary"
                      }`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Statistics Widget */}
          <div className="p-5 border border-border/30 rounded-2xl bg-gradient-to-br from-primary/5 to-blue-500/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider opacity-60">Total Scheduled Study</h4>
                <p className="text-lg font-display font-black">
                  {schedules.reduce((acc, curr) => acc + curr.duration, 0)} mins ({Math.round(schedules.reduce((acc, curr) => acc + curr.duration, 0) / 60 * 10) / 10} hours)
                </p>
              </div>
            </div>
            <div className="text-right">
              <h4 className="text-xs font-bold uppercase tracking-wider opacity-60">Completed Slots</h4>
              <p className="text-lg font-display font-black text-green-500">
                {schedules.filter(s => s.completed).length} / {schedules.length}
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Timetable Scheduler & Daily Tasks */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Add Study Block Form */}
          <div className="p-6 rounded-2xl glass border border-border bg-card/45 shadow-xl">
            <h3 className="font-display font-extrabold text-base flex items-center gap-2 mb-4">
              <Plus className="h-5 w-5 text-primary" /> Book Study Slot
            </h3>
            
            <form onSubmit={handleAddSchedule} className="space-y-4">
              {formError && (
                <div className="p-3 border border-red-500/20 bg-red-500/5 text-red-500 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="text-xs font-bold uppercase tracking-wider opacity-70 block mb-1">Subject / Topic Name</label>
                <input
                  type="text"
                  placeholder="e.g. Dynamic Programming, Calculus Practice"
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-card/30 focus:outline-none focus:border-primary text-sm font-semibold transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider opacity-70 block mb-1">Start Time</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-card/30 focus:outline-none focus:border-primary text-sm font-semibold transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider opacity-70 block mb-1">Duration (Mins)</label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-card/30 focus:outline-none focus:border-primary text-sm font-semibold transition-all"
                  >
                    <option value="30">30 Mins</option>
                    <option value="45">45 Mins</option>
                    <option value="60">60 Mins (1hr)</option>
                    <option value="90">90 Mins</option>
                    <option value="120">120 Mins (2hrs)</option>
                    <option value="180">180 Mins (3hrs)</option>
                  </select>
                </div>
              </div>

              <div className="text-[10px] opacity-50 flex items-center gap-1.5">
                <BookOpen className="h-3 w-3" /> Booking slot for: {selectedDate.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/20 hover:opacity-90 transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Plus className="h-4 w-4" /> Schedule Block
              </button>
            </form>
          </div>

          {/* Selected Date's Timetable List */}
          <div className="p-6 rounded-2xl glass border border-border bg-card/45 shadow-xl flex-grow min-h-[300px] flex flex-col">
            <div className="flex items-center justify-between border-b border-border/30 pb-4 mb-4">
              <div>
                <h3 className="font-display font-extrabold text-base">
                  Daily Timetable
                </h3>
                <span className="text-[10px] opacity-50 block font-semibold uppercase mt-0.5">
                  {selectedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
              </div>
              <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase rounded bg-primary/10 text-primary border border-primary/20">
                {selectedDaySchedules.length} Items
              </span>
            </div>

            {loading ? (
              <div className="flex-grow flex items-center justify-center py-12">
                <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : selectedDaySchedules.length === 0 ? (
              <div className="flex-grow flex flex-col items-center justify-center text-center py-12 opacity-40">
                <CalendarIcon className="h-8 w-8 mb-2" />
                <p className="text-xs font-bold">No study sessions scheduled for this day.</p>
                <p className="text-[10px] mt-0.5">Use the form above to add a study block.</p>
              </div>
            ) : (
              <div className="space-y-3 flex-grow overflow-y-auto max-h-[350px]">
                <AnimatePresence>
                  {selectedDaySchedules
                    .sort((a, b) => a.start_time.localeCompare(b.start_time))
                    .map((item) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className={`flex items-center justify-between p-3.5 border rounded-xl bg-card/20 transition-all ${
                          item.completed 
                            ? "border-green-500/20 bg-green-500/5 opacity-70" 
                            : "border-border/30"
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <button
                            onClick={() => toggleScheduleCompleted(item.id, !item.completed)}
                            className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all shrink-0 ${
                              item.completed 
                                ? "bg-green-500 border-green-600 text-white" 
                                : "border-border hover:border-primary bg-card"
                            }`}
                          >
                            {item.completed && <CheckCircle className="h-3 w-3 stroke-[3]" />}
                          </button>
                          
                          <div className="min-w-0">
                            <h4 className={`text-sm font-semibold truncate ${item.completed ? "line-through opacity-55" : ""}`}>
                              {item.subject_name}
                            </h4>
                            <div className="flex items-center gap-2 text-[10px] opacity-50 font-medium mt-0.5">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" /> {item.start_time}
                              </span>
                              <span>•</span>
                              <span>{item.duration} mins</span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => deleteSchedule(item.id)}
                          className="p-1.5 rounded-lg border border-border/20 bg-card/30 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20 transition-all shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </motion.div>
                    ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
