import React, { useState, useRef, useCallback } from 'react'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const IconUpload = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
)

const IconMail = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
  </svg>
)

const IconCheck = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)

const IconX = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

const IconFile = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
    <polyline points="14 2 14 8 20 8"/>
  </svg>
)

function Spinner() {
  return (
    <span style={{
      display: 'inline-block',
      width: 18, height: 18,
      border: '2px solid rgba(0,229,160,0.2)',
      borderTop: '2px solid var(--accent)',
      borderRadius: '50%',
      animation: 'spin 0.7s linear infinite',
      flexShrink: 0,
    }} />
  )
}

export default function App() {
  const [file, setFile]         = useState(null)
  const [email, setEmail]       = useState('')
  const [dragging, setDragging] = useState(false)
  const [status, setStatus]     = useState('idle')
  const [result, setResult]     = useState(null)
  const [errorMsg, setErrorMsg] = useState('')
  const fileInput = useRef(null)

  const acceptFile = (f) => {
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['csv', 'xlsx'].includes(ext)) {
      setErrorMsg('Only .csv and .xlsx files are accepted.')
      setStatus('error')
      return
    }
    setFile(f)
    setStatus('idle')
    setErrorMsg('')
  }

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    acceptFile(e.dataTransfer.files[0])
  }, [])

  const onDragOver = (e) => { e.preventDefault(); setDragging(true) }
  const onDragLeave = () => setDragging(false)

  const handleSubmit = async () => {
    if (!file || !email) return
    setStatus('loading')
    setResult(null)
    setErrorMsg('')

    const form = new FormData()
    form.append('file', file)
    form.append('email', email)

    try {
      const res = await axios.post(`${API_URL}/api/analyze`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setResult(res.data)
      setStatus('success')
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  const reset = () => {
    setFile(null); setEmail(''); setStatus('idle')
    setResult(null); setErrorMsg('')
  }

  const isReady = file && email && status !== 'loading'

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="logo">
          <span className="logo-dot" />
          <span className="logo-text">Rabbitt<span className="logo-accent">AI</span></span>
        </div>
        <span className="badge">Sales Insight Automator</span>
      </header>

      <section className="hero">
        <p className="hero-eyebrow">// v1.0 · sprint tool</p>
        <h1 className="hero-title">
          Upload data.<br />
          <span className="hero-accent">Get insights.</span><br />
          Hit inbox.
        </h1>
        <p className="hero-sub">
          Drop your quarterly CSV or Excel file below. Our AI engine parses the data,
          writes an executive brief, and delivers it — in seconds.
        </p>
      </section>

      <main className="card">
        <div className="step">
          <div className="step-label"><span className="step-num">01</span> Upload File</div>
          <div
            className={`dropzone ${dragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onClick={() => fileInput.current?.click()}
          >
            <input
              ref={fileInput}
              type="file"
              accept=".csv,.xlsx"
              style={{ display: 'none' }}
              onChange={e => acceptFile(e.target.files?.[0])}
            />
            {file ? (
              <div className="file-selected">
                <span className="file-icon"><IconFile /></span>
                <div className="file-info">
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">{(file.size / 1024).toFixed(1)} KB</span>
                </div>
                <button className="file-remove" onClick={e => { e.stopPropagation(); setFile(null) }}>
                  <IconX />
                </button>
              </div>
            ) : (
              <div className="dropzone-inner">
                <div className="dz-icon"><IconUpload /></div>
                <p className="dz-primary">Drag & drop or <span className="dz-link">browse</span></p>
                <p className="dz-secondary">.csv or .xlsx · max 5 MB</p>
              </div>
            )}
          </div>
        </div>

        <div className="step">
          <div className="step-label"><span className="step-num">02</span> Recipient Email</div>
          <div className="input-wrap">
            <span className="input-icon"><IconMail /></span>
            <input
              type="email"
              className="email-input"
              placeholder="exec@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && isReady && handleSubmit()}
            />
          </div>
        </div>

        <button
          className={`submit-btn ${!isReady ? 'disabled' : ''} ${status === 'loading' ? 'loading' : ''}`}
          onClick={handleSubmit}
          disabled={!isReady}
        >
          {status === 'loading' ? (
            <><Spinner /> Analyzing &amp; Sending…</>
          ) : (
            <><span>Generate &amp; Send Summary</span><span className="btn-arrow">→</span></>
          )}
        </button>

        {status === 'success' && result && (
          <div className="result-panel success">
            <div className="result-header">
              <span className="result-icon success-icon"><IconCheck /></span>
              <div>
                <p className="result-title">Summary sent!</p>
                <p className="result-sub">Delivered to <strong>{result.recipient}</strong></p>
              </div>
              <button className="reset-btn" onClick={reset}>New Analysis</button>
            </div>
            <div className="preview-box">
              <p className="preview-label">// AI Preview</p>
              <div className="preview-text">{result.preview}</div>
            </div>
          </div>
        )}

        {status === 'error' && errorMsg && (
          <div className="result-panel error">
            <span className="result-icon error-icon"><IconX /></span>
            <div>
              <p className="result-title">Something went wrong</p>
              <p className="result-sub">{errorMsg}</p>
            </div>
          </div>
        )}
      </main>

      <footer className="site-footer">
        <span>Built for Rabbitt AI · Sprint Tool</span>
        <a href={`${API_URL}/docs`} target="_blank" rel="noreferrer" className="docs-link">
          Swagger Docs ↗
        </a>
      </footer>
    </div>
  )
}