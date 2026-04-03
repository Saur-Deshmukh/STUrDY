import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check } from 'lucide-react';
import { Horizon } from './Horizon';

interface Task {
  id: string;
  text: string;
  completed: boolean;
}

export function StickyNoteWidget() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', text: 'Complete IELTS writing practice', completed: false },
    { id: '2', text: 'Review SOP draft', completed: false },
    { id: '3', text: 'Upload transcripts', completed: false },
  ]);

  const toggleTask = (id: string) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const incompleteTasks = tasks.filter(t => !t.completed);
  const allComplete = incompleteTasks.length === 0;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isExpanded ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0, rotate: 3 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.8, opacity: 0, rotate: 3 }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            className="bg-[#FFF2A8] shadow-xl rounded-lg p-6 w-80"
            style={{
              boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
              background: 'linear-gradient(135deg, #FFF2A8 0%, #FFE680 100%)',
            }}
          >
            {/* Folded corner */}
            <div className="absolute top-0 right-0 w-8 h-8 bg-[#FFD54A] rounded-bl-lg" 
                 style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 0)' }} 
            />
            
            {/* Close button */}
            <button
              onClick={() => setIsExpanded(false)}
              className="absolute top-2 right-2 p-1 hover:bg-white/30 rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-foreground" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">📝</span>
              <h3 className="font-semibold text-lg text-foreground">Today ({incompleteTasks.length})</h3>
            </div>

            {/* Tasks */}
            <div className="space-y-3 mb-4">
              {tasks.map((task) => (
                <motion.div
                  key={task.id}
                  className="flex items-start gap-3"
                  animate={{
                    opacity: task.completed ? 0.5 : 1,
                    y: task.completed ? 2 : 0,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <button
                    onClick={() => toggleTask(task.id)}
                    className="mt-0.5 w-5 h-5 border-2 border-foreground rounded flex items-center justify-center hover:bg-white/30 transition-colors flex-shrink-0"
                  >
                    {task.completed && (
                      <motion.div
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <Check className="w-4 h-4 text-success-green" strokeWidth={3} />
                      </motion.div>
                    )}
                  </button>
                  <span
                    className={`text-sm text-foreground ${
                      task.completed ? 'line-through' : ''
                    }`}
                  >
                    {task.text}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Mascot message */}
            {allComplete && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 p-3 bg-white/40 rounded-lg"
              >
                <Horizon state="happy" size="sm" />
                <p className="text-xs text-foreground">
                  Nice! All tasks done. Horizon gives a thumbs-up! 🦕👍
                </p>
              </motion.div>
            )}

            {tasks.length === 0 && (
              <div className="flex items-center gap-2 p-3 bg-white/40 rounded-lg">
                <Horizon state="neutral" size="sm" />
                <p className="text-xs text-foreground">
                  Nothing for today — Horizon is napping. Want me to plan a lite session?
                </p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.button
            initial={{ scale: 0, rotate: 10 }}
            animate={{ scale: 1, rotate: 3 }}
            exit={{ scale: 0, rotate: 10 }}
            whileHover={{ scale: 1.05, rotate: 0 }}
            onClick={() => setIsExpanded(true)}
            className="bg-[#FFF2A8] shadow-lg rounded-lg px-4 py-3 flex items-center gap-2"
            style={{
              boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
            }}
          >
            <span className="text-lg">📝</span>
            <span className="font-medium text-sm text-foreground">
              Today ({incompleteTasks.length})
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
