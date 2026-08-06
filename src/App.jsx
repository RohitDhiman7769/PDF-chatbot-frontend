import React, { useState } from 'react'
import PdfUploader from './components/PdfUploader'
import ChatInterface from './components/ChatInterface'
import { FileText, MessageSquare } from 'lucide-react'

function App() {
  const [pdfText, setPdfText] = useState('')
  const [fileName, setFileName] = useState('')
  const [isChatting, setIsChatting] = useState(false)

  const handlePdfUpload = (text, name) => {
    setPdfText(text)
    setFileName(name)
    setIsChatting(true)
  }

  const handleSamplePdf = () => {
    const sampleText = `Artificial Intelligence (AI) is intelligence demonstrated by machines, as opposed to the natural intelligence displayed by animals including humans. AI applications include advanced web search engines (e.g., Google), recommendation systems (used by YouTube, Amazon and Netflix), understanding human speech (such as Siri and Alexa), self-driving cars (e.g., Tesla), generative or creative tools (ChatGPT and AI art), and competing at the highest level in strategic game systems (such as chess and Go). AI research has been defined as the field of study of intelligent agents, which refers to any system that perceives its environment and takes actions that maximize its chance of achieving its goals.`
    handlePdfUpload(sampleText, 'AI_Overview_Sample.pdf')
  }

  const handleReset = () => {
    setPdfText('')
    setFileName('')
    setIsChatting(false)
  }

  return (
    <div className="premium-container">
      <header style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1>Chat with PDF</h1>
          <p>Extract insights from your documents instantly.</p>
        </div>
        {isChatting && (
          <button className="btn-primary" onClick={handleReset} style={{ background: 'rgba(255,255,255,0.1)', color: 'var(--text-main)' }}>
            <FileText size={18} />
            New PDF
          </button>
        )}
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '0' }}>
        {!isChatting ? (
          <PdfUploader onUpload={handlePdfUpload} onDemo={handleSamplePdf} />
        ) : (
          <ChatInterface pdfText={pdfText} fileName={fileName} />
        )}
      </main>

      <footer style={{ marginTop: '2rem', textAlign: 'center', padding: '1rem' }}>
        <p style={{ fontSize: '0.875rem' }}>&copy; 2026 Chat with PDF AI. Powered by Web-native LLM technology.</p>
      </footer>
    </div>
  )
}

export default App
