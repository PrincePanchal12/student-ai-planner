import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Calendar, Clock, BookOpen, Sparkles, CheckCircle, Circle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const StudyPlanner = () => {
  const [subjects, setSubjects] = useState([]);
  const [newSubject, setNewSubject] = useState({ name: '', hours: '', priority: 3, difficulty: 3 });
  const [dailyHours, setDailyHours] = useState(4);
  const [schedule, setSchedule] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Load completed tasks from localStorage
  const getCompletedTasks = () => {
    const stored = localStorage.getItem('completedTasks');
    return stored ? JSON.parse(stored) : {};
  };

  const [completedTasks, setCompletedTasks] = useState(getCompletedTasks());

  const addSubject = () => {
    if (!newSubject.name || !newSubject.hours) {
      toast.error('Please fill all fields');
      return;
    }

    setSubjects([...subjects, { ...newSubject, hours: parseFloat(newSubject.hours) }]);
    setNewSubject({ name: '', hours: '', priority: 3, difficulty: 3 });
    toast.success('Subject added!');
  };

  const removeSubject = (index) => {
    setSubjects(subjects.filter((_, i) => i !== index));
  };

  const generatePlan = async () => {
    if (subjects.length === 0) {
      toast.error('Add at least one subject');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/study-plan`, {
        subjects,
        dailyHours,
      });

      setSchedule(response.data);
      toast.success('Study plan generated!');
    } catch (error) {
      console.error('Error generating plan:', error);
      toast.error('Failed to generate plan');
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleTaskCompletion = (day, slotIndex) => {
    const taskKey = `${day}-${slotIndex}`;
    const newCompleted = { ...completedTasks };
    
    if (newCompleted[taskKey]) {
      delete newCompleted[taskKey];
    } else {
      newCompleted[taskKey] = true;
    }
    
    setCompletedTasks(newCompleted);
    localStorage.setItem('completedTasks', JSON.stringify(newCompleted));
    
    // Update completed days for streak
    updateCompletedDays();
  };

  const updateCompletedDays = () => {
    if (!schedule) return;
    
    const daysMap = { Monday: 0, Tuesday: 1, Wednesday: 2, Thursday: 3, Friday: 4, Saturday: 5, Sunday: 6 };
    const completedDaysSet = new Set();
    
    schedule.schedule.forEach((daySchedule) => {
      const dayTasks = daySchedule.slots.length;
      const completedCount = daySchedule.slots.filter((_, idx) => 
        completedTasks[`${daySchedule.day}-${idx}`]
      ).length;
      
      // If more than 50% tasks completed, mark day as completed
      if (dayTasks > 0 && completedCount / dayTasks > 0.5) {
        completedDaysSet.add(daysMap[daySchedule.day]);
      }
    });
    
    localStorage.setItem('completedDays', JSON.stringify(Array.from(completedDaysSet)));
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8" data-testid="study-planner-page">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold font-heading tracking-tight mb-3">
              <span className="text-gradient">Study Planner</span>
            </h1>
            <p className="text-muted-foreground text-lg">Create your personalized weekly study timetable</p>
          </div>

          {/* Add Subject Form */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-6 shadow-sm">
            <h2 className="text-xl font-semibold font-heading mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              Add Subjects
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
              <input
                type="text"
                placeholder="Subject name"
                value={newSubject.name}
                onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                data-testid="subject-name-input"
                className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              
              <input
                type="number"
                placeholder="Hours/week"
                value={newSubject.hours}
                onChange={(e) => setNewSubject({ ...newSubject, hours: e.target.value })}
                data-testid="subject-hours-input"
                className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Priority (1-5)</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={newSubject.priority}
                  onChange={(e) => setNewSubject({ ...newSubject, priority: parseInt(e.target.value) })}
                  data-testid="subject-priority-input"
                  className="w-full"
                />
                <div className="text-xs text-center font-medium">{newSubject.priority}</div>
              </div>
              
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Difficulty (1-5)</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={newSubject.difficulty}
                  onChange={(e) => setNewSubject({ ...newSubject, difficulty: parseInt(e.target.value) })}
                  data-testid="subject-difficulty-input"
                  className="w-full"
                />
                <div className="text-xs text-center font-medium">{newSubject.difficulty}</div>
              </div>
              
              <button
                onClick={addSubject}
                data-testid="add-subject-button"
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 font-medium"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>

            {/* Subject List */}
            {subjects.length > 0 && (
              <div className="space-y-2" data-testid="subjects-list">
                {subjects.map((subject, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg"
                    data-testid={`subject-item-${index}`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <span className="font-medium">{subject.name}</span>
                      <span className="text-sm text-muted-foreground">{subject.hours}h/week</span>
                      <span className="text-xs px-2 py-1 bg-indigo-100 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded">P:{subject.priority}</span>
                      <span className="text-xs px-2 py-1 bg-violet-100 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 rounded">D:{subject.difficulty}</span>
                    </div>
                    <button
                      onClick={() => removeSubject(index)}
                      data-testid={`remove-subject-${index}`}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Daily Hours & Generate */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-6 shadow-sm">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  Daily Study Hours
                </label>
                <input
                  type="number"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(parseFloat(e.target.value))}
                  data-testid="daily-hours-input"
                  min="1"
                  max="12"
                  step="0.5"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-lg font-semibold"
                />
              </div>
              
              <button
                onClick={generatePlan}
                disabled={isGenerating || subjects.length === 0}
                data-testid="generate-plan-button"
                className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-8 py-3 rounded-lg hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 font-medium shadow-lg hover:shadow-xl"
              >
                {isGenerating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Generate Plan
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Generated Schedule */}
          {schedule && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              data-testid="generated-schedule"
            >
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-semibold font-heading flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-indigo-600" />
                    Your Weekly Schedule
                  </h2>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gradient">{schedule.totalHours}h</div>
                    <div className="text-xs text-muted-foreground">Total Hours</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {schedule.schedule.map((day) => (
                    <div
                      key={day.day}
                      className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700"
                      data-testid={`schedule-day-${day.day.toLowerCase()}`}
                    >
                      <h3 className="font-semibold font-heading mb-3 text-lg">{day.day}</h3>
                      <div className="space-y-2">
                        {day.slots.map((slot, index) => {
                          const taskKey = `${day.day}-${index}`;
                          const isCompleted = completedTasks[taskKey];
                          
                          return (
                            <div
                              key={index}
                              data-testid={`time-slot-${day.day.toLowerCase()}-${index}`}
                              className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                                isCompleted
                                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800'
                                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              <button
                                onClick={() => toggleTaskCompletion(day.day, index)}
                                data-testid={`toggle-task-${day.day.toLowerCase()}-${index}`}
                                className="flex-shrink-0"
                              >
                                {isCompleted ? (
                                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                                ) : (
                                  <Circle className="w-5 h-5 text-slate-400" />
                                )}
                              </button>
                              <div className="flex-1">
                                <div className={`font-medium ${
                                  isCompleted ? 'line-through text-muted-foreground' : ''
                                }`}>
                                  {slot.subject}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {slot.startTime} - {slot.endTime} ({slot.duration}h)
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default StudyPlanner;
