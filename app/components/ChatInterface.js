'use client';

import { useState } from 'react';

const QUESTIONS = [
  {
    id: 'culture',
    text: "What type of celebration are you planning?\n(e.g., Indian Hindu wedding, Quinceañera, Traditional American, etc.)",
    field: 'culture',
    validate: (input) => {
      if (input.trim().length < 3) return "Please provide a celebration type (at least 3 characters)";
      return null;
    }
  },
  {
    id: 'events',
    text: "Will this be a single-day event or span multiple days?\nIf multiple, how many events? (e.g., '4 events over 5 days')",
    field: 'events',
    validate: (input) => {
      if (input.trim().length < 1) return "Please tell us about your event timeline";
      return null;
    }
  },
  {
    id: 'date',
    text: "When are you hoping to celebrate?\n(Specific date or timeframe like 'Summer 2026')",
    field: 'timeline',
    validate: (input) => {
      if (input.trim().length < 3) return "Please provide a date or timeframe";
      return null;
    }
  },
  {
    id: 'guests',
    text: "Approximately how many guests will you invite?",
    field: 'guestCount',
    validate: (input) => {
      const num = parseInt(input);
      if (isNaN(num)) return "Please enter a valid number";
      if (num < 1) return "Guest count must be at least 1";
      if (num > 10000) return "Please enter a realistic guest count (under 10,000)";
      return null;
    }
  },
  {
    id: 'location',
    text: "Where will your celebration take place?\n(City/region)",
    field: 'location',
    validate: (input) => {
      if (input.trim().length < 2) return "Please provide a location (at least 2 characters)";
      return null;
    }
  },
  {
    id: 'budget',
    text: "What's your estimated budget range?\n(e.g., '$50k-$75k' or 'Flexible')",
    field: 'budget',
    validate: (input) => {
      if (input.trim().length < 2) return "Please provide a budget range or type 'Flexible'";
      return null;
    }
  },
  {
    id: 'priorities',
    text: "What matters most to you? Pick your top 3:\n• Venue • Food • Photography • Entertainment • Decor • Cultural traditions\n\nType them separated by commas (e.g., 'Venue, Food, Photography')",
    field: 'priorities',
    validate: (input) => {
      if (input.trim().length < 3) return "Please list at least one priority";
      return null;
    }
  },
  {
    id: 'email',
    text: "Perfect! What's the best email to send your personalized planner recommendations?\n\n📧 Format: name@example.com",
    field: 'contact',
    validate: (input) => {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(input.trim())) {
        return "Please enter a valid email address (e.g., name@example.com)";
      }
      return null;
    }
  }
];

const INTRO_MESSAGES = [
  {
    role: 'assistant',
    content: `👋 Welcome to Event-Flo.

I help connect event planners and clients by organizing inquiries automatically.`
  },
  {
    role: 'assistant',
    content: `You can:
    
• 💼 **Explore the Planner Dashboard** to see how inquiries are organized  
• 💌 **Submit an Event Inquiry** and I’ll guide you step-by-step`
  },
  {
    role: 'assistant',
    content: `Just tell me what you’re here for 👇`
  }
];


export default function ChatInterface() {
  // Start with the intro messages (flat array)
  const [messages, setMessages] = useState(INTRO_MESSAGES);
  const [input, setInput] = useState('');
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  // After showing the intro messages, append the first question
  // and set the current question index so validation works.
  useState(() => {
    // if intro already present and no question added yet, append first
    if (messages.length === INTRO_MESSAGES.length && QUESTIONS.length > 0) {
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'assistant', content: QUESTIONS[0].text }]);
        setCurrentQ(0);
      }, 600);
    }
    return null;
  });

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();

    // Quick keyword: go to dashboard
    if (userMsg.toLowerCase().includes('dashboard')) {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: '👉 Opening the planner dashboard…' }
      ]);
      window.location.href = '/dashboard';
      return;
    }
    const currentQuestion = QUESTIONS[currentQ];
    
    // VALIDATION - Check if input is valid
    const validationError = currentQuestion && currentQuestion.validate
      ? currentQuestion.validate(userMsg)
      : null;
    if (validationError) {
      setMessages(prev => [...prev, 
        { role: 'user', content: userMsg },
        { 
          role: 'assistant', 
          content: `⚠️ ${validationError}\n\n${currentQuestion.text}`
        }
      ]);
      setInput('');
      return;
    }
    
    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    
    // Save answer
    const newAnswers = {
      ...answers,
      [currentQuestion.field]: userMsg
    };
    setAnswers(newAnswers);
    
    setInput('');
    setIsLoading(true);

    await new Promise(resolve => setTimeout(resolve, 600));

    if (currentQ < QUESTIONS.length - 1) {
      // Next question
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: QUESTIONS[currentQ + 1].text
      }]);
      setCurrentQ(currentQ + 1);
      setIsLoading(false);
    } else {
      // Complete - save to Algolia
      try {
        const response = await fetch('/api/save-inquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newAnswers)
        });

        const data = await response.json();

        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: `🎉 Thank you! Your inquiry has been saved.\n\n**Your Inquiry ID:** ${data.inquiryId}\n\nA specialized planner will review your details and reach out within 24 hours with:\n• Personalized recommendations\n• Budget guidance\n• Timeline suggestions\n• Cultural expertise (if applicable)\n\nCheck your email at **${newAnswers.contact}** for confirmation! 💕`
        }]);
        setCompleted(true);
      } catch (error) {
        console.error('Save error:', error);
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: '⚠️ Oops! Something went wrong saving your inquiry. Please try again or contact us directly.'
        }]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-2xl shadow-2xl overflow-hidden">
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 text-white">
        <h2 className="text-xl font-bold">💬 Find Your Perfect Planner</h2>
        <p className="text-sm text-purple-100">
          {completed 
            ? 'All set! Check your email.' 
            : `Question ${currentQ + 1} of ${QUESTIONS.length}`
          }
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl px-4 py-3">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 p-4">
        {!completed ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your answer..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-800"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              {isLoading ? '...' : 'Send'}
            </button>
          </div>
        ) : (
          <div className="text-center py-3">
            <p className="text-gray-600 mb-3">✅ Inquiry submitted successfully!</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Start Another Inquiry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}