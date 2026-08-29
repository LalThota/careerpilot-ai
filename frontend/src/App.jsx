import { useState } from "react";
import "./App.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

function App() {
  const [apiKey, setApiKey] = useState("");
  const [file, setFile] = useState(null);

  const [documentId, setDocumentId] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [documentChunks, setDocumentChunks] = useState(0);

  const [uploadStatus, setUploadStatus] = useState("");
  const [uploading, setUploading] = useState(false);

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const uploadDocument = async () => {
    if (!file) {
      setUploadStatus("Please select a PDF file.");
      return;
    }

    if (!apiKey.trim()) {
      setUploadStatus("Please enter your API key.");
      return;
    }

    if (file.type !== "application/pdf") {
      setUploadStatus("Only PDF files are supported.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadStatus("File size must be 10 MB or less.");
      return;
    }

    setUploading(true);
    setUploadStatus("Uploading and indexing your document...");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/documents/upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey.trim()}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Upload failed.");
      }

      setDocumentId(data.document_id);
      setDocumentName(data.filename);
      setDocumentChunks(data.chunks);

      setMessages([]);

      setUploadStatus(
        `✓ ${data.filename} is ready. ${data.chunks} chunks indexed.`
      );
    } catch (error) {
      setUploadStatus(`Upload failed: ${error.message}`);
      setDocumentId("");
      setDocumentName("");
      setDocumentChunks(0);
    } finally {
      setUploading(false);
    }
  };

  const sendMessage = async () => {
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || loading) {
      return;
    }

    if (!apiKey.trim()) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: "Please enter your API key before chatting.",
        },
      ]);
      return;
    }

    if (!documentId) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "Please upload and index a PDF before asking questions.",
        },
      ]);
      return;
    }

    const userMessage = {
      role: "user",
      content: trimmedQuestion,
    };

    setMessages((previous) => [...previous, userMessage]);
    setQuestion("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/v1/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey.trim()}`,
          },
          body: JSON.stringify({
            question: trimmedQuestion,
            document_id: documentId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Request failed.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.answer,
          sources: data.sources || [],
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: `Unable to process your question: ${error.message}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setQuestion("");
  };

  const useSuggestion = (text) => {
    setQuestion(text);
  };

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="logo">
            <span>✦</span>
          </div>

          <div>
            <h1>CareerPilot AI</h1>
            <p>Your intelligent career document copilot</p>
          </div>
        </div>

        <div className="status-badge">
          <span className="status-dot"></span>
          <span>RAG Active</span>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span>AI-POWERED</span>
              <span className="eyebrow-line"></span>
              <span>DOCUMENT INTELLIGENCE</span>
            </div>

            <h2>
              Ask your documents.
              <br />
              <span>Get grounded answers.</span>
            </h2>

            <p>
              Upload your career documents and interact with them using
              retrieval-augmented generation. CareerPilot retrieves relevant
              context before generating every answer.
            </p>
          </div>

          <div className="hero-stat">
            <div className="stat-icon">⌁</div>
            <div>
              <strong>Grounded AI</strong>
              <span>Context-aware responses</span>
            </div>
          </div>
        </section>

        <div className="grid">
          <aside className="sidebar">
            <section className="card auth-card">
              <div className="section-title">
                <div className="icon">⌘</div>
                <div>
                  <h3>Authentication</h3>
                  <p>Secure application access</p>
                </div>
              </div>

              <label htmlFor="api-key">Application API key</label>

              <div className="input-wrapper">
                <span className="input-prefix">KEY</span>

                <input
                  id="api-key"
                  type="password"
                  placeholder="Enter your API key"
                  value={apiKey}
                  onChange={(event) =>
                    setApiKey(event.target.value)
                  }
                />
              </div>

              <p className="security-note">
                Your LLM credentials remain securely on the server.
              </p>
            </section>

            <section className="card upload-card">
              <div className="section-title">
                <div className="icon">↥</div>
                <div>
                  <h3>Knowledge Base</h3>
                  <p>Upload a PDF to get started</p>
                </div>
              </div>

              <label className="file-picker">
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={(event) => {
                    setFile(event.target.files?.[0] || null);
                    setUploadStatus("");
                  }}
                />

                <div className="upload-circle">
                  <span>↑</span>
                </div>

                <strong>
                  {file ? file.name : "Choose a PDF document"}
                </strong>

                <small>
                  {file
                    ? `${(file.size / 1024 / 1024).toFixed(2)} MB`
                    : "Drag & drop or browse · Max 10 MB"}
                </small>
              </label>

              <button
                className="primary-button full-width"
                onClick={uploadDocument}
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <span className="button-spinner"></span>
                    Indexing document...
                  </>
                ) : (
                  <>
                    Upload & Index
                    <span>→</span>
                  </>
                )}
              </button>

              {uploadStatus && (
                <div
                  className={`upload-status ${
                    uploadStatus.startsWith("✓")
                      ? "success"
                      : uploadStatus.startsWith("Upload failed")
                      ? "error"
                      : "info"
                  }`}
                >
                  {uploadStatus}
                </div>
              )}

              {documentId && (
                <div className="document-active">
                  <div className="document-icon">PDF</div>

                  <div className="document-details">
                    <strong>{documentName}</strong>
                    <span>
                      {documentChunks} chunks · Indexed
                    </span>
                  </div>

                  <span className="active-check">✓</span>
                </div>
              )}
            </section>

            <section className="info-card">
              <div className="info-heading">
                <span className="info-symbol">✦</span>
                <strong>How CareerPilot works</strong>
              </div>

              <div className="step">
                <span>01</span>
                <div>
                  <strong>Upload</strong>
                  <small>Add your PDF document</small>
                </div>
              </div>

              <div className="step">
                <span>02</span>
                <div>
                  <strong>Index</strong>
                  <small>Extract, chunk & embed</small>
                </div>
              </div>

              <div className="step">
                <span>03</span>
                <div>
                  <strong>Retrieve</strong>
                  <small>Find relevant context</small>
                </div>
              </div>

              <div className="step">
                <span>04</span>
                <div>
                  <strong>Answer</strong>
                  <small>Generate grounded response</small>
                </div>
              </div>
            </section>
          </aside>

          <section className="chat-card">
            <div className="chat-header">
              <div className="chat-title">
                <div className="ai-avatar">✦</div>

                <div>
                  <h3>CareerPilot Chat</h3>
                  <p>
                    {documentId
                      ? `Answering from ${documentName}`
                      : "Upload a document to begin"}
                  </p>
                </div>
              </div>

              {messages.length > 0 && (
                <button
                  className="clear-button"
                  onClick={clearChat}
                >
                  Clear conversation
                </button>
              )}
            </div>

            <div className="chat-context">
              <div className="context-indicator">
                <span></span>
                {documentId
                  ? "Retrieval restricted to selected document"
                  : "No document selected"}
              </div>

              {documentId && (
                <div className="context-document">
                  <span>PDF</span>
                  {documentName}
                </div>
              )}
            </div>

            <div className="messages">
              {messages.length === 0 && (
                <div className="empty-state">
                  <div className="empty-orb">
                    <span>✦</span>
                  </div>

                  <span className="empty-eyebrow">
                    CAREERPILOT AI
                  </span>

                  <h3>
                    What would you like
                    <br />
                    to discover?
                  </h3>

                  <p>
                    Upload a document and ask questions.
                    <br />
                    I'll retrieve the relevant information for you.
                  </p>

                  <div className="suggestions">
                    <button
                      onClick={() =>
                        useSuggestion(
                          "What are the main requirements?"
                        )
                      }
                    >
                      <span>⌁</span>
                      Main requirements
                    </button>

                    <button
                      onClick={() =>
                        useSuggestion(
                          "Summarize the document."
                        )
                      }
                    >
                      <span>◈</span>
                      Summarize
                    </button>

                    <button
                      onClick={() =>
                        useSuggestion(
                          "What are the important technical details?"
                        )
                      }
                    >
                      <span>◇</span>
                      Technical details
                    </button>
                  </div>
                </div>
              )}

              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`message-row ${message.role}`}
                >
                  <div className="avatar">
                    {message.role === "user" ? "YOU" : "✦"}
                  </div>

                  <div className="message">
                    <div className="message-label">
                      {message.role === "user"
                        ? "You"
                        : "CareerPilot AI"}
                    </div>

                    <div className="message-content">
                      {message.content}
                    </div>

                    {message.sources &&
                      message.sources.length > 0 && (
                        <div className="sources">
                          <div className="sources-title">
                            <span>⌁</span>
                            Retrieved sources
                          </div>

                          {message.sources.map(
                            (source, sourceIndex) => (
                              <div
                                className="source-item"
                                key={sourceIndex}
                              >
                                <span className="source-number">
                                  {String(sourceIndex + 1).padStart(
                                    2,
                                    "0"
                                  )}
                                </span>

                                <div>
                                  <strong>
                                    {source.source}
                                  </strong>

                                  <span>
                                    Chunk {source.chunk_id}
                                  </span>
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="message-row assistant">
                  <div className="avatar">✦</div>

                  <div className="message">
                    <div className="message-label">
                      CareerPilot AI
                    </div>

                    <div className="typing">
                      <span></span>
                      <span></span>
                      <span></span>
                      <em>Retrieving context...</em>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="input-area">
              <input
                type="text"
                placeholder={
                  documentId
                    ? "Ask anything about your document..."
                    : "Upload a PDF to start chatting..."
                }
                value={question}
                onChange={(event) =>
                  setQuestion(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    sendMessage();
                  }
                }}
                disabled={loading || !documentId}
              />

              <button
                className="send-button"
                onClick={sendMessage}
                disabled={
                  loading ||
                  !question.trim() ||
                  !documentId
                }
              >
                {loading ? (
                  <span className="button-spinner"></span>
                ) : (
                  "↑"
                )}
              </button>
            </div>

            <p className="chat-disclaimer">
              CareerPilot retrieves relevant document context before
              generating each answer.
            </p>
          </section>
        </div>
      </main>

      <footer className="footer">
        <span>CareerPilot AI</span>
        <span>RAG-powered document intelligence</span>
        <span>● Secure API</span>
      </footer>
    </div>
  );
}

export default App;
