import React, { useState, useEffect, useRef } from 'react'
import { Upload, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs'
const WORKER_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs'

function PdfUploader({ onUpload, onDemo }) {
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState('')
  const pdfjsRef = useRef(null)

  useEffect(() => {
    import(/* @vite-ignore */ PDFJS_CDN).then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = WORKER_CDN
      pdfjsRef.current = mod
    })
  }, [])

  const extractText = async (file) => {
    setIsProcessing(true)
    setError('')

    try {
      const pdfjs = pdfjsRef.current
      if (!pdfjs) throw new Error('PDF engine not ready yet. Please try again.')
      const arrayBuffer = await file.arrayBuffer()
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise
      let fullText = ''

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const textContent = await page.getTextContent()
        const pageText = textContent.items.map(item => item.str).join(' ')
        fullText += pageText + '\n'
      }

      if (!fullText.trim()) {
        throw new Error('No readable text found in this PDF.')
      }

      onUpload(fullText, file.name)
    } catch (err) {
      console.error('PDF Processing Error:', err)
      setError(err.message || 'Failed to process PDF. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file && file.type === 'application/pdf') {
      extractText(file)
    } else if (file) {
      setError('Please upload a valid PDF file.')
    }
  }

  const onDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const onDragLeave = () => {
    setIsDragging(false)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]

    console.log(file)
    if (file && file.type === 'application/pdf') {
      extractText(file)
    } else if (file) {
      setError('Please upload a valid PDF file.')
    }
  }

  return (
    <div className="glass-card" style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '4rem 2rem',
      border: isDragging ? '2px dashed var(--primary)' : '1px solid var(--glass-border)',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      position: 'relative'
    }}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => !isProcessing && document.getElementById('fileInput').click()}
    >
      <input
        type="file"
        id="fileInput"
        accept=".pdf"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      <div style={{
        background: 'rgba(99, 102, 241, 0.1)',
        padding: '2rem',
        borderRadius: '50%',
        marginBottom: '2rem',
        color: 'var(--primary)',
        animation: isProcessing ? 'pulse 2s infinite' : 'none'
      }}>
        {isProcessing ? (
          <Loader2 size={64} className="animate-spin" style={{ animation: 'spin 2s linear infinite' }} />
        ) : (
          <Upload size={64} />
        )}
      </div>

      <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>
        {isProcessing ? 'Processing PDF...' : 'Upload your Document'}
      </h2>
      <p style={{ textAlign: 'center', maxWidth: '400px', marginBottom: '2rem' }}>
        {isProcessing
          ? 'Hold tight! We\'re extracting information from your file using AI.'
          : 'Drag and drop your PDF here, or click to browse. We\'ll extract the text and get it ready for chat.'}
      </p>

      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          color: '#ef4444',
          background: 'rgba(239, 68, 68, 0.1)',
          padding: '0.75rem 1.5rem',
          borderRadius: '0.75rem',
          marginBottom: '1rem'
        }}>
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <button className="btn-primary" disabled={isProcessing} onClick={(e) => { e.stopPropagation(); document.getElementById('fileInput').click(); }}>
        <FileText size={20} />
        {isProcessing ? 'Analyzing...' : 'Select PDF File'}
      </button>

      {!isProcessing && (
        <button
          onClick={(e) => { e.stopPropagation(); onDemo(); }}
          style={{
            marginTop: '1rem',
            background: 'none',
            border: 'none',
            color: 'var(--primary)',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.875rem',
            textDecoration: 'underline'
          }}
        >
          Try a Sample PDF instead
        </button>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.05); opacity: 1; }
          100% { transform: scale(1); opacity: 0.8; }
        }
      `}</style>
    </div>
  )
}

export default PdfUploader
