// "use client";

// import { useChat } from "@ai-sdk/react";
// import { MessageSquare, X, Send, Loader2, Sparkles } from "lucide-react";
// import { useState, useRef, useEffect } from "react";

// // Message Type Define kiya
// interface Message {
//     id: string;
//     role: "user" | "assistant";
//     content: string;
// }

// export default function AiChatbot() {
//   const [isOpen, setIsOpen] = useState(false);
  
//   // ✅ MAGIC: Ye hook sab sambhal lega (Streaming, State, Input)
//   const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
//     api: "/api/chat", // Humare naye route ka pata
//   });

//   const messagesEndRef = useRef<HTMLDivElement>(null);

//   // Auto-scroll
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages]);

//   return (
//     <>
//       {/* --- FLOATING BUTTON --- */}
//       <button
//         onClick={() => setIsOpen(!isOpen)}
//         className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 flex items-center justify-center ${
//           isOpen ? "bg-stone-800 rotate-90" : "bg-stone-900"
//         }`}
//       >
//         {isOpen ? <X className="h-6 w-6 text-white" /> : <MessageSquare className="h-6 w-6 text-white" />}
//       </button>

//       {/* --- CHAT WINDOW --- */}
//       <div
//         className={`fixed bottom-24 right-6 z-50 w-[350px] md:w-[400px] bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col transition-all duration-300 origin-bottom-right ${
//           isOpen ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-10 pointer-events-none"
//         }`}
//         style={{ height: "500px" }}
//       >
//         {/* HEADER */}
//         <div className="bg-stone-900 p-4 flex items-center gap-3">
//           <div className="h-10 w-10 rounded-full border-2 border-stone-700 bg-stone-800 flex items-center justify-center">
//             <Sparkles className="h-5 w-5 text-yellow-500" />
//           </div>
//           <div>
//             <h3 className="text-white font-serif font-medium">Aria</h3>
//             <p className="text-stone-400 text-xs flex items-center gap-1">
//               <span className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse"></span>
//               Online • Design Consultant
//             </p>
//           </div>
//         </div>

//         {/* MESSAGES AREA */}
//         <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50">
//           {messages.length === 0 && (
//              <div className="flex justify-start">
//                <div className="bg-white border border-stone-200 text-stone-800 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm max-w-[85%] text-sm">
//                  <p>Hello! I'm Aria. 👋 How can I help you choose the perfect rug today?</p>
//                </div>
//              </div>
//           )}

//           {messages.map((m) => (
//             <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
//               <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm shadow-sm ${
//                   m.role === "user" ? "bg-stone-900 text-white rounded-tr-none" : "bg-white border border-stone-200 text-stone-800 rounded-tl-none"
//               }`}>
//                 {m.content}
//               </div>
//             </div>
//           ))}

//           {/* Loading Animation */}
//           {isLoading && messages[messages.length - 1]?.role === "user" && (
//             <div className="flex justify-start">
//                <div className="bg-white border border-stone-200 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm">
//                  <Loader2 className="h-4 w-4 animate-spin text-stone-400" />
//                </div>
//             </div>
//           )}
//           <div ref={messagesEndRef} />
//         </div>

//         {/* INPUT AREA */}
//         <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-stone-100 flex gap-2">
//           <input
//             className="flex-1 bg-stone-100 border-0 rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-stone-900 focus:outline-none"
//             value={input}
//             onChange={handleInputChange}
//             placeholder="Type your message..."
//             disabled={isLoading}
//           />
//           <button
//             type="submit"
//             disabled={isLoading || !input.trim()}
//             className="bg-stone-900 text-white h-10 w-10 rounded-full flex items-center justify-center hover:bg-stone-800 disabled:opacity-50 transition-colors"
//           >
//             {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 ml-0.5" />}
//           </button>
//         </form>
//       </div>
//     </>
//   );
// }

"use client";

import { useState, useRef, useEffect } from "react";
// ❌ readStreamableValue hata diya (No ai/rsc dependency)
import { getAiResponse } from "../actions/chat";
import { MessageSquare, X, Send, Loader2, Sparkles } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // 1. User Message
    const newMessages = [
      ...messages,
      { id: Date.now().toString(), role: "user" as const, content: input },
    ];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      // 2. Server Action Call
      // Next.js actions ab seedha AsyncIterable (Stream) return kar sakte hain
      const textStream = await getAiResponse(newMessages);

      // 3. AI Placeholder
      setMessages((current) => [
        ...current,
        { id: Date.now().toString(), role: "assistant", content: "" },
      ]);

      // 4. DIRECT STREAM READING (No helper needed)
      let fullResponse = "";
      
      // ✅ Ye loop seedha stream padhega
      for await (const delta of textStream) {
        fullResponse += delta;
        setMessages((current) => {
          const updated = [...current];
          const lastMsg = updated[updated.length - 1];
          if (lastMsg.role === "assistant") {
            lastMsg.content = fullResponse;
          }
          return updated;
        });
      }

    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* --- UI SAME RAHEGA (Copy Paste from previous) --- */}
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-2xl hover:scale-110 flex items-center justify-center transition-all ${
          isOpen ? "bg-stone-800 rotate-90" : "bg-stone-900"
        }`}
      >
        {isOpen ? <X className="h-6 w-6 text-white" /> : <MessageSquare className="h-6 w-6 text-white" />}
      </button>

      {/* Chat Window */}
      <div
        className={`fixed bottom-24 right-6 z-50 w-[350px] md:w-[400px] bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col transition-all duration-300 origin-bottom-right ${
          isOpen ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-10 pointer-events-none"
        }`}
        style={{ height: "500px" }}
      >
        {/* Header */}
        <div className="bg-stone-900 p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-full border-2 border-stone-700 bg-stone-800 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-yellow-500" />
          </div>
          <div>
            <h3 className="text-white font-serif font-medium">Aria</h3>
            <p className="text-stone-400 text-xs flex items-center gap-1">
              <span className="h-1.5 w-1.5 bg-green-500 rounded-full animate-pulse"></span>
              Online • Design Consultant
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50">
          {messages.length === 0 && (
             <div className="flex justify-start">
               <div className="bg-white border border-stone-200 text-stone-800 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm max-w-[85%] text-sm">
                 <p>Hello! I&apos;m Aria. 👋</p>
               </div>
             </div>
          )}
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm shadow-sm ${
                  m.role === "user" ? "bg-stone-900 text-white rounded-tr-none" : "bg-white border border-stone-200 text-stone-800 rounded-tl-none"
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {isLoading && messages[messages.length - 1]?.role === "user" && (
            <div className="flex justify-start">
               <div className="bg-white border border-stone-200 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm">
                 <Loader2 className="h-4 w-4 animate-spin text-stone-400" />
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-stone-100 flex gap-2">
          <input
            className="flex-1 bg-stone-100 border-0 rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-stone-900 focus:outline-none"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-stone-900 text-white h-10 w-10 rounded-full flex items-center justify-center hover:bg-stone-800 disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 ml-0.5" />}
          </button>
        </form>
      </div>
    </>
  );
}