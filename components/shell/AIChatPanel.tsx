"use client";

import * as React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useApp } from "./AppContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Send,
  Trash2,
  Loader2,
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function AIChatPanel() {
  const { appId, app } = useApp();
  const prd = useQuery(api.prd.getPrd, { appId });
  const features = useQuery(api.features.getFeaturesByApp, { appId });
  const knowledge = useQuery(api.knowledge.getKnowledgeDocs, { appId });
  const storedMessages = useQuery(api.chat.getChatMessages, { appId });
  const addMessage = useMutation(api.chat.addChatMessage);
  const clearHistory = useMutation(api.chat.clearChatHistory);

  const [isOpen, setIsOpen] = React.useState(true);
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [input, setInput] = React.useState("");
  const [isStreaming, setIsStreaming] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Persist collapse state
  React.useEffect(() => {
    const stored = localStorage.getItem("chat-panel-open");
    if (stored !== null) setIsOpen(stored === "true");
  }, []);

  React.useEffect(() => {
    localStorage.setItem("chat-panel-open", String(isOpen));
  }, [isOpen]);

  // Load stored messages on mount
  React.useEffect(() => {
    if (storedMessages && messages.length === 0) {
      setMessages(
        storedMessages.map((m) => ({ role: m.role, content: m.content }))
      );
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storedMessages]);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    if (!input.trim() || isStreaming) return;

    const userMsg: Message = { role: "user", content: input.trim() };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsStreaming(true);

    await addMessage({ appId, role: "user", content: userMsg.content });

    const context = {
      appName: app?.name ?? "My App",
      prd: prd?.content,
      stack: app?.stack,
      features: features?.map((f) => ({
        name: f.name,
        description: f.description,
        status: f.status,
      })),
      knowledge: knowledge?.map((k) => ({
        title: k.title,
        content: k.content,
      })),
    };

    let assistantContent = "";
    const assistantMsg: Message = { role: "assistant", content: "" };
    setMessages([...updatedMessages, assistantMsg]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          context,
        }),
      });

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantContent += decoder.decode(value, { stream: true });
        setMessages([
          ...updatedMessages,
          { role: "assistant", content: assistantContent },
        ]);
      }

      await addMessage({
        appId,
        role: "assistant",
        content: assistantContent,
      });
    } catch (err) {
      console.error("Chat error:", err);
      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setIsStreaming(false);
    }
  }

  async function handleClear() {
    setMessages([]);
    await clearHistory({ appId });
  }

  return (
    <div
      className={cn(
        "flex flex-col h-full border-r border-gray-100 bg-white transition-all duration-300 relative",
        isOpen ? "w-72" : "w-12"
      )}
    >
      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="absolute -right-3 top-6 z-10 w-6 h-6 rounded-full bg-white border border-gray-200 shadow-soft flex items-center justify-center hover:bg-gray-50 transition-colors"
      >
        {isOpen ? (
          <ChevronLeft className="w-3 h-3 text-gray-500" />
        ) : (
          <ChevronRight className="w-3 h-3 text-gray-500" />
        )}
      </button>

      {!isOpen ? (
        <div className="flex-1 flex flex-col items-center pt-6 gap-3">
          <MessageSquare className="w-5 h-5 text-gray-400" />
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-heading font-medium text-gray-900">
                AI Assistant
              </span>
            </div>
            {messages.length > 0 && (
              <button
                onClick={handleClear}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center mb-3">
                  <MessageSquare className="w-5 h-5 text-gray-400" />
                </div>
                <p className="text-xs text-gray-400 font-body leading-relaxed">
                  Ask me anything about your app. I have full context on your PRD, stack, features and knowledge.
                </p>
              </div>
            )}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "flex",
                  msg.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[90%] rounded-2xl px-3 py-2 text-xs font-body leading-relaxed",
                    msg.role === "user"
                      ? "bg-gray-900 text-white rounded-tr-sm"
                      : "bg-gray-100 text-gray-800 rounded-tl-sm"
                  )}
                >
                  {msg.content}
                  {isStreaming &&
                    msg.role === "assistant" &&
                    i === messages.length - 1 && (
                      <span className="inline-block w-1 h-3 bg-gray-500 ml-0.5 animate-pulse" />
                    )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-gray-100">
            <div className="flex gap-2 items-end">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Ask anything..."
                rows={1}
                className="flex-1 resize-none rounded-xl border border-gray-200 px-3 py-2 text-xs font-body focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent placeholder:text-gray-400 max-h-24"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isStreaming}
                className="w-8 h-8 rounded-xl bg-gray-900 flex items-center justify-center text-white hover:bg-gray-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
              >
                {isStreaming ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
