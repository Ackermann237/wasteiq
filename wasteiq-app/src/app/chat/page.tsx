"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Bot, Sparkles } from "lucide-react";
import { ChatMessage } from "@/components/chat/chat-message";
import { ChatInput } from "@/components/chat/chat-input";
import { Badge } from "@/components/ui/badge";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Quel est le tonnage total traite en 2024 ?",
  "Quels sont les sites avec le plus de dechets dangereux ?",
  "Quelle est la reglementation sur les huiles usagees ?",
  "Donne-moi les KPIs globaux",
  "Compare les regions par taux de valorisation",
  "Combien de flux sont en attente de traitement ?",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (content: string) => {
    const userMessage: Message = { role: "user", content };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();

      if (data.error) {
        setMessages([
          ...newMessages,
          { role: "assistant", content: "Erreur : " + data.error },
        ]);
      } else {
        setMessages([
          ...newMessages,
          { role: "assistant", content: data.content },
        ]);
      }
    } catch {
      setMessages([
        ...newMessages,
        { role: "assistant", content: "Erreur de connexion au serveur." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Zone de messages */}
      <div className="flex-1 overflow-y-auto px-6">
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center h-full gap-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
              <Bot className="w-8 h-8 text-emerald-500" />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">Assistant WasteIQ</h2>
              <p className="text-muted-foreground">
                Posez vos questions sur les flux de dechets, les sites Veolia, ou la reglementation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-w-2xl w-full">
              {SUGGESTIONS.map((suggestion, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => sendMessage(suggestion)}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl border border-border bg-card hover:bg-muted transition-colors text-sm text-left"
                >
                  <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                  {suggestion}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ) : (
          <div className="max-w-3xl mx-auto py-6">
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="outline" className="text-emerald-500 border-emerald-500/30">
                Groq - Llama 3.3 70B
              </Badge>
              <Badge variant="outline">
                {messages.length} messages
              </Badge>
            </div>

            {messages.map((msg, i) => (
              <ChatMessage key={i} role={msg.role} content={msg.content} />
            ))}
            {loading && <ChatMessage role="assistant" content="" isLoading />}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input en bas */}
      <div className="max-w-3xl mx-auto w-full">
        <ChatInput onSend={sendMessage} disabled={loading} />
      </div>
    </div>
  );
}