import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CalendarCheck, TrendingUp, FileText, Sparkles, Target, BookOpen } from 'lucide-react';
import StreakStatus from '../components/StreakStatus';

const Dashboard = () => {
  const features = [
    {
      icon: CalendarCheck,
      title: 'Study Planner',
      description: 'Generate AI-powered weekly timetables based on your subjects and priorities',
      path: '/planner',
      gradient: 'from-blue-500 to-cyan-500',
      testId: 'dashboard-study-planner-card',
    },
    {
      icon: TrendingUp,
      title: 'Progress Analyzer',
      description: 'Track your study streaks, visualize progress, and get AI-powered insights',
      path: '/progress',
      gradient: 'from-purple-500 to-pink-500',
      testId: 'dashboard-progress-card',
    },
    {
      icon: FileText,
      title: 'Notes Summarizer',
      description: 'Convert long notes into concise bullet points with AI assistance',
      path: '/summarizer',
      gradient: 'from-orange-500 to-red-500',
      testId: 'dashboard-summarizer-card',
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8" data-testid="dashboard-page">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-950/30 rounded-full mb-6">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">AI-Powered Learning</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold font-heading tracking-tight mb-6">
            Your Personal{' '}
            <span className="text-gradient">AI Study Companion</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Smart tools for everyday student life in Bharat. Plan, track, and excel in your studies with AI assistance.
          </p>
        </motion.div>

        {/* Streak Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 max-w-2xl mx-auto"
        >
          <StreakStatus />
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Link
                key={feature.path}
                to={feature.path}
                data-testid={feature.testId}
              >
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  whileHover={{ y: -8, transition: { duration: 0.2 } }}
                  className="group relative bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-xl hover:border-indigo-200 dark:hover:border-indigo-800 transition-all cursor-pointer overflow-hidden h-full"
                >
                  {/* Background Gradient on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 transition-opacity duration-300" />
                  
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-semibold font-heading mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {feature.title}
                  </h3>
                  
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {feature.description}
                  </p>

                  <div className="mt-4 flex items-center text-indigo-600 dark:text-indigo-400 text-sm font-medium">
                    <span>Get Started</span>
                    <svg className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </motion.div>
              </Link>
            );
          })}
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
        >
          <div className="bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-950/30 dark:to-violet-950/30 rounded-xl p-6 border border-indigo-100 dark:border-indigo-900">
            <Target className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mb-3" />
            <div className="text-2xl font-bold font-heading mb-1">Cost-Free</div>
            <p className="text-sm text-muted-foreground">100% free AI tools for all students</p>
          </div>
          
          <div className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30 rounded-xl p-6 border border-violet-100 dark:border-violet-900">
            <Sparkles className="w-8 h-8 text-violet-600 dark:text-violet-400 mb-3" />
            <div className="text-2xl font-bold font-heading mb-1">Offline Ready</div>
            <p className="text-sm text-muted-foreground">Works without internet connection</p>
          </div>
          
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 rounded-xl p-6 border border-blue-100 dark:border-blue-900">
            <BookOpen className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-3" />
            <div className="text-2xl font-bold font-heading mb-1">Bharat-First</div>
            <p className="text-sm text-muted-foreground">Built for Indian students</p>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center py-8 border-t border-slate-200 dark:border-slate-800"
        >
          <p className="text-muted-foreground text-sm">
            Built for Bharat 🇮🇳 | Empowering students with AI
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
