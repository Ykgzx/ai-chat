"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      window.location.href = "/";
    }
  }, [user, authLoading]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        Math.min(textareaRef.current.scrollHeight, 160) + "px";
    }
  }, [input]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    // Add placeholder for assistant
    const assistantId = crypto.randomUUID();
    setMessages((prev) => [
      ...prev,
      { id: assistantId, role: "assistant", content: "" },
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Failed to get response");
      }

      // Stream the response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let accumulated = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          const currentText = accumulated;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: currentText } : m
            )
          );
        }
      }
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : "เกิดข้อผิดพลาด";
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: `❌ Error: ${errorMsg}` }
            : m
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as FormEvent);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  // Simple markdown-like rendering (bold, code, lists)
  const renderContent = (text: string) => {
    // Split by code blocks first
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith("```") && part.endsWith("```")) {
        const content = part.slice(3, -3);
        const firstNewline = content.indexOf("\n");
        const lang =
          firstNewline > 0 ? content.slice(0, firstNewline).trim() : "";
        const code =
          firstNewline > 0 ? content.slice(firstNewline + 1) : content;
        return (
          <div key={i} className="code-block-wrapper">
            {lang && <div className="code-block-lang">{lang}</div>}
            <pre className="code-block">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      // Process inline elements
      return (
        <span key={i}>
          {part.split("\n").map((line, j) => (
            <span key={j}>
              {j > 0 && <br />}
              {renderInline(line)}
            </span>
          ))}
        </span>
      );
    });
  };

  const renderInline = (text: string) => {
    // Handle inline code, bold, and italic
    const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={i} className="inline-code">
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return <em key={i}>{part.slice(1, -1)}</em>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <>
      <Navbar />

      {/* Chat styles */}
      <style>{`
        .chat-container {
          min-height: 100vh;
          background: linear-gradient(145deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%);
          display: flex;
          flex-direction: column;
          padding-top: 80px;
        }

        .chat-empty {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          gap: 1rem;
        }

        .chat-empty-icon {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2rem;
          box-shadow: 0 0 40px rgba(102, 126, 234, 0.3);
          animation: pulse-glow 3s ease-in-out infinite;
        }

        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 40px rgba(102, 126, 234, 0.3); }
          50% { box-shadow: 0 0 60px rgba(102, 126, 234, 0.5); }
        }

        .chat-empty h2 {
          color: #e2e8f0;
          font-size: 1.5rem;
          font-weight: 600;
          margin: 0;
        }

        .chat-empty p {
          color: #94a3b8;
          font-size: 0.95rem;
          text-align: center;
          max-width: 400px;
          line-height: 1.6;
        }

        .suggestions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          justify-content: center;
          max-width: 600px;
          margin-top: 0.5rem;
        }

        .suggestion-chip {
          padding: 0.5rem 1rem;
          border-radius: 999px;
          border: 1px solid rgba(102, 126, 234, 0.3);
          background: rgba(102, 126, 234, 0.08);
          color: #a5b4fc;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .suggestion-chip:hover {
          background: rgba(102, 126, 234, 0.2);
          border-color: rgba(102, 126, 234, 0.5);
          transform: translateY(-1px);
        }

        .messages-area {
          flex: 1;
          overflow-y: auto;
          padding: 1rem 1rem 8rem 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .message-row {
          display: flex;
          gap: 0.75rem;
          max-width: 800px;
          width: 100%;
          margin: 0 auto;
          animation: fadeInUp 0.3s ease-out;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .message-row.user {
          flex-direction: row-reverse;
        }

        .message-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.85rem;
          flex-shrink: 0;
          margin-top: 4px;
        }

        .message-avatar.ai {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          box-shadow: 0 2px 12px rgba(102, 126, 234, 0.3);
        }

        .message-avatar.user {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          box-shadow: 0 2px 12px rgba(245, 87, 108, 0.3);
        }

        .message-bubble {
          padding: 0.85rem 1.1rem;
          border-radius: 1.1rem;
          line-height: 1.65;
          font-size: 0.93rem;
          max-width: 75%;
          word-break: break-word;
        }

        .message-bubble.ai {
          background: rgba(30, 30, 60, 0.7);
          color: #e2e8f0;
          border: 1px solid rgba(100, 100, 180, 0.15);
          border-top-left-radius: 4px;
          backdrop-filter: blur(10px);
        }

        .message-bubble.user {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.25) 0%, rgba(118, 75, 162, 0.25) 100%);
          color: #f1f5f9;
          border: 1px solid rgba(102, 126, 234, 0.2);
          border-top-right-radius: 4px;
          backdrop-filter: blur(10px);
        }

        .code-block-wrapper {
          margin: 0.75rem 0;
          border-radius: 0.6rem;
          overflow: hidden;
          border: 1px solid rgba(100, 100, 180, 0.2);
        }

        .code-block-lang {
          background: rgba(0, 0, 0, 0.4);
          padding: 0.3rem 0.8rem;
          font-size: 0.75rem;
          color: #94a3b8;
          font-family: var(--font-geist-mono), monospace;
        }

        .code-block {
          background: rgba(0, 0, 0, 0.3);
          padding: 0.8rem 1rem;
          overflow-x: auto;
          font-size: 0.85rem;
          font-family: var(--font-geist-mono), monospace;
          color: #c4b5fd;
          margin: 0;
          line-height: 1.5;
        }

        .inline-code {
          background: rgba(102, 126, 234, 0.15);
          padding: 0.15rem 0.4rem;
          border-radius: 0.3rem;
          font-size: 0.88em;
          font-family: var(--font-geist-mono), monospace;
          color: #c4b5fd;
        }

        .typing-indicator {
          display: flex;
          gap: 4px;
          padding: 0.5rem 0;
        }

        .typing-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #667eea;
          animation: typingBounce 1.4s ease-in-out infinite;
        }

        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }

        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-6px); opacity: 1; }
        }

        .input-area {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(to top, #0f0f1a 60%, transparent);
          padding: 1rem 1rem 1.25rem;
          z-index: 50;
        }

        .input-wrapper {
          max-width: 800px;
          margin: 0 auto;
          display: flex;
          align-items: flex-end;
          gap: 0.6rem;
          background: rgba(30, 30, 60, 0.8);
          border: 1px solid rgba(100, 100, 180, 0.2);
          border-radius: 1.2rem;
          padding: 0.6rem 0.6rem 0.6rem 1.1rem;
          backdrop-filter: blur(20px);
          box-shadow: 0 -4px 30px rgba(0, 0, 0, 0.3);
          transition: border-color 0.2s ease;
        }

        .input-wrapper:focus-within {
          border-color: rgba(102, 126, 234, 0.5);
          box-shadow: 0 -4px 30px rgba(0, 0, 0, 0.3), 0 0 20px rgba(102, 126, 234, 0.1);
        }

        .chat-textarea {
          flex: 1;
          resize: none;
          background: transparent;
          border: none;
          outline: none;
          color: #e2e8f0;
          font-size: 0.95rem;
          line-height: 1.5;
          max-height: 160px;
          font-family: inherit;
        }

        .chat-textarea::placeholder {
          color: #64748b;
        }

        .send-button {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: none;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.2s ease;
          font-size: 1.1rem;
        }

        .send-button:hover:not(:disabled) {
          transform: scale(1.05);
          box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
        }

        .send-button:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .clear-button {
          position: fixed;
          top: 92px;
          right: 1.5rem;
          padding: 0.4rem 0.8rem;
          border-radius: 0.5rem;
          border: 1px solid rgba(100, 100, 180, 0.2);
          background: rgba(30, 30, 60, 0.7);
          color: #94a3b8;
          font-size: 0.8rem;
          cursor: pointer;
          z-index: 40;
          transition: all 0.2s ease;
          backdrop-filter: blur(10px);
        }

        .clear-button:hover {
          background: rgba(239, 68, 68, 0.15);
          border-color: rgba(239, 68, 68, 0.3);
          color: #fca5a5;
        }

        @media (max-width: 768px) {
          .message-bubble {
            max-width: 90%;
            padding: 0.7rem 0.9rem;
            font-size: 0.9rem;
          }
          .message-avatar {
            width: 28px;
            height: 28px;
            font-size: 0.7rem;
            margin-top: 6px;
          }
          .message-row {
            gap: 0.5rem;
          }
          .input-area {
            padding: 0.75rem;
          }
          .input-wrapper {
            padding: 0.4rem 0.4rem 0.4rem 0.8rem;
          }
          .send-button {
            width: 36px;
            height: 36px;
            font-size: 1rem;
          }
          .clear-button {
            top: 75px;
            right: 1rem;
            padding: 0.3rem 0.6rem;
            font-size: 0.75rem;
          }
          .chat-empty h2 {
            font-size: 1.25rem;
          }
          .chat-empty-icon {
            width: 60px;
            height: 60px;
            font-size: 1.5rem;
          }
        }
      `}</style>

      <div className="chat-container">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <div className="chat-empty-icon"><img src="/ai1.jpg" alt="" className="rounded-full h-20 w-20 max-w-20 max-h-20 object-cover"/></div>
            <h2>สวัสดี! ฉันคือ AI Assistant</h2>
            <p>
              ถามอะไรก็ได้ ฉันพร้อมช่วยเหลือคุณ
              ไม่ว่าจะเป็นคำถามทั่วไป เขียนโค้ด หรือแปลภาษา
            </p>
            <div className="suggestions">
              {[
                "อธิบาย React Hooks ให้หน่อย",
                "เขียน Python สร้างเกม",
                "แนะนำสถานที่ท่องเที่ยว",
                "ช่วยแปลภาษาอังกฤษ",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  className="suggestion-chip"
                  onClick={() => {
                    setInput(suggestion);
                    textareaRef.current?.focus();
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <button className="clear-button" onClick={clearChat}>
              🗑️ ล้างแชท
            </button>
            <div className="messages-area">
              {messages.map((msg) => (
                <div key={msg.id} className={`message-row ${msg.role}`}>
                  <div
                    className={`message-avatar ${msg.role === "user" ? "user" : "ai"}`}
                  >
                    {msg.role === "user" ? "👤" : "✨"}
                  </div>
                  <div
                    className={`message-bubble ${msg.role === "user" ? "user" : "ai"}`}
                  >
                    {msg.role === "assistant" && msg.content === "" ? (
                      <div className="typing-indicator">
                        <div className="typing-dot" />
                        <div className="typing-dot" />
                        <div className="typing-dot" />
                      </div>
                    ) : msg.role === "assistant" ? (
                      renderContent(msg.content)
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </>
        )}

        <div className="input-area">
          <form onSubmit={handleSubmit} className="input-wrapper">
            <textarea
              ref={textareaRef}
              className="chat-textarea"
              placeholder="พิมพ์ข้อความที่นี่... (Enter ส่ง, Shift+Enter ขึ้นบรรทัดใหม่)"
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
            />
            <button
              type="submit"
              className="send-button"
              disabled={!input.trim() || isLoading}
              title="ส่งข้อความ"
            >
              {isLoading ? "⏳" : "➤"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}