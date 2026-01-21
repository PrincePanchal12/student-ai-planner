import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Sparkles, Send } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Summarizer = () => {
  const [text, setText] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const summarizeText = async () => {
    if (text.trim().length < 50) {
      toast.error('Please enter at least 50 characters to summarize');
      return;
    }

    const userMessage = { role: 'user', content: text };
    setMessages([...messages, userMessage]);
    setText('');
    setIsLoading(true);

    try {
      const response = await axios.post(`${BACKEND_URL}/api/summarize`, {
        text: text.trim(),
      });

      const aiMessage = {
        role: 'assistant',
        content: response.data.summary,
        source: response.data.source,
      };

      setMessages((prev) => [...prev, aiMessage]);
      toast.success('Summary generated!');
    } catch (error) {
      console.error('Summarization error:', error);
      toast.error(error.response?.data?.detail || 'Failed to generate summary');
      
      // Remove the user message if the request failed
      setMessages(messages);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setText('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8" data-testid="summarizer-page">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold font-heading tracking-tight mb-3">
              <span className="text-gradient">Notes Summarizer</span>
            </h1>
            <p className="text-muted-foreground text-lg">Convert lengthy notes into concise bullet points</p>
          </div>

          {/* Chat Interface */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden">
            {/* Messages Area */}
            <div className="h-[500px] overflow-y-auto p-6 space-y-6" data-testid="summarizer-messages">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-950/30 dark:to-violet-950/30 flex items-center justify-center mb-4">
                    <FileText className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h3 className="text-xl font-semibold font-heading mb-2">Paste Your Notes</h3>
                  <p className="text-muted-foreground max-w-md">
                    Paste your lecture notes, articles, or any text below, and I'll create a clear, organized summary for you.
                  </p>
                </div>
              ) : (
                messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-4 ${
                        message.role === 'user'
                          ? 'bg-indigo-600 text-white rounded-br-none'
                          : 'bg-slate-100 dark:bg-slate-800 text-foreground rounded-bl-none'
                      }`}
                      data-testid={`summarizer-message-${message.role}`}
                    >
                      {message.role === 'user' ? (
                        <p className="text-sm leading-relaxed">{message.content}</p>
                      ) : (
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">Summary</span>
                          </div>
                          <div className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</div>
                          {message.source && (
                            <p className="text-xs mt-3 opacity-60">
                              {message.source === 'ollama' ? '✓ AI Generated' : '⚡ Quick Summary'}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))
              )}

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-bl-none p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                        <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                      </div>
                      <span className="text-sm text-muted-foreground">Summarizing your notes...</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Input Area */}
            <div className="border-t border-slate-200 dark:border-slate-800 p-4 bg-slate-50 dark:bg-slate-900/50">
              <div className="flex gap-2 mb-2">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste your notes here... (minimum 50 characters)"
                  data-testid="summarizer-input"
                  rows={3}
                  className="flex-1 px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-sm"
                  disabled={isLoading}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="text-xs text-muted-foreground">
                  {text.length} characters {text.length >= 50 ? '✓' : `(${50 - text.length} more needed)`}
                </div>
                <div className="flex gap-2">
                  {messages.length > 0 && (
                    <button
                      onClick={clearChat}
                      data-testid="clear-chat-button"
                      className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    onClick={summarizeText}
                    disabled={isLoading || text.trim().length < 50}
                    data-testid="summarize-button"
                    className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-lg hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 text-sm font-medium"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Summarizing...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Summarize
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Tips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg border border-indigo-200 dark:border-indigo-800"
          >
            <h3 className="font-semibold font-heading text-sm mb-2 text-indigo-900 dark:text-indigo-300">Tips for better summaries:</h3>
            <ul className="text-xs text-indigo-700 dark:text-indigo-400 space-y-1">
              <li>• Paste complete paragraphs or sections for better context</li>
              <li>• The longer and more detailed your notes, the better the summary</li>
              <li>• Works best with educational content, articles, and lecture notes</li>
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Summarizer;
