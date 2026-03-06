import { useState } from 'react';
import { motion } from 'motion/react';
import { Code, Mic, Tag, Copy, Check } from 'lucide-react';

interface ContentToolsProps {
  onGenerateSchema: () => void;
  onOptimizeSnippet: () => void;
  onGenerateMeta: () => void;
  isLoading: boolean;
  generatedContent: {
    type: 'schema' | 'snippet' | 'meta' | null;
    content: string;
  } | null;
}

export function ContentTools({ 
  onGenerateSchema, 
  onOptimizeSnippet, 
  onGenerateMeta, 
  isLoading,
  generatedContent 
}: ContentToolsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (generatedContent?.content) {
      navigator.clipboard.writeText(generatedContent.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="mt-12 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden"
    >
      <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/50">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Content Action Tools</h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Instantly generate optimized assets to improve your ranking
        </p>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <button
            onClick={onGenerateSchema}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all disabled:opacity-50"
          >
            <Code className="w-5 h-5 text-blue-500" />
            <span className="font-medium">Generate FAQ Schema</span>
          </button>
          
          <button
            onClick={onOptimizeSnippet}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all disabled:opacity-50"
          >
            <Mic className="w-5 h-5 text-purple-500" />
            <span className="font-medium">Voice Snippet Optimizer</span>
          </button>
          
          <button
            onClick={onGenerateMeta}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 p-4 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all disabled:opacity-50"
          >
            <Tag className="w-5 h-5 text-orange-500" />
            <span className="font-medium">Meta Tag Perfector</span>
          </button>
        </div>

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12 text-zinc-500">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p>Generating optimized content...</p>
          </div>
        )}

        {generatedContent && !isLoading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800"
          >
            <div className="flex items-center justify-between px-4 py-3 bg-zinc-800/50 border-b border-zinc-800">
              <span className="text-xs font-mono text-zinc-400 uppercase">
                {generatedContent.type === 'schema' ? 'JSON-LD Schema' : 
                 generatedContent.type === 'snippet' ? 'Optimized Answer Snippet' : 
                 'Meta Tags'}
              </span>
              <button
                onClick={handleCopy}
                className="text-zinc-400 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-medium"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Code
                  </>
                )}
              </button>
            </div>
            <div className="p-4 overflow-x-auto">
              <pre className="text-sm font-mono text-zinc-300 whitespace-pre-wrap">
                {generatedContent.content}
              </pre>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
