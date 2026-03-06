/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { AuditForm } from './components/AuditForm';
import { AuditResults } from './components/AuditResults';
import { ContentTools } from './components/ContentTools';
import { AuditResult } from './types';
import { motion } from 'motion/react';
import { Sparkles, Terminal } from 'lucide-react';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [isLoading, setIsLoading] = useState(false);
  const [isToolLoading, setIsToolLoading] = useState(false);
  const [results, setResults] = useState<AuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentContext, setCurrentContext] = useState<{ content: string; keywords: string; audience: string } | null>(null);
  const [generatedContent, setGeneratedContent] = useState<{ type: 'schema' | 'snippet' | 'meta' | null; content: string } | null>(null);

  const handleAudit = async (data: { url: string; keywords: string; audience: string }) => {
    setIsLoading(true);
    setError(null);
    setResults(null);
    setGeneratedContent(null);

    try {
      // 1. Fetch URL Content via our backend proxy
      const fetchResponse = await fetch('/api/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: data.url }),
      });

      if (!fetchResponse.ok) {
        const errData = await fetchResponse.json();
        throw new Error(errData.error || 'Failed to fetch URL content');
      }

      const contentData = await fetchResponse.json();
      const pageContent = `
        Title: ${contentData.title}
        Meta Description: ${contentData.metaDescription}
        H1s: ${contentData.headings.h1.join(', ')}
        H2s: ${contentData.headings.h2.join(', ')}
        Body Content (Truncated): ${contentData.content}
      `;

      setCurrentContext({
        content: pageContent,
        keywords: data.keywords,
        audience: data.audience
      });

      // 2. Analyze with Gemini
      const prompt = `
        Target Topic / Keywords: ${data.keywords}
        Target Audience: ${data.audience}

        Webpage Content:
        """
        ${pageContent}
        """

        Based on the content provided above, please generate the following:

        Part 1: The Omni-Search Audit
        SEO Audit: Evaluate heading structures (H1/H2/H3), keyword density, meta-data alignment, and readability.
        AEO Audit: Evaluate the presence of concise answers (40-50 words), conversational tone, 'W' questions, and readiness for FAQ/HowTo schema.
        AIO Audit: Evaluate Information Gain, E-E-A-T signals, semantic entity usage, and LLM parsability.

        Part 2: The Full Optimization Procedure
        Provide a sequential, step-by-step playbook.

        CRITICAL: You must output your analysis strictly in the following JSON format. Do not include markdown formatting or code blocks. Just the raw JSON.

        {
          "seo_audit": { 
            "score": number (0-100), 
            "findings": ["finding 1", "finding 2"], 
            "missing": ["missing item 1", "missing item 2"] 
          },
          "aeo_audit": { 
            "score": number (0-100), 
            "findings": ["finding 1", "finding 2"], 
            "missing": ["missing item 1", "missing item 2"] 
          },
          "aio_audit": { 
            "score": number (0-100), 
            "findings": ["finding 1", "finding 2"], 
            "missing": ["missing item 1", "missing item 2"] 
          },
          "sop": [ 
            { "step": "Step Title", "action": "Specific action to take", "example": "Example of the fix" } 
          ]
        }
      `;

      // Using gemini-3.1-pro-preview as it is the recommended model for complex text tasks
      const result = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          temperature: 0.2, // Analytical and precise
        }
      });

      const responseText = result.text;
      if (!responseText) throw new Error("No response from AI");
      
      // Clean up potential markdown code blocks if the model ignores instructions
      const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      
      const auditData: AuditResult = JSON.parse(cleanJson);
      setResults(auditData);

    } catch (err: any) {
      console.error("Audit failed:", err);
      setError(err.message || "An unexpected error occurred during the audit.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateSchema = async () => {
    if (!currentContext) return;
    setIsToolLoading(true);
    try {
      const prompt = `
        Based on the following content, generate a valid JSON-LD FAQPage schema.
        Extract relevant questions and answers from the text.
        Output ONLY the JSON code, no markdown.

        Content:
        ${currentContext.content}
      `;
      const result = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
      });
      setGeneratedContent({ type: 'schema', content: result.text || '' });
    } catch (e) {
      console.error(e);
    } finally {
      setIsToolLoading(false);
    }
  };

  const handleOptimizeSnippet = async () => {
    if (!currentContext) return;
    setIsToolLoading(true);
    try {
      const prompt = `
        Write a concise, direct answer (40-50 words) for the keyword: "${currentContext.keywords}".
        This snippet should be optimized for Google's Featured Snippet and Voice Search.
        Use a conversational but authoritative tone.
        Start with the keyword or subject directly.
        
        Context from page:
        ${currentContext.content}
      `;
      const result = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
      });
      setGeneratedContent({ type: 'snippet', content: result.text || '' });
    } catch (e) {
      console.error(e);
    } finally {
      setIsToolLoading(false);
    }
  };

  const handleGenerateMeta = async () => {
    if (!currentContext) return;
    setIsToolLoading(true);
    try {
      const prompt = `
        Generate 3 variations of optimized Title Tags and Meta Descriptions for the following content.
        Target Keyword: ${currentContext.keywords}
        Target Audience: ${currentContext.audience}
        
        Format:
        Option 1:
        Title: ...
        Desc: ...

        Option 2:
        ...
      `;
      const result = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
      });
      setGeneratedContent({ type: 'meta', content: result.text || '' });
    } catch (e) {
      console.error(e);
    } finally {
      setIsToolLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 font-sans selection:bg-emerald-500/30">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white">
              <Terminal className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">Omni-Search Audit</span>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-zinc-500">
            <span className="flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              Powered by Gemini 1.5 Pro
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4 tracking-tight"
          >
            Dominate Search in the <span className="text-emerald-500">AI Era</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto"
          >
            Analyze your content for SEO, Answer Engines (AEO), and AI Overviews (AIO).
            Get a brutal audit and a step-by-step optimization playbook.
          </motion.p>
        </div>

        <div className="mb-16">
          <AuditForm onSubmit={handleAudit} isLoading={isLoading} />
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-2xl mx-auto mb-12 p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-600 dark:text-rose-400 text-center"
          >
            {error}
          </motion.div>
        )}

        {results && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <AuditResults results={results} />
            
            <ContentTools 
              onGenerateSchema={handleGenerateSchema}
              onOptimizeSnippet={handleOptimizeSnippet}
              onGenerateMeta={handleGenerateMeta}
              isLoading={isToolLoading}
              generatedContent={generatedContent}
            />
          </motion.div>
        )}
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800 mt-24 py-12 bg-white dark:bg-zinc-900">
        <div className="max-w-7xl mx-auto px-6 text-center text-zinc-500 dark:text-zinc-400 text-sm">
          <p>&copy; {new Date().getFullYear()} Omni-Search Audit Tool. Built with Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
}

