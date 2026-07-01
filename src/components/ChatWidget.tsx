import { useState, useEffect, useRef, FormEvent } from "react";
import { MessageSquare, Send, X, Trash2, Bot, Sparkles, HelpCircle } from "lucide-react";
import { FullDrugData } from "../types";

interface ChatWidgetProps {
  drugData: FullDrugData;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function ChatWidget({ drugData }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const drugName = drugData.overview.genericName;
  const cacheKey = `phNexus_chat_${drugName.toLowerCase()}`;

  // Initial welcome message
  const getWelcomeMessage = (): Message => ({
    id: "welcome",
    role: "assistant",
    content: `Hello! I am your PharmaNexus AI Assistant. I've analyzed all properties of **${drugName}**—including its pharmacology, safety warnings, biological mechanisms, and structure. How can I assist you today?`,
    timestamp: new Date()
  });

  // Load chat history from sessionStorage
  useEffect(() => {
    console.log("Checking Gemini API key configuration (Chat):", (import.meta as any).env?.VITE_GEMINI_API_KEY ? "Loaded successfully" : "Not found in environment");
  }, []);

  // Load chat history from sessionStorage
  useEffect(() => {
    const cachedHistory = sessionStorage.getItem(cacheKey);
    if (cachedHistory) {
      try {
        const parsed = JSON.parse(cachedHistory);
        // Map timestamps back to Date objects
        const loadedMessages = parsed.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }));
        setMessages(loadedMessages);
      } catch (err) {
        console.warn("Failed to load chat history:", err);
        setMessages([getWelcomeMessage()]);
      }
    } else {
      setMessages([getWelcomeMessage()]);
    }
  }, [drugName]);

  // Save chat history to sessionStorage
  const saveMessages = (newMessages: Message[]) => {
    setMessages(newMessages);
    sessionStorage.setItem(cacheKey, JSON.stringify(newMessages));
  };

  // Scroll to bottom when messages or open state changes
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 80);
    }
  }, [messages, isOpen]);

  // Handle send message
  const handleSendMessage = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: inputValue.trim(),
      timestamp: new Date()
    };

    const updatedHistory = [...messages, userMsg];
    saveMessages(updatedHistory);
    setInputValue("");
    setIsLoading(true);

    try {
      const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || "";
      const systemPrompt = `You are PharmaNexus AI Assistant, a pharmaceutical expert. You have been given complete data about ${drugName} including its chemical properties, pharmacology, mechanisms, indications, and analytical data. Answer all questions about this drug accurately and concisely based on this data. If asked something outside this drug's data, say you can only answer questions about ${drugName} on this page. Here is the complete reference data for ${drugName}: ${JSON.stringify(drugData)}`;

      const contents = updatedHistory.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
      }));

      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: contents,
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          generationConfig: {
            temperature: 0.3,
          }
        })
      });

      if (!res.ok) {
        throw new Error("Chat response failed");
      }

      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated";
      
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: text,
        timestamp: new Date()
      };

      saveMessages([...updatedHistory, assistantMsg]);
    } catch (err) {
      console.error("Chatbot response error:", err);
      const errorMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "AI features unavailable — check API key configuration",
        timestamp: new Date()
      };
      saveMessages([...updatedHistory, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Clear Chat History
  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to clear your conversation history?")) {
      const reset = [getWelcomeMessage()];
      saveMessages(reset);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Chat Panel */}
      {isOpen && (
        <div className="mb-4 w-[350px] h-[500px] rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl overflow-hidden flex flex-col animate-slideUp">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-950 border-b border-slate-800/80 px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center">
                <Bot className="w-4 h-4 text-indigo-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200 tracking-wide font-mono">Ask about {drugName}</h4>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-[10px] text-slate-500 font-mono">PharmaNexus Assistant</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-1.5">
              {messages.length > 1 && (
                <button
                  onClick={handleClearChat}
                  title="Clear conversation"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-950/40">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 max-w-[85%] ${
                  msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="w-6 h-6 rounded-md bg-indigo-500/5 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-3 h-3 text-indigo-400" />
                  </div>
                )}
                
                <div
                  className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-sm ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white rounded-tr-none"
                      : "bg-slate-900 border border-slate-800/80 text-slate-300 rounded-tl-none font-sans"
                  }`}
                >
                  {/* Handle line breaks or simple bold texts nicely */}
                  <p className="whitespace-pre-line">
                    {msg.content.split("**").map((text, idx) => 
                      idx % 2 === 1 ? <strong key={idx} className="font-semibold text-slate-100">{text}</strong> : text
                    )}
                  </p>
                </div>
              </div>
            ))}

            {/* Loading / Typing Indicator */}
            {isLoading && (
              <div className="flex gap-2.5 max-w-[85%] mr-auto items-center">
                <div className="w-6 h-6 rounded-md bg-indigo-500/5 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                </div>
                <div className="bg-slate-900 border border-slate-800/80 rounded-2xl rounded-tl-none px-3.5 py-2.5 text-xs text-slate-400 flex items-center gap-2">
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"></span>
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">PharmaNexus AI is thinking...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 bg-slate-950 flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Ask a question about ${drugName}...`}
              disabled={isLoading}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs sm:text-[13px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-all active:scale-95 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-950/50 flex items-center justify-center text-white transition-all hover:scale-105 active:scale-95 border border-indigo-500/20 cursor-pointer"
        title="Ask PharmaNexus AI"
      >
        {isOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6" />}
      </button>
    </div>
  );
}
