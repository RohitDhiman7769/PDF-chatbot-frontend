const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`

export async function askGemini(userMessage, pdfText, chatHistory = []) {
  const systemInstruction = `You are a helpful PDF assistant. The user has uploaded a PDF document. 
Answer questions strictly based on the content of the document below. 
If the answer is not in the document, say so clearly.

--- DOCUMENT CONTENT ---
${pdfText.slice(0, 30000)}
--- END OF DOCUMENT ---`

  const contents = [
    ...chatHistory.map(m => ({
      role: m.role === 'ai' ? 'model' : 'user',
      parts: [{ text: m.content }]
    })),
    { role: 'user', parts: [{ text: userMessage }] }
  ]

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents
    })
  })

  if (!res.ok) {
    const err = await res.json()
    throw new Error(err?.error?.message || 'Gemini API request failed')
  }

  const data = await res.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response from AI.'
}
