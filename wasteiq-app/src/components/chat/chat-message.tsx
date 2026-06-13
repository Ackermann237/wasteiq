"use client";

import { motion } from "framer-motion";
import { Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  isLoading?: boolean;
}

export function ChatMessage({ role, content, isLoading }: ChatMessageProps) {
  const isBot = role === "assistant";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn("flex gap-3 py-4", isBot ? "" : "flex-row-reverse")}
    >
      <div
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1",
          isBot
            ? "bg-emerald-500/20 text-emerald-500"
            : "bg-blue-500/20 text-blue-500"
        )}
      >
        {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
      </div>

      <div
        className={cn(
          "rounded-2xl px-4 py-3 max-w-[85%]",
          isBot
            ? "bg-muted text-foreground"
            : "bg-emerald-600 text-white"
        )}
      >
        {isLoading ? (
          <div className="flex items-center gap-1 py-1">
            <span className="w-2 h-2 rounded-full bg-current animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-2 h-2 rounded-full bg-current animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-2 h-2 rounded-full bg-current animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        ) : isBot ? (
          <div className="prose prose-sm prose-invert max-w-none
            [&_h1]:text-lg [&_h1]:font-bold [&_h1]:mb-2 [&_h1]:mt-0
            [&_h2]:text-base [&_h2]:font-bold [&_h2]:mb-2 [&_h2]:mt-3
            [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mb-1 [&_h3]:mt-2
            [&_p]:text-sm [&_p]:leading-relaxed [&_p]:mb-2
            [&_ul]:text-sm [&_ul]:mb-2 [&_ul]:pl-4
            [&_ol]:text-sm [&_ol]:mb-2 [&_ol]:pl-4
            [&_li]:mb-0.5
            [&_strong]:text-emerald-400 [&_strong]:font-semibold
            [&_code]:text-xs [&_code]:bg-black/30 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded
            [&_table]:text-xs [&_table]:w-full [&_table]:mb-2
            [&_th]:text-left [&_th]:px-2 [&_th]:py-1 [&_th]:border-b [&_th]:border-border [&_th]:font-semibold
            [&_td]:px-2 [&_td]:py-1 [&_td]:border-b [&_td]:border-border/50
          ">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        ) : (
          <div className="text-sm leading-relaxed">{content}</div>
        )}
      </div>
    </motion.div>
  );
}


