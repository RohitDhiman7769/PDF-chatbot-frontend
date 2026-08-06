import React, { useState, useRef, useEffect } from 'react'
import { Send, User, Bot, Paperclip, Eraser } from 'lucide-react'
import { askGemini } from '../gemini'

function ChatInterface({ pdfText, fileName }) {
  const [messages, setMessages] = useState([
    { role: 'ai', content: `Hello! I've analyzed **${fileName}**. You can ask me anything about its content, and I'll do my best to help!` }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || isTyping) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setIsTyping(true)

    try {
      const history = messages.filter(m => m.role !== 'error')
      const response = await askGemini(userMessage, pdfText, history)
      setMessages(prev => [...prev, { role: 'ai', content: response }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: `⚠️ Error: ${err.message}` }])
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <div className="glass-card" style={{ 
      flex: 1, 
      display: 'flex', 
      flexDirection: 'column', 
      overflow: 'hidden',
      padding: '0'
    }}>
      {/* Messages List */}
      <div style={{ 
        flex: 1, 
        overflowY: 'auto', 
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        {messages.map((m, i) => (
          <div key={i} style={{ 
            display: 'flex', 
            justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
            alignItems: 'flex-start',
            gap: '0.75rem'
          }}>
            {m.role === 'ai' && (
              <div style={{ padding: '0.5rem', background: 'var(--primary)', borderRadius: '0.5rem' }}>
                <Bot size={20} color="white" />
              </div>
            )}
            <div style={{ 
              maxWidth: '80%',
              padding: '1rem',
              borderRadius: '1rem',
              background: m.role === 'user' ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
              border: m.role === 'user' ? 'none' : '1px solid var(--glass-border)',
              color: 'white',
              lineHeight: '1.5',
              whiteSpace: 'pre-wrap'
            }}>
              {m.content}
            </div>
            {m.role === 'user' && (
              <div style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.1)', borderRadius: '0.5rem' }}>
                <User size={20} />
              </div>
            )}
          </div>
        ))}
        {isTyping && (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', color: 'var(--text-muted)' }}>
            <Bot size={16} />
            <div className="typing-indicator">AI is thinking...</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{ 
        padding: '1.5rem', 
        borderTop: '1px solid var(--glass-border)',
        background: 'rgba(0,0,0,0.1)'
      }}>
        <form onSubmit={handleSend} style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ 
            flex: 1, 
            position: 'relative',
            display: 'flex',
            alignItems: 'center'
          }}>
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about the document..."
              style={{ 
                width: '100%',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--glass-border)',
                borderRadius: '0.75rem',
                padding: '0.75rem 1rem',
                paddingRight: '3rem',
                color: 'white',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--glass-border)'}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={!input.trim() || isTyping}>
            <Send size={20} />
          </button>
        </form>
      </div>

      <style>{`
        .typing-indicator {
          font-size: 0.875rem;
          font-style: italic;
          animation: blink 1.5s infinite;
        }
        @keyframes blink {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  )
}

export default ChatInterface
