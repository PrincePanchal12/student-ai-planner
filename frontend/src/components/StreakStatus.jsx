import { Flame, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

const StreakStatus = () => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  // Get completed days from localStorage
  const getCompletedDays = () => {
    const completed = localStorage.getItem('completedDays');
    return completed ? JSON.parse(completed) : [];
  };

  const completedDays = getCompletedDays();
  const currentStreak = completedDays.length;
  const today = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
  const todayIndex = today === 0 ? 6 : today - 1; // Convert to 0=Monday format

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm" data-testid="streak-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
            <Flame className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold font-heading">Study Streak</h3>
            <p className="text-sm text-muted-foreground">Keep the momentum going!</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-gradient" data-testid="streak-count">{currentStreak}</div>
          <div className="text-xs text-muted-foreground">days</div>
        </div>
      </div>

      <div className="flex justify-between gap-2">
        {days.map((day, index) => {
          const isCompleted = completedDays.includes(index);
          const isToday = index === todayIndex;
          
          return (
            <motion.div
              key={day}
              data-testid={`streak-day-${day.toLowerCase()}`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="flex flex-col items-center gap-2 flex-1"
            >
              <div
                className={`w-full aspect-square rounded-lg flex items-center justify-center transition-all ${
                  isCompleted
                    ? 'bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-lg'
                    : isToday
                    ? 'bg-indigo-50 dark:bg-indigo-950/30 border-2 border-indigo-600 text-indigo-600 dark:text-indigo-400'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}
              >
                {isCompleted ? (
                  <Flame className="w-5 h-5" />
                ) : isToday ? (
                  <Calendar className="w-5 h-5" />
                ) : (
                  <div className="w-2 h-2 rounded-full bg-current opacity-50" />
                )}
              </div>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{day}</span>
            </motion.div>
          );
        })}
      </div>

      {currentStreak >= 3 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-200 dark:border-emerald-800"
          data-testid="streak-message"
        >
          <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium text-center">
            🔥 Amazing! You're on a {currentStreak}-day streak!
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default StreakStatus;
