import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import jsPDF from "jspdf"; // For PDF export (add to package.json if missing: npm i jspdf)

const Chatbot = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState("light");
  const messagesEndRef = useRef(null);
  const [streamReply, setStreamReply] = useState("");

  useEffect(() => {
    fetchHistory();
    // Set initial theme
    document.body.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const fetchHistory = async () => {
    try {
      const res = await axiosInstance.get("/chat/history/");
      setMessages(
        res.data.map((msg) => ({ role: msg.role, content: msg.content }))
      );
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    const tempBotMsg = { role: "assistant", content: "" }; // Temp for streaming
    setMessages((prev) => [...prev, tempBotMsg]);
    setInput("");
    setLoading(true);
    setStreamReply("");

    try {
      const res = await fetch(`${axiosInstance.defaults.baseURL}chat/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`, // Use access_token from localStorage
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: input }),
      });

      if (!res.ok) throw new Error("Chat API failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let botReply = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6).trim();
            if (data === "[DONE]") break;
            botReply += data + " ";
            setStreamReply(botReply.trim());
            // Update last message with stream
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                role: "assistant",
                content: botReply.trim(),
              };
              return updated;
            });
          }
        }
      }
    } catch (err) {
      console.error("Stream error:", err);
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "assistant",
          content: "Error: Could not get response.",
        };
        return updated;
      });
    }
    setLoading(false);
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    let y = 20;
    messages.forEach((msg) => {
      doc.text(`${msg.role.toUpperCase()}: ${msg.content}`, 10, y);
      y += 10;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });
    doc.save(`chat-history-${user.username}.pdf`);
  };

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.body.classList.toggle("dark", newTheme === "dark");
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700 bg-primary text-white shadow-lg">
        <h1 className="text-xl font-semibold">AI Chatbot Assistant</h1>
        <div className="flex gap-3">
          <button
            onClick={toggleTheme}
            className="bg-white text-primary px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 transition-colors"
          >
            {theme === "light" ? "Dark Mode" : "Light Mode"}
          </button>
          <button
            onClick={downloadPDF}
            className="bg-white text-primary px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 transition-colors"
          >
            Download PDF
          </button>
          <Link
            to="/"
            className="bg-white text-primary px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 transition-colors"
          >
            Dashboard
          </Link>
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-4"
        ref={messagesEndRef}
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-xs md:max-w-md p-3 rounded-xl shadow-md ${
                msg.role === "user"
                  ? "bg-primary text-white rounded-br-sm"
                  : "bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-sm"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="max-w-xs md:max-w-md p-3 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-sm shadow-md">
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                <p>{streamReply || "Typing..."}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
            className="flex-1 border border-gray-300 dark:border-gray-600 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            placeholder="Ask something..."
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="bg-primary hover:bg-opacity-90 text-white px-6 py-3 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
