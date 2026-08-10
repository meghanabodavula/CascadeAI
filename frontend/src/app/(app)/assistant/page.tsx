"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Bot, User, Sparkles, RefreshCw, AlertTriangle, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui";
import { useCascadeStore } from "@/store/cascade.store";
import { API_BASE } from "@/lib/api";

interface Message {
  sender: "user" | "ai";
  text: string;
  timestamp: string;
}

// ==============================================================
// AI Assistant Page — Conversational Interface to Gemini AI
// Dynamic contextual responses, quick actions, markdown summaries
// ==============================================================

export default function AIAssistantPage() {
  const { pushToast } = useCascadeStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "ai",
      text: "Hello! I am **CascadeAI**, your emergency command assistant. You can ask me what is happening, what actions are recommended, or to explain the active hazard.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string) => {
    if (!text.trim() || sending) return;

    const userMsg: Message = {
      sender: "user",
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const token = localStorage.getItem("cascade_token") || "Viewer";
      const response = await fetch(`${API_BASE}/api/v1/assistant/ask?city=Vijayawada`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ query: text.trim() })
      });

      if (!response.ok) {
        throw new Error("AI request failed with status: " + response.status);
      }

      const payload = await response.json();
      
      const aiMsg: Message = {
        sender: "ai",
        text: payload.response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      pushToast(err.message, "error");
      const errMsg: Message = {
        sender: "ai",
        text: "**Error:** Failed to connect to Gemini AI. Check connection telemetry or active auth tokens.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setSending(false);
    }
  };

  const quickPrompts = [
    "What is happening?",
    "What should we do?",
    "Explain the flood."
  ];

  return (
    <div className="w-full min-h-screen py-8 px-6 space-y-8 bg-[#030712] font-sans flex flex-col justify-start overflow-y-auto animate-fade-in text-white">

      {/* PAGE HEADER */}
      <div className="border-b border-white/[0.08] pb-6">
        <h1 className="text-[32px] font-extrabold text-white tracking-tight leading-none flex items-center gap-3">
          <MessageSquare className="h-8 w-8 text-sky-400" /> AI Command Assistant
        </h1>
        <p className="text-[15px] text-slate-400 mt-1.5">
          Ask questions, summarize consequence reports, and evaluate emergency scenarios using Gemini AI.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch flex-grow min-h-[500px]">
        
        {/* LEFT COLUMN: CONVERSATION PANEL (8 COLS) */}
        <div className="col-span-12 lg:col-span-8 rounded-[32px] bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-5 shadow-2xl flex flex-col h-[520px] justify-between">
          
          {/* Messages Area */}
          <div className="flex-grow overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 max-w-[85%] ${
                  msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                }`}
              >
                {/* Avatar Icon */}
                <div className={`h-8 w-8 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                  msg.sender === "user"
                    ? "bg-sky-500/10 border-sky-400/20 text-sky-400"
                    : "bg-slate-950/70 border-white/[0.08] text-white"
                }`}>
                  {msg.sender === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4 text-sky-400" />}
                </div>

                {/* Message Bubble */}
                <div className="space-y-1">
                  <div className={`p-3.5 rounded-2xl text-xs leading-normal font-sans ${
                    msg.sender === "user"
                      ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold rounded-tr-none shadow-[0_0_15px_rgba(56,189,248,0.2)]"
                      : "bg-slate-950/60 border border-white/[0.05] text-slate-200 rounded-tl-none font-medium whitespace-pre-line"
                  }`}>
                    {/* Basic Markdown Parser for bold text */}
                    {msg.text.split("\n").map((line, lIdx) => (
                      <div key={lIdx}>
                        {line.split("**").map((chunk, cIdx) => 
                          cIdx % 2 === 1 ? <strong key={cIdx} className="text-white font-extrabold">{chunk}</strong> : chunk
                        )}
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] text-slate-500 block px-1 text-right font-mono">
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}
            
            {sending && (
              <div className="flex gap-3 mr-auto items-center">
                <div className="h-8 w-8 rounded-xl bg-slate-950/70 border border-white/[0.08] flex items-center justify-center flex-shrink-0">
                  <Bot className="h-4 w-4 text-sky-400" />
                </div>
                <div className="p-3.5 rounded-2xl text-xs bg-slate-950/40 border border-white/[0.04] text-slate-400 flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
                  Generating response...
                </div>
              </div>
            )}
            <div ref={scrollToBottom} />
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="pt-4 border-t border-white/[0.08] flex gap-2.5 items-center"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question or input a custom instruction..."
              className="flex-1 h-11 px-4 rounded-xl bg-slate-950/70 border border-white/[0.08] text-xs font-bold text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/50 transition-all"
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={sending || !input.trim()}
              className="h-11 px-5 rounded-xl font-bold bg-gradient-to-r from-sky-500 to-blue-600 shadow-[0_0_15px_rgba(56,189,248,0.25)] flex-shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>

        </div>

        {/* RIGHT COLUMN: QUICK PROMPTS & ACCORDION (4 COLS) */}
        <div className="col-span-12 lg:col-span-4 rounded-[32px] bg-gray-900/75 backdrop-blur-[24px] border border-white/[0.08] p-6 shadow-2xl flex flex-col justify-between space-y-5">
          
          <div className="space-y-4">
            <div className="border-b border-white/[0.08] pb-3 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-sky-400" />
              <h2 className="text-[20px] font-extrabold text-white">Suggested Inquiries</h2>
            </div>
            
            <p className="text-xs text-slate-400 leading-normal">
              Click any option below to evaluate active consequences or draft situational reports immediately.
            </p>

            <div className="space-y-2.5 pt-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={sending}
                  onClick={() => handleSend(prompt)}
                  className="w-full p-3 text-left rounded-xl bg-slate-950/70 border border-white/[0.08] hover:border-sky-400/40 text-xs font-extrabold hover:text-sky-400 flex items-center justify-between transition-all group"
                >
                  {prompt}
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-sky-400 transition-colors" />
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/[0.05] space-y-2.5 text-xs text-slate-400">
            <span className="text-[10px] font-bold text-slate-300 block uppercase tracking-wider">Active Context Engine</span>
            <p className="leading-normal">
              Queries are mapped directly against active city parameters, live weather sensors, and AI prediction confidence grids.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
