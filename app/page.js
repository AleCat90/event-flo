'use client';

import ChatInterface from './components/ChatInterface';

export default function Home() {
  return (
    <main className="min-h-screen bg-sunrise px-6 py-12">
      <div className="max-w-3xl mx-auto grid grid-cols-1 gap-8 items-center">
        
        {/* CONTENT: centered single-column */}
        <section className="text-center">
          <h1 className="text-5xl font-black mb-6 bg-gradient-to-r from-orange-600 via-fuchsia-600 to-indigo-600 bg-clip-text text-transparent">
            Event-Flo
          </h1>

          <p className="text-xl text-stone-700 mb-4">
            An AI-powered assistant for modern event planning.
          </p>

          <p className="text-stone-600 mb-6">
            Event-Flo uses conversational input and Algolia-powered search
            to transform messy inquiries into structured, searchable data.
          </p>

          <ul className="space-y-3 text-stone-700">
            <li>✨ Capture inquiries through chat</li>
            <li>⚡ Instantly search & filter events</li>
            <li>📊 Prioritize work without manual sorting</li>
          </ul>

          <div className="mt-8 flex justify-center">
              <a
              href="/dashboard"
              className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 via-fuchsia-500 to-indigo-500 text-white font-bold shadow-lg"
            >
              View Planner Dashboard →
            </a>
          </div>
        </section>

        {/* RIGHT: CHAT */}
        <section className="bg-white/80 backdrop-blur rounded-3xl shadow-xl border-2 border-orange-200 p-6 mx-auto w-full max-w-md">
          <ChatInterface />
        </section>

      </div>
    </main>
  );
}
