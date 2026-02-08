'use client';

import { useState } from 'react';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

export default function Page() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    setMessages((prev) => [...prev, { role: 'user', content: input }]);
    setInput('');
    setLoading(true);

    let assistantText = '';
    setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

    try {
      const res = await fetch('http://localhost:3001/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input }),
      });

      if (!res.body) throw new Error('No stream');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        assistantText += chunk;

        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = { role: 'assistant', content: assistantText };
          return copy;
        });
      }
    } catch (err) {
      console.log(err);

      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          role: 'assistant',
          content: '❌ เกิดข้อผิดพลาด',
        };
        return copy;
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: 420,
        margin: '0 auto',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid #ddd',
        fontFamily: 'sans-serif',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: 12,
          background: '#111',
          color: 'white',
          textAlign: 'center',
        }}
      >
        Clinic Demo
      </div>

      {/* Chat */}
      <div
        style={{
          flex: 1,
          padding: 12,
          overflowY: 'auto',
          background: '#f5f5f5',
        }}
      >
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              marginBottom: 8,
              display: 'flex',
              justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            <div
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                maxWidth: '80%',
                background: m.role === 'user' ? '#3b82f6' : '#fff',
                color: m.role === 'user' ? '#fff' : '#000',
                border: m.role === 'assistant' ? '1px solid #ddd' : 'none',
                whiteSpace: 'pre-wrap',
              }}
            >
              {m.content || (loading && m.role === 'assistant' ? '…' : '')}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          padding: 8,
          borderTop: '1px solid #ddd',
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder='พิมพ์ข้อความ...'
          style={{
            flex: 1,
            padding: 8,
            borderRadius: 6,
            border: '1px solid #ccc',
          }}
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          style={{
            padding: '8px 16px',
            borderRadius: 6,
            border: 'none',
            background: '#3b82f6',
            color: 'white',
            cursor: 'pointer',
          }}
        >
          ส่ง
        </button>
      </div>
    </div>
  );
}
