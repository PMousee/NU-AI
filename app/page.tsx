
"use client";

import { useState, useRef, useEffect } from "react";
import {
  Send,
  Bot,
  User,
  Sun,
  Moon,
  Plus,
  Sparkles,
  MessageSquare,
  Loader2,
  Trash2,
} from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [dark, setDark] = useState(true);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const bottomRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    "Apa itu Artificial Intelligence?",
    "Jelaskan cara kerja LLM",
    "Apa fungsi API dalam web development?",
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      content: text.trim(),
    };

    const updatedMessages = [
      ...messages,
      userMessage,
    ];

    const assistantIndex = updatedMessages.length;

    setMessages([
      ...updatedMessages,
      {
        role: "assistant",
        content: "",
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(
          data.error || "Request gagal"
        );
      }

      if (!res.body) {
        throw new Error(
          "Streaming tidak tersedia."
        );
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      let assistantText = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        assistantText += decoder.decode(value, {
          stream: true,
        });

        setMessages((current) =>
          current.map((message, index) =>
            index === assistantIndex
              ? {
                  ...message,
                  content: assistantText,
                }
              : message
          )
        );
      }

      assistantText += decoder.decode();

      setMessages((current) =>
        current.map((message, index) =>
          index === assistantIndex
            ? {
                ...message,
                content: assistantText,
              }
            : message
        )
      );

    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan";

      setMessages((current) =>
        current.map((message, index) =>
          index === assistantIndex
            ? {
                ...message,
                content: `Maaf, ${errorMessage}. Silakan coba lagi.`,
              }
            : message
        )
      );

    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    if (loading) return;

    setMessages([]);
    setInput("");
  }

  const bg = dark
    ? "bg-[#09090f]"
    : "bg-slate-50";

  const panel = dark
    ? "bg-[#11111b] border-white/10"
    : "bg-white border-slate-200";

  const text = dark
    ? "text-white"
    : "text-slate-900";

  const muted = dark
    ? "text-slate-400"
    : "text-slate-500";

  const field = dark
    ? "bg-[#181824] border-white/10 text-white"
    : "bg-white border-slate-200 text-slate-900";

  return (
    <main
      className={`${bg} ${text} min-h-screen flex transition-colors duration-300`}
    >
      {/* SIDEBAR */}

      <aside
        className={`hidden md:flex w-64 border-r ${panel} p-5 flex-col`}
      >
        {/* Logo */}

        <div className="flex items-center gap-3 mb-10">
          <div className="bg-violet-600 p-2.5 rounded-xl">
            <Sparkles size={22} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">
              NU AI
            </h1>
            <p className={`text-xs ${muted}`}>
              Intelligent Assistant
            </p>
          </div>
        </div>

        {/* New Chat */}

        <button
          onClick={newChat}
          disabled={loading}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white p-3 rounded-xl transition"
        >
          <Plus size={18} />
          New Chat
        </button>

        {/* Navigation */}

        <p
          className={`text-xs uppercase tracking-widest mt-9 mb-4 ${muted}`}
        >
          Workspace
        </p>

        <div
          className={`flex items-center gap-3 p-3 rounded-xl border ${field}`}
        >
          <MessageSquare size={17} />
          <span className="text-sm">
            AI Assistant
          </span>
        </div>

        {/* Footer */}

        <div className={`mt-auto text-xs ${muted}`}>
          <p>NU AI v1.0</p>
          <p className="mt-1">
            Powered by Google Gemini
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <section className="flex-1 flex flex-col min-h-screen min-w-0">

        {/* HEADER */}

        <header
          className={`h-16 shrink-0 border-b ${panel} flex items-center justify-between px-5 md:px-8`}
        >
          <div className="flex items-center gap-3">
            <div className="md:hidden bg-violet-600 p-2 rounded-lg">
              <Sparkles size={18} />
            </div>

            <div>
              <h2 className="font-semibold">
                NU AI Assistant
              </h2>

              <p className={`text-xs ${muted}`}>
                Your intelligent web companion
              </p>
            </div>
          </div>

          <button
            onClick={() => setDark(!dark)}
            className={`p-2.5 rounded-xl border ${field} hover:border-violet-500 transition`}
            aria-label="Toggle theme"
          >
            {dark ? (
              <Sun size={19} />
            ) : (
              <Moon size={19} />
            )}
          </button>
        </header>

        {/* CHAT AREA */}

        <div className="flex-1 overflow-y-auto px-4 md:px-10 py-8">

          {messages.length === 0 ? (

            /* WELCOME SCREEN */

            <div className="max-w-3xl mx-auto min-h-[60vh] flex flex-col justify-center">

              <div className="bg-violet-600/15 text-violet-400 w-14 h-14 rounded-2xl flex items-center justify-center mb-6">
                <Sparkles size={28} />
              </div>

              <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
                How can I help you?
              </h2>

              <p className={`${muted} mt-4 mb-9`}>
                Ask anything. NU AI is ready to
                assist you.
              </p>

              {/* Suggestions */}

              <div className="grid gap-3 md:grid-cols-3">

                {suggestions.map((item) => (
                  <button
                    key={item}
                    onClick={() => sendMessage(item)}
                    className={`border ${panel} p-4 rounded-2xl text-left text-sm hover:border-violet-500 hover:-translate-y-1 transition duration-200`}
                  >
                    <Sparkles
                      size={17}
                      className="text-violet-400 mb-3"
                    />

                    {item}
                  </button>
                ))}

              </div>
            </div>

          ) : (

            /* CHAT MESSAGES */

            <div className="max-w-3xl mx-auto space-y-7">

              {messages.map((msg, index) => (

                <div
                  key={index}
                  className="flex gap-3"
                >

                  {/* Avatar */}

                  <div
                    className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center ${
                      msg.role === "assistant"
                        ? "bg-violet-600"
                        : "bg-slate-600"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <Bot size={19} />
                    ) : (
                      <User size={19} />
                    )}
                  </div>

                  {/* Message */}

                  <div className="min-w-0 flex-1 pt-1">

                    <p className="text-sm font-semibold mb-2">
                      {msg.role === "assistant"
                        ? "NU AI"
                        : "You"}
                    </p>

                    <p
                      className={`text-sm leading-7 whitespace-pre-wrap break-words ${muted}`}
                    >
                      {msg.content}

                      {/* Streaming cursor */}

                      {loading &&
                        msg.role === "assistant" &&
                        index === messages.length - 1 && (
                          <span className="inline-block w-2 h-4 ml-1 bg-violet-500 animate-pulse align-middle rounded-sm" />
                        )}
                    </p>

                  </div>
                </div>

              ))}

              <div ref={bottomRef} />

            </div>
          )}

        </div>

        {/* INPUT AREA */}

        <div className="px-4 md:px-10 pb-7 pt-3">

          <div className="max-w-3xl mx-auto">

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className={`border ${field} rounded-2xl p-2 flex items-center gap-2 shadow-lg`}
            >

              <input
                value={input}
                onChange={(e) =>
                  setInput(e.target.value)
                }
                placeholder="Message NU AI..."
                disabled={loading}
                className="flex-1 bg-transparent outline-none px-3 py-3 text-sm min-w-0"
              />

              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white p-3 rounded-xl transition"
                aria-label="Send message"
              >
                {loading ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <Send size={18} />
                )}
              </button>

            </form>

            <div className="flex justify-center items-center gap-2 mt-3">
              <p className={`text-xs ${muted}`}>
                NU AI can make mistakes.
                Verify important information.
              </p>
            </div>

          </div>
        </div>

      </section>
    </main>
  );
}
