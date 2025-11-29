'use client';

import { useState } from 'react';
import { Send, Bot, Sparkles, Brain, Zap, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

type ModelId = 'gpt' | 'gemini' | 'claude' | 'deepseek';

interface ModelConfig {
  id: ModelId;
  name: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

const MODELS: ModelConfig[] = [
  {
    id: 'gpt',
    name: 'GPT-4',
    icon: <Sparkles className="w-5 h-5" />,
    color: 'bg-green-500',
    description: 'OpenAI',
  },
  {
    id: 'gemini',
    name: 'Gemini 3 Pro',
    icon: <Bot className="w-5 h-5" />,
    color: 'bg-blue-500',
    description: 'Google',
  },
  {
    id: 'claude',
    name: 'Claude 3.5',
    icon: <Brain className="w-5 h-5" />,
    color: 'bg-orange-500',
    description: 'Anthropic',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek V3',
    icon: <Zap className="w-5 h-5" />,
    color: 'bg-purple-500',
    description: 'DeepSeek',
  },
];

interface ChatResponse {
  modelId: ModelId;
  content: string;
  status: 'idle' | 'loading' | 'success' | 'error';
  error?: string;
}

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [selectedModels, setSelectedModels] = useState<Set<ModelId>>(new Set(['gpt', 'gemini', 'claude', 'deepseek']));
  const [responses, setResponses] = useState<Record<ModelId, ChatResponse>>({
    gpt: { modelId: 'gpt', content: '', status: 'idle' },
    gemini: { modelId: 'gemini', content: '', status: 'idle' },
    claude: { modelId: 'claude', content: '', status: 'idle' },
    deepseek: { modelId: 'deepseek', content: '', status: 'idle' },
  });
  const [isGlobalLoading, setIsGlobalLoading] = useState(false);

  const toggleModel = (id: ModelId) => {
    const newSelected = new Set(selectedModels);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedModels(newSelected);
  };

  const handleSubmit = async () => {
    if (!prompt.trim() || selectedModels.size === 0) return;

    setIsGlobalLoading(true);

    // Reset responses for selected models
    const newResponses = { ...responses };
    selectedModels.forEach(id => {
      newResponses[id] = { modelId: id, content: '', status: 'loading' };
    });
    setResponses(newResponses);

    // Create promises for each selected model
    const promises = Array.from(selectedModels).map(async (modelId) => {
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, modelId }),
        });

        const data = await res.json();

        setResponses(prev => ({
          ...prev,
          [modelId]: {
            modelId,
            content: data.content || '',
            status: res.ok ? 'success' : 'error',
            error: !res.ok ? data.error || 'Failed to fetch' : undefined
          }
        }));
      } catch (error) {
        setResponses(prev => ({
          ...prev,
          [modelId]: {
            modelId,
            content: '',
            status: 'error',
            error: 'Network error'
          }
        }));
      }
    });

    await Promise.all(promises);
    setIsGlobalLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      {/* Left Navigation Panel */}
      <aside className="w-60 bg-slate-900/50 border-r border-slate-800 p-4 flex flex-col fixed left-0 top-0 bottom-0 overflow-y-auto">
        <div className="mb-6">
          <h1 className="text-xl font-extrabold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent tracking-tight mb-1">
            Chat Consolidator
          </h1>
          <p className="text-slate-400 text-xs">
            Compare AI models
          </p>
        </div>

        {/* Model Selection */}
        <div className="flex-grow">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Models
          </h2>
          <div className="space-y-2">
            {MODELS.map((model) => (
              <button
                key={model.id}
                onClick={() => toggleModel(model.id)}
                className={clsx(
                  "w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-300 border",
                  selectedModels.has(model.id)
                    ? "bg-slate-800 border-slate-600 shadow-lg"
                    : "bg-slate-900/50 border-slate-800 text-slate-500 hover:bg-slate-800 hover:text-slate-300"
                )}
              >
                <div className={clsx(
                  "p-1.5 rounded-md transition-colors flex-shrink-0",
                  selectedModels.has(model.id) ? model.color : "bg-slate-800"
                )}>
                  {model.icon}
                </div>
                <div className="text-left flex-grow min-w-0">
                  <div className="font-semibold text-xs truncate">{model.name}</div>
                  <div className="text-[10px] opacity-60">{model.description}</div>
                </div>
                {selectedModels.has(model.id) && (
                  <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-4 pt-4 border-t border-slate-800">
          <p className="text-[10px] text-slate-500">
            {selectedModels.size} model{selectedModels.size !== 1 ? 's' : ''} selected
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col ml-60">
        {/* Input Section */}
        <div className="border-b border-slate-800 bg-slate-900/30 p-6">
          <div className="max-w-5xl mx-auto space-y-4">
            {/* Text Input */}
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl opacity-20 group-hover:opacity-40 transition duration-500 blur"></div>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask anything... (e.g., 'Explain quantum computing in simple terms')"
                className="relative w-full bg-slate-950 text-slate-100 rounded-2xl p-6 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-y text-lg placeholder:text-slate-600 border border-slate-800"
              />
            </div>

            {/* Action Bar */}
            <div className="flex justify-end">
              <button
                onClick={handleSubmit}
                disabled={isGlobalLoading || !prompt.trim() || selectedModels.size === 0}
                className="group relative px-8 py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:cursor-not-allowed rounded-2xl font-bold text-white shadow-xl shadow-blue-600/20 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] flex items-center gap-3 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                {isGlobalLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    <span>Generate Responses</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Results - Vertical Layout */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-5xl mx-auto space-y-6">
            {Array.from(selectedModels).map((id) => {
              const model = MODELS.find(m => m.id === id)!;
              const response = responses[id];

              return (
                <div key={id} className="bg-slate-900/80 border border-slate-800 rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl hover:border-slate-700 transition-all duration-300">
                  {/* Card Header */}
                  <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex items-center gap-3">
                    <div className={clsx("p-2 rounded-xl", model.color, "bg-opacity-20 text-white")}>
                      {model.icon}
                    </div>
                    <h3 className="font-bold text-slate-200">{model.name}</h3>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 min-h-[200px] relative">
                    {response.status === 'loading' ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 space-y-4">
                        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                        <span className="text-sm animate-pulse">Thinking...</span>
                      </div>
                    ) : response.status === 'error' ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 p-6 text-center">
                        <AlertCircle className="w-10 h-10 mb-3 opacity-80" />
                        <p className="text-sm">{response.error}</p>
                      </div>
                    ) : response.status === 'success' ? (
                      <div className="prose prose-invert prose-sm max-w-none">
                        <div className="whitespace-pre-wrap text-slate-300 leading-relaxed">
                          {response.content}
                        </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-slate-700">
                        <span className="text-sm">Ready to generate</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
