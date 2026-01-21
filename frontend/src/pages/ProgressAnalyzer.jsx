import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Sparkles, Calendar, Award } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import StreakStatus from '../components/StreakStatus';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const ProgressAnalyzer = () => {
  const [progressData, setProgressData] = useState([]);
  const [aiSummary, setAiSummary] = useState(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  useEffect(() => {
    loadProgressData();
  }, []);

  const loadProgressData = () => {
    // Load completed tasks from localStorage
    const completedTasks = JSON.parse(localStorage.getItem('completedTasks') || '{}');
    
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const data = days.map((day) => {
      // Count completed tasks for each day
      const dayTasks = Object.keys(completedTasks).filter((key) => key.startsWith(day));
      return {
        day: day.slice(0, 3),
        completed: dayTasks.length,
        hours: dayTasks.length * 0.5, // Estimate 30min per task
      };
    });
    
    setProgressData(data);
  };

  const generateWeeklySummary = async () => {
    setIsLoadingSummary(true);
    
    const totalTasks = progressData.reduce((sum, day) => sum + day.completed, 0);
    const totalHours = progressData.reduce((sum, day) => sum + day.hours, 0);
    
    const prompt = `Generate a motivational weekly study summary for a student with the following stats:
- Total tasks completed: ${totalTasks}
- Total study hours: ${totalHours.toFixed(1)}
- Most productive day: ${progressData.reduce((max, day) => day.completed > max.completed ? day : max, progressData[0]).day}

Provide encouraging feedback and actionable tips for next week.`;

    try {
      const response = await axios.post(`${BACKEND_URL}/api/llm`, {
        prompt,
        context: 'weekly_summary',
      });
      
      setAiSummary(response.data);
      toast.success('Summary generated!');
    } catch (error) {
      console.error('Error generating summary:', error);
      toast.error('Failed to generate summary');
    } finally {
      setIsLoadingSummary(false);
    }
  };

  const totalCompleted = progressData.reduce((sum, day) => sum + day.completed, 0);
  const totalHours = progressData.reduce((sum, day) => sum + day.hours, 0);

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8" data-testid="progress-analyzer-page">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold font-heading tracking-tight mb-3">
              <span className="text-gradient">Progress Analyzer</span>
            </h1>
            <p className="text-muted-foreground text-lg">Track your progress and stay motivated</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between mb-2">
                <Award className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full font-medium">This Week</span>
              </div>
              <div className="text-3xl font-bold font-heading mb-1" data-testid="total-tasks-completed">{totalCompleted}</div>
              <div className="text-sm text-muted-foreground">Tasks Completed</div>
            </div>

            <div className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30 rounded-xl p-6 border border-violet-200 dark:border-violet-800">
              <div className="flex items-center justify-between mb-2">
                <Calendar className="w-8 h-8 text-violet-600 dark:text-violet-400" />
                <span className="text-xs px-2 py-1 bg-violet-100 dark:bg-violet-900 text-violet-600 dark:text-violet-400 rounded-full font-medium">Weekly</span>
              </div>
              <div className="text-3xl font-bold font-heading mb-1" data-testid="total-study-hours">{totalHours.toFixed(1)}h</div>
              <div className="text-sm text-muted-foreground">Study Hours</div>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/30 dark:to-red-950/30 rounded-xl p-6 border border-orange-200 dark:border-orange-800">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-8 h-8 text-orange-600 dark:text-orange-400" />
                <span className="text-xs px-2 py-1 bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-400 rounded-full font-medium">Avg/Day</span>
              </div>
              <div className="text-3xl font-bold font-heading mb-1" data-testid="average-daily-tasks">{(totalCompleted / 7).toFixed(1)}</div>
              <div className="text-sm text-muted-foreground">Tasks per Day</div>
            </div>
          </div>

          {/* Streak Status */}
          <div className="mb-8">
            <StreakStatus />
          </div>

          {/* Progress Chart */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-8 shadow-sm">
            <h2 className="text-2xl font-semibold font-heading mb-6 flex items-center gap-2">
              <BarChart className="w-6 h-6 text-indigo-600" />
              Weekly Progress
            </h2>
            
            <div className="h-80" data-testid="progress-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={progressData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-700" />
                  <XAxis 
                    dataKey="day" 
                    stroke="#64748b"
                    style={{ fontSize: '14px' }}
                  />
                  <YAxis 
                    stroke="#64748b"
                    style={{ fontSize: '14px' }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Bar 
                    dataKey="completed" 
                    fill="url(#colorGradient)" 
                    radius={[8, 8, 0, 0]}
                  />
                  <defs>
                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4f46e5" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Summary Section */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold font-heading flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-indigo-600" />
                AI Weekly Insights
              </h2>
              <button
                onClick={generateWeeklySummary}
                disabled={isLoadingSummary}
                data-testid="generate-summary-button"
                className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-6 py-2 rounded-lg hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition-all flex items-center gap-2 text-sm font-medium"
              >
                {isLoadingSummary ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Summary
                  </>
                )}
              </button>
            </div>

            {aiSummary ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-950/30 dark:to-violet-950/30 rounded-lg p-6 border border-indigo-200 dark:border-indigo-800"
                data-testid="ai-summary-content"
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{aiSummary.response}</p>
                <p className="text-xs text-muted-foreground mt-4">
                  {aiSummary.source === 'ollama' ? '✓ Generated by AI' : '⚡ Quick Insights'}
                </p>
              </motion.div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Click the button above to generate your personalized weekly insights</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ProgressAnalyzer;
