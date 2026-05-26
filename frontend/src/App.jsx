import React, { useState } from 'react';
import axios from 'axios';
import { Globe, Send, Loader2, CheckCircle2, AlertCircle, MessageSquare, Bot } from 'lucide-react';
import './App.css';

// Configure axios base URL to point to the FastAPI backend
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
});

function App() {
  // State for URL processing
  const [url, setUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isIndexed, setIsIndexed] = useState(false);
  
  // State for Question Answering
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [answer, setAnswer] = useState('');
  
  // Error state
  const [error, setError] = useState('');

  // Handle URL indexing
  const handleProcessUrl = async (e) => {
    e.preventDefault();
    if (!url) return;
    
    setError('');
    setIsProcessing(true);
    setIsIndexed(false);
    
    try {
      const response = await api.post('/process-url', { url });
      setIsIndexed(true);
      console.log(response.data.message);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to process URL. Make sure the backend is running.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle Question asking
  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!question || !isIndexed) return;
    
    setError('');
    setIsAsking(true);
    setAnswer('');
    
    try {
      const response = await api.post('/ask', { question });
      setAnswer(response.data.answer);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to get an answer.');
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="app-container">
      <div className="background-glow"></div>
      
      <header className="header">
        <div className="logo-container">
          <div className="logo-icon">
            <Bot size={32} />
          </div>
          <h1>Website RAG Chatbot</h1>
        </div>
        <p className="subtitle">Chat with any website using AI-powered RAG</p>
      </header>

      <main className="main-content">
        {/* URL Input Section */}
        <section className="card glass">
          <div className="card-header">
            <Globe className="icon-purple" size={20} />
            <h2>Step 1: Index Website</h2>
          </div>
          <form onSubmit={handleProcessUrl} className="input-group">
            <input
              type="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isProcessing}
              required
            />
            <button 
              type="submit" 
              disabled={isProcessing || !url}
              className={isIndexed ? 'btn-success' : 'btn-primary'}
            >
              {isProcessing ? (
                <><Loader2 className="spinner" size={18} /> Processing...</>
              ) : isIndexed ? (
                <><CheckCircle2 size={18} /> Indexed</>
              ) : (
                'Process Website'
              )}
            </button>
          </form>
          {isIndexed && (
            <p className="success-text">
              <CheckCircle2 size={14} /> Website successfully indexed and ready for questions!
            </p>
          )}
        </section>

        {/* Question Input Section */}
        <section className={`card glass ${!isIndexed ? 'disabled' : ''}`}>
          <div className="card-header">
            <MessageSquare className="icon-purple" size={20} />
            <h2>Step 2: Ask Questions</h2>
          </div>
          <form onSubmit={handleAskQuestion} className="question-form">
            <textarea
              placeholder={isIndexed ? "What would you like to know about this website?" : "Index a website first to ask questions..."}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={!isIndexed || isAsking}
              rows={4}
            />
            <button 
              type="submit" 
              disabled={!isIndexed || isAsking || !question}
              className="btn-primary btn-large"
            >
              {isAsking ? (
                <><Loader2 className="spinner" size={20} /> Thinking...</>
              ) : (
                <><Send size={20} /> Ask AI</>
              )}
            </button>
          </form>
        </section>

        {/* Error Message */}
        {error && (
          <div className="error-card glass">
            <AlertCircle size={20} />
            <p>{error}</p>
          </div>
        )}

        {/* AI Response Section */}
        {(answer || isAsking) && (
          <section className="answer-section">
            <div className="answer-card glass fade-in">
              <div className="answer-header">
                <div className="ai-avatar">AI</div>
                <h3>Response</h3>
              </div>
              <div className="answer-content">
                {isAsking ? (
                  <div className="loading-placeholder">
                    <div className="line line-1"></div>
                    <div className="line line-2"></div>
                    <div className="line line-3"></div>
                  </div>
                ) : (
                  <p>{answer}</p>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="footer">
        <p>Built with React + FastAPI + LangChain</p>
      </footer>
    </div>
  );
}

export default App;
