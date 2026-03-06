import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle, XCircle } from 'lucide-react';

interface ScoreCardProps {
  title: string;
  score: number;
  description: string;
  findings: string[];
  missing: string[];
  delay?: number;
}

export function ScoreCard({ title, score, description, findings, missing, delay = 0 }: ScoreCardProps) {
  const getScoreColor = (s: number) => {
    if (s >= 90) return 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5';
    if (s >= 70) return 'text-amber-500 border-amber-500/20 bg-amber-500/5';
    return 'text-rose-500 border-rose-500/20 bg-rose-500/5';
  };

  const getProgressColor = (s: number) => {
    if (s >= 90) return 'bg-emerald-500';
    if (s >= 70) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col h-full"
    >
      <div className="p-6 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">{description}</p>
          </div>
          <div className={`flex items-center justify-center w-12 h-12 rounded-full border ${getScoreColor(score)}`}>
            <span className="text-lg font-bold">{score}</span>
          </div>
        </div>
        
        <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 1, delay: delay + 0.2 }}
            className={`h-full ${getProgressColor(score)}`}
          />
        </div>
      </div>

      <div className="p-6 space-y-6 flex-grow">
        <div>
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Key Findings
          </h4>
          <ul className="space-y-2">
            {findings.map((item, i) => (
              <li key={i} className="text-sm text-zinc-600 dark:text-zinc-300 flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {missing.length > 0 && (
          <div>
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-rose-500" />
              Critical Gaps
            </h4>
            <ul className="space-y-2">
              {missing.map((item, i) => (
                <li key={i} className="text-sm text-zinc-600 dark:text-zinc-300 flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.div>
  );
}
