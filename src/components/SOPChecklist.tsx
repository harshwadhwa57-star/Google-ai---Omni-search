import { motion } from 'motion/react';
import { CheckSquare, Square, ArrowRight } from 'lucide-react';
import { useState } from 'react';

interface SOPStep {
  step: string;
  action: string;
  example: string;
}

interface SOPChecklistProps {
  steps: SOPStep[];
}

export function SOPChecklist({ steps }: SOPChecklistProps) {
  const [completed, setCompleted] = useState<number[]>([]);

  const toggleStep = (index: number) => {
    setCompleted(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden"
    >
      <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/50">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Optimization SOP</h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Step-by-step playbook to dominate search results
        </p>
      </div>

      <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {steps.map((step, index) => {
          const isCompleted = completed.includes(index);
          
          return (
            <div 
              key={index}
              className={`p-6 transition-colors ${
                isCompleted ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
              }`}
            >
              <div className="flex items-start gap-4">
                <button
                  onClick={() => toggleStep(index)}
                  className={`mt-1 flex-shrink-0 transition-colors ${
                    isCompleted ? 'text-emerald-500' : 'text-zinc-300 hover:text-zinc-400'
                  }`}
                >
                  {isCompleted ? (
                    <CheckSquare className="w-6 h-6" />
                  ) : (
                    <Square className="w-6 h-6" />
                  )}
                </button>
                
                <div className="flex-grow space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                      Step {index + 1}
                    </span>
                    <h4 className={`font-medium ${
                      isCompleted ? 'text-zinc-500 line-through' : 'text-zinc-900 dark:text-zinc-100'
                    }`}>
                      {step.step}
                    </h4>
                  </div>
                  
                  <p className="text-sm text-zinc-600 dark:text-zinc-300">
                    {step.action}
                  </p>
                  
                  {step.example && (
                    <div className="mt-3 p-3 bg-zinc-100 dark:bg-black/40 rounded-lg border border-zinc-200 dark:border-zinc-800">
                      <div className="flex items-center gap-2 text-xs font-semibold text-zinc-500 mb-1">
                        <ArrowRight className="w-3 h-3" />
                        EXAMPLE
                      </div>
                      <p className="text-sm font-mono text-zinc-700 dark:text-zinc-300">
                        {step.example}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
