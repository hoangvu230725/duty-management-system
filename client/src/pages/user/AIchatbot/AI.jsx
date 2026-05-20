import React, { useState, useRef, useEffect } from "react";
import { sendMessageToBot } from "../../../utils/helper";
import "./AI.css";

function AI() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Xin chào! Mình là trợ lý ảo của trường 🎓 Bạn cần hỗ trợ về vấn đề gì?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatbotRef = useRef(null);

  // Đóng chatbot khi click ra ngoài
  useEffect(() => {
    function handleClickOutside(event) {
      if (chatbotRef.current && !chatbotRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Gửi tin nhắn tới chatbot
  const handleSend = async () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { sender: "user", text: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const botReply = await sendMessageToBot(input);

      // ✅ FIX: Đảm bảo phản hồi luôn là chuỗi (tránh lỗi React render object)
      const botText =
        typeof botReply === "object"
          ? botReply.reply || JSON.stringify(botReply)
          : botReply;

      setMessages([...newMessages, { sender: "bot", text: botText }]);
    } catch (error) {
      console.error("❌ Lỗi khi gọi chatbot:", error);
      setMessages([
        ...newMessages,
        { sender: "bot", text: "⚠️ Có lỗi xảy ra khi gọi Chatbot." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-wrapper">
      {/* Nút tròn mở chatbot */}
      {!isOpen && (
        <button className="chat-toggle" onClick={() => setIsOpen(true)}>
          🤖
        </button>
      )}

      {/* Cửa sổ chatbot */}
      {isOpen && (
        <div className="chatbot-container" ref={chatbotRef}>
          <div className="chatbot-header">🤖 Chatbot Hỗ Trợ Sinh Viên</div>

          <div className="chatbot-body">
            {messages.map((msg, index) => (
              <div key={index} className={`chat-message ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
            {loading && <div className="chat-message bot">Đang trả lời...</div>}
          </div>

          <div className="chatbot-footer">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập tin nhắn..."
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <button onClick={handleSend}>Gửi</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AI;
