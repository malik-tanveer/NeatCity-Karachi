import { useEffect, useRef, useState } from 'react';
import { Bot, Check, Copy, Loader2, MapPin, Mic, Send, UserRound } from 'lucide-react';
import { Avatar, ErrorBanner, PageHeader } from '../../components/ui';
import { apiService, type ApiUser, type AssistantTurn } from '../../lib/api';
import { ROLE_TO_DISPLAY, extractApiError, formatDistrictLabel } from '../../lib/domain';

type SpeechRecognitionResultLike = {
  isFinal: boolean;
  0: { transcript: string };
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { resultIndex: number; results: ArrayLike<SpeechRecognitionResultLike> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const ROLE_QUICK_PROMPTS: Record<ApiUser['role'], string[]> = {
  admin: [
    'Give me a complete city-wide complaint report.',
    'Which district has the most complaints?',
    'Are there any escalated or manual fallback reports?',
    'Summarize active tasks and resolution rate.',
  ],
  team_leader: [
    'Summarize my district complaints and tasks.',
    'Which tasks need verification right now?',
    'How can I improve waste response in my district?',
    'What is my profile summary?',
  ],
  staff: [
    'Show my assigned tasks.',
    'How do I upload before/after cleaning evidence?',
    'Tips for safe waste handling and sorting?',
    'What is my profile summary?',
  ],
  citizen: [
    'Show the status of my latest complaints.',
    'Do I have any unread notifications?',
    'How should I separate recyclable plastic and organic waste?',
    'Hi! What can you help me with?',
  ],
};

export function PersonalAssistantPage({ user }: { user: ApiUser }) {
  const [messages, setMessages] = useState<AssistantTurn[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [listening, setListening] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const speechRecognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => () => speechRecognitionRef.current?.abort(), []);

  const copyMessage = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    window.setTimeout(() => setCopiedIndex((current) => (current === index ? null : current)), 1600);
  };

  const toggleVoiceInput = () => {
    if (listening) {
      speechRecognitionRef.current?.stop();
      return;
    }

    const speechWindow = window as typeof window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setError('Voice input is not supported in this browser. Please type your message instead.');
      return;
    }

    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = navigator.language || 'en-US';
    recognition.onresult = (event) => {
      let transcript = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        if (event.results[index].isFinal) transcript += event.results[index][0].transcript;
      }
      if (transcript.trim()) {
        setDraft((current) => `${current}${current ? ' ' : ''}${transcript.trim()}`);
      }
    };
    recognition.onerror = (event) => {
      setListening(false);
      setError(event.error === 'not-allowed' ? 'Microphone access was denied.' : 'Voice input could not be started. Please try again.');
    };
    recognition.onend = () => setListening(false);
    speechRecognitionRef.current = recognition;
    setError('');
    setListening(true);
    recognition.start();
  };

  const sendMessage = async (text: string) => {
    const message = text.trim();
    if (!message || busy) return;
    setDraft('');
    setError('');
    const next = [...messages, { role: 'user' as const, content: message }];
    setMessages(next);
    setBusy(true);
    try {
      const response = await apiService.askPersonalAssistant(message, messages.slice(-12));
      setMessages([...next, { role: 'assistant', content: response.answer }]);
      requestAnimationFrame(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }));
    } catch (issue) {
      setError(extractApiError(issue));
    } finally {
      setBusy(false);
    }
  };

  const send = (event: React.FormEvent) => {
    event.preventDefault();
    void sendMessage(draft);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader
        eyebrow={user.role === 'admin' ? 'Admin Reports & AI Assistant' : 'NeatCity Smart Assistant'}
        title={user.role === 'admin' ? `Welcome, ${user.name} — Admin AI Assistant` : `Welcome, ${user.name} — Your Personal Assistant`}
        description={
          user.role === 'admin'
            ? 'Ask for live city-wide reports, district summaries, escalations, manual fallback messages, or chat naturally about operations.'
            : 'Chat naturally about recycling, Karachi cleanliness, your profile, complaints, tasks, and notifications.'
        }
      />

      {/* Active User Context Bar */}
      <div className="nc-card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} photoPath={user.photo_path} size="md" />
          <div className="text-xs">
            <div className="font-bold text-navy-900">{user.name}</div>
            <div className="flex flex-wrap items-center gap-2 text-slate-500">
              <span>{ROLE_TO_DISPLAY[user.role]}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-emerald-600" />
                {formatDistrictLabel(user.district)}{user.area ? ` (${user.area})` : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      <section className="nc-card overflow-hidden">
        <div ref={listRef} aria-live="polite" className="max-h-[55vh] min-h-80 space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.length === 0 && (
            <div className="mx-auto flex min-h-64 max-w-lg flex-col items-center justify-center text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                <Bot className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-display text-lg font-bold text-navy-900">Ask about your NeatCity records</h2>
              <p className="mt-1 text-xs text-slate-500">
                Responses use only your verified account profile, complaints, and notifications.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {ROLE_QUICK_PROMPTS[user.role].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((item, index) => (
            <div key={`${item.role}-${index}`} className={`flex gap-3 ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {item.role === 'assistant' && (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                  <Bot className="h-4 w-4" />
                </span>
              )}
              <div className="relative max-w-[85%]">
                <p
                  className={`whitespace-pre-wrap rounded-2xl px-4 py-3 pb-9 text-sm leading-relaxed ${
                    item.role === 'user' ? 'bg-navy-900 text-white' : 'bg-slate-50 text-slate-800 ring-1 ring-slate-200/80'
                  }`}
                >
                  {item.content}
                </p>
                <button
                  type="button"
                  onClick={() => void copyMessage(item.content, index)}
                  className={`absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] ${
                    item.role === 'user' ? 'text-slate-300 hover:bg-white/10 hover:text-white' : 'text-slate-500 hover:bg-slate-200'
                  }`}
                  aria-label="Copy message"
                >
                  {copiedIndex === index ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedIndex === index ? 'Copied' : 'Copy'}
                </button>
              </div>
              {item.role === 'user' && (
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sky-50 text-civic-700 ring-1 ring-sky-200">
                  <UserRound className="h-4 w-4" />
                </span>
              )}
            </div>
          ))}
          {busy && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" /> Checking your records…
            </div>
          )}
          {error && <ErrorBanner message={error} />}
        </div>
        <form onSubmit={send} className="flex items-end gap-2 border-t border-slate-100 p-3 sm:p-4">
          <label className="sr-only" htmlFor="assistant-message">Ask about your NeatCity account</label>
          <textarea
            id="assistant-message"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(draft);
              }
            }}
            maxLength={2000}
            rows={2}
            placeholder="Ask about your profile, complaints, or notifications…"
            className="nc-input resize-none"
          />
          <button
            type="button"
            onClick={toggleVoiceInput}
            disabled={busy}
            className={`nc-btn-secondary h-11 shrink-0 px-3 ${listening ? 'text-red-600' : ''}`}
            aria-label={listening ? 'Stop voice input' : 'Start voice input'}
            title={listening ? 'Stop voice input' : 'Speak your message'}
          >
            <Mic className={`h-4 w-4 ${listening ? 'animate-pulse' : ''}`} />
          </button>
          <button type="submit" disabled={busy || !draft.trim()} className="nc-btn-primary h-11 shrink-0 px-4" aria-label="Send message">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </section>
    </div>
  );
}
