'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Mic, Bot, User, Loader2, Minimize2, Maximize2 } from 'lucide-react';
import { chatWithAI } from '@/lib/gemini';
import { useAppStore } from '@/store/useAppStore';
import { nanoid } from 'nanoid';

export function AIChatWidget() {
  const { isChatOpen, setChatOpen, chatMessages, addChatMessage } = useAppStore();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = { id: nanoid(), role: 'user' as const, content: input, timestamp: new Date() };
    addChatMessage(userMsg);
    setInput('');
    setIsLoading(true);

    try {
      const history = chatMessages.map(m => ({ role: m.role, content: m.content }));
      const response = await chatWithAI(history, input);
      addChatMessage({ id: nanoid(), role: 'assistant', content: response, timestamp: new Date() });
    } catch {
      addChatMessage({
        id: nanoid(),
        role: 'assistant',
        content: '⚡ Connection interrupted. Please check your API key configuration. I\'m ARIA, your THE JOURNEY travel companion — ready to help plan your perfect journey!',
        timestamp: new Date(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const QUICK_PROMPTS = [
    '🗺️ Plan a budget trip',
    '🌸 Best spring destinations',
    '🔒 Solo travel safety tips',
    '🍜 Local food recommendations',
  ];

  return (
    <>
      {/* Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setChatOpen(!isChatOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center shadow-neon-cyan"
      >
        <AnimatePresence mode="wait">
          {isChatOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="w-6 h-6 text-black" />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} className="relative">
              <MessageSquare className="w-6 h-6 text-black" />
              {chatMessages.length === 0 && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full animate-pulse" />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`fixed bottom-24 right-6 z-50 w-96 glass-strong border border-white/10 rounded-2xl overflow-hidden shadow-luxury flex flex-col ${isMinimized ? 'h-16' : 'h-[520px]'} transition-all duration-300`}
          >
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-white/5 bg-gradient-to-r from-cyan-500/10 to-violet-500/10">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-black" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#050A15]" />
              </div>
              <div>
                <div className="display-font text-sm font-bold text-white">ARIA</div>
                <div className="text-xs text-cyan-400">THE JOURNEY · Online</div>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <button
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white"
                >
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
                  {chatMessages.length === 0 && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-4">
                      <div className="text-4xl mb-3">🌍</div>
                      <div className="text-white font-bold mb-1">Hello! I'm ARIA</div>
                      <div className="text-white/50 text-sm mb-4">Your AI travel companion. Ask me anything about travel!</div>
                      <div className="grid grid-cols-2 gap-2">
                        {QUICK_PROMPTS.map((p) => (
                          <button
                            key={p}
                            onClick={() => setInput(p.replace(/^[^\s]+\s/, ''))}
                            className="text-xs p-2 glass border border-white/10 rounded-xl text-white/60 hover:text-cyan-400 hover:border-cyan-400/30 transition-all text-left"
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {chatMessages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                    >
                      <div className={`w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center ${
                        msg.role === 'user'
                          ? 'bg-cyan-500/20 border border-cyan-500/30'
                          : 'bg-gradient-to-br from-cyan-400 to-violet-600'
                      }`}>
                        {msg.role === 'user'
                          ? <User className="w-4 h-4 text-cyan-400" />
                          : <Bot className="w-4 h-4 text-black" />
                        }
                      </div>
                      <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-cyan-500/20 border border-cyan-500/20 text-white rounded-tr-sm'
                          : 'glass border border-white/10 text-white/80 rounded-tl-sm'
                      }`}>
                        {msg.content}
                      </div>
                    </motion.div>
                  ))}

                  {isLoading && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-black" />
                      </div>
                      <div className="glass border border-white/10 rounded-2xl rounded-tl-sm px-4 py-3">
                        <div className="flex gap-1">
                          {[0, 1, 2].map(i => (
                            <motion.div
                              key={i}
                              animate={{ y: [0, -4, 0] }}
                              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }}
                              className="w-1.5 h-1.5 bg-cyan-400 rounded-full"
                            />
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <div className="p-3 border-t border-white/5">
                  <div className="flex items-center gap-2 glass border border-white/10 rounded-xl px-3 py-2">
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                      placeholder="Ask ARIA anything..."
                      className="flex-1 bg-transparent text-white text-sm placeholder-white/30 focus:outline-none"
                    />
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={sendMessage}
                      disabled={isLoading || !input.trim()}
                      className="p-1.5 text-cyan-400 hover:text-cyan-300 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </motion.button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
