"use client";

import { useState } from "react";
import { MessageSquare, X } from "lucide-react";

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed right-6 bottom-6 z-50">
      {open ? (
        <div className="flex h-96 w-80 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
            <span className="text-sm font-semibold">AutoCare Assistant</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
              className="rounded p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 text-sm text-slate-600">
            <p className="rounded-lg bg-slate-100 p-3">
              Hi! I&apos;m the AutoCare Assistant. Once configured, I can help
              you book service slots, check job card status, and answer
              workshop questions.
            </p>
          </div>
          <div className="border-t border-slate-200 p-3">
            <input
              type="text"
              disabled
              placeholder="Chatbot setup pending..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500"
            />
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AutoCare Assistant"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition hover:bg-blue-500"
        >
          <MessageSquare className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

