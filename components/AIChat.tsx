import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { MessageCircle, X, Send, Sparkles, User, Bot, Loader2 } from 'lucide-react';
import { CommunityData, FireData } from '../types';

const buildSystemInstruction = (fires: FireData[], communities: CommunityData[]) => `You are a helpful AI assistant for the \"LA Wildfire Environmental Justice Dashboard\". 
Your role is to help users understand the data presented in the dashboard, specifically regarding the disproportionate impact of wildfires on vulnerable communities in Los Angeles.

You have access to the dashboard data. When answering questions:
1. Be concise and direct.
2. Use the provided data to support your answers.
3. Highlight environmental justice issues (e.g., how pollution burden correlates with demographics, language barriers, and education levels).

Data Context:
- Active Fires: ${fires.map(f => `${f.name} (${f.acres} acres)`).join(', ')}.
- Community Data Sample (Top Vulnerable): ${JSON.stringify(communities.slice(0, 5).map(c => ({
    city: c.location, 
    cesScore: c.cesScore, 
    combinedVulnerability: c.combinedVulnerability,
    asthmaPctl: c.asthmaPctl, 
    poverty: c.povertyPercent, 
    housingBurden: c.housingBurdenPercent
})))}...
- Total communities tracked: ${communities.length}. All have high CalEnviroScreen scores (Pollution Burden).`;

interface AIChatProps {
  communities: CommunityData[];
  fires: FireData[];
}

export const AIChat: React.FC<AIChatProps> = ({ communities, fires }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  // Initialize Chat Session
  useEffect(() => {
    if (process.env.API_KEY && !chatSession) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const chat = ai.chats.create({
          model: 'gemini-flash-lite-latest',
          config: {
            systemInstruction: buildSystemInstruction(fires, communities),
          },
          history: [
             {
                 role: 'user',
                 parts: [{ text: "Hello, I am looking at the dashboard." }]
             },
             {
                 role: 'model',
                 parts: [{ text: "Hello! I'm here to help you analyze the LA Wildfire data. Ask me about specific communities, fire stats, or environmental impacts." }]
             }
          ]
        });
        setChatSession(chat);
        setMessages([{ role: 'model', text: "Hi! Ask me anything about the wildfire impacts." }]);
      } catch (e) {
        console.error("Failed to init chat", e);
      }
    }
  }, [chatSession, fires, communities]);

  const handleSend = async () => {
    if (!input.trim() || !chatSession) return;

    const userMessage = input;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    // Placeholder for stream
    setMessages((prev) => [...prev, { role: 'model', text: '' }]);

    try {
      const resultStream = await chatSession.sendMessageStream({ message: userMessage });
      
      let fullText = '';
      for await (const chunk of resultStream) {
        const c = chunk as GenerateContentResponse;
        const text = c.text;
        if (text) {
            fullText += text;
            setMessages((prev) => {
                const newMessages = [...prev];
                newMessages[newMessages.length - 1] = { role: 'model', text: fullText };
                return newMessages;
            });
        }
      }
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages((prev) => {
        const newMessages = [...prev];
        newMessages[newMessages.length - 1] = { role: 'model', text: "Sorry, I'm having trouble connecting right now." };
        return newMessages;
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[2000] flex flex-col items-end pointer-events-none">
      
      {/* Chat Window */}
      {isOpen && (
        <div className="pointer-events-auto bg-slate-900 border border-slate-700 w-80 sm:w-96 h-[500px] rounded-2xl shadow-2xl flex flex-col mb-4 overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-200">
          
          {/* Header */}
          <div className="bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="bg-teal-500/20 p-1.5 rounded-lg">
                <Sparkles className="w-4 h-4 text-teal-400" />
              </div>
              <div>
                <h3 className="font-bold text-slate-100 text-sm">AI Assistant</h3>
                <p className="text-[10px] text-slate-400">Powered by Gemini Flash Lite</p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/50">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-teal-500/20 text-teal-400'
                }`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`rounded-xl p-3 text-sm max-w-[80%] whitespace-pre-wrap ${
                  msg.role === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-none' 
                    : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-slate-800 border-t border-slate-700">
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about the data..."
                disabled={isLoading}
                className="w-full bg-slate-900 border border-slate-600 text-slate-100 text-sm rounded-xl pl-4 pr-10 py-3 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all placeholder:text-slate-500"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-teal-400 disabled:opacity-50 disabled:hover:text-slate-400 transition-colors"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="pointer-events-auto bg-teal-600 hover:bg-teal-500 text-white p-4 rounded-full shadow-lg shadow-teal-900/20 transition-all hover:scale-105 active:scale-95 group"
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <MessageCircle className="w-6 h-6" />
        )}
      </button>
    </div>
  );
};
