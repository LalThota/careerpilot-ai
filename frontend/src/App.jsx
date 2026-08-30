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

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0] || null;
    setFile(selectedFile);
    setUploadStatus("");
  };

  return (
    <div className="app-shell">
      {/* ───────────────── HEADER ───────────────── */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <span>✦</span>
          </div>

          <div className="brand-copy">
            <strong>CareerPilot</strong>
            <span>AI document intelligence</span>
          </div>
        </div>

        <div className="topbar-status">
          <span className="online-dot"></span>
          <span>RAG system online</span>
        </div>
      </header>

      {/* ───────────────── WORKSPACE ───────────────── */}
      <div className="workspace">
        {/* ───────────────── SIDEBAR ───────────────── */}
        <aside className="sidebar">
          <div className="sidebar-section">
            <div className="sidebar-label">WORKSPACE</div>

            <div className="nav-item active">
              <span className="nav-icon">✦</span>
              <span>AI Chat</span>
            </div>

            <div className="nav-item">
              <span className="nav-icon">▣</span>
              <span>Documents</span>
            </div>
          </div>

          <div className="sidebar-divider"></div>

          {/* API KEY */}
          <section className="side-panel">
            <div className="side-panel-heading">
              <div className="side-panel-icon">⌁</div>

              <div>
                <strong>Authentication</strong>
                <span>Application access</span>
              </div>
            </div>

            <label htmlFor="api-key">API key</label>

            <input
              id="api-key"
              className="sidebar-input"
              type="password"
              placeholder="Enter your API key"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
            />

            <div className="key-status">
              <span>●</span>
              {apiKey.trim()
                ? "API key entered"
                : "Waiting for API key"}
            </div>
          </section>

          {/* DOCUMENT */}
          <section className="side-panel document-panel">
            <div className="side-panel-heading">
              <div className="side-panel-icon">▱</div>

              <div>
                <strong>Knowledge base</strong>
                <span>Your active document</span>
              </div>
            </div>

            <label className="upload-zone">
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
              />

              <div className="upload-zone-icon">↑</div>

              <strong>
                {file ? file.name : "Choose PDF"}
              </strong>

              <span>
                {file
                  ? `${(file.size / 1024 / 1024).toFixed(2)} MB`
                  : "PDF · Maximum 10 MB"}
              </span>
            </label>

            <button
              className="index-button"
              onClick={uploadDocument}
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <span className="spinner"></span>
                  Indexing...
                </>
              ) : (
                <>
                  Index document
                  <span>→</span>
                </>
              )}
            </button>

            {uploadStatus && (
              <div
                className={`upload-message ${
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
              <div className="active-document">
                <div className="file-badge">PDF</div>

                <div className="active-document-copy">
                  <strong>{documentName}</strong>
                  <span>{documentChunks} chunks indexed</span>
                </div>

                <div className="document-check">✓</div>
              </div>
            )}
          </section>

          {/* HOW IT WORKS */}
          <section className="side-panel process-panel">
            <div className="side-panel-heading">
              <div className="side-panel-icon">◇</div>

              <div>
                <strong>How it works</strong>
                <span>Behind every answer</span>
              </div>
            </div>

            <div className="process-step">
              <div className="process-number">01</div>
              <div>
                <strong>Upload</strong>
                <span>Add your PDF</span>
              </div>
            </div>

            <div className="process-line"></div>

            <div className="process-step">
              <div className="process-number">02</div>
              <div>
                <strong>Index</strong>
                <span>Extract & embed</span>
              </div>
            </div>

            <div className="process-line"></div>

            <div className="process-step">
              <div className="process-number">03</div>
              <div>
                <strong>Retrieve</strong>
                <span>Find relevant context</span>
              </div>
            </div>

            <div className="process-line"></div>

            <div className="process-step">
              <div className="process-number">04</div>
              <div>
                <strong>Answer</strong>
                <span>Generate grounded response</span>
              </div>
            </div>
          </section>

          <div className="sidebar-footer">
            <span>CareerPilot AI</span>
            <span>v1.0</span>
          </div>
        </aside>

        {/* ───────────────── MAIN ───────────────── */}
        <main className="main-content">
          {/* HERO */}
          <section className="hero-section">
            <div className="hero-content">
              <div className="hero-eyebrow">
                <span className="hero-eyebrow-dot"></span>
                DOCUMENT-GROUNDED AI
              </div>

              <h1>
                Ask your documents.
                <br />
                <span>Understand them faster.</span>
              </h1>

              <p>
                Upload a career document and ask questions in natural
                language. CareerPilot retrieves relevant context before
                generating every response.
              </p>

              <div className="hero-pills">
                <div>
                  <span>01</span>
                  Document-aware
                </div>

                <div>
                  <span>02</span>
                  Source-backed
                </div>

                <div>
                  <span>03</span>
                  RAG powered
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="visual-glow"></div>

              <div className="document-orbit orbit-one">
                <span>PDF</span>
              </div>

              <div className="document-orbit orbit-two">
                <span>AI</span>
              </div>

              <div className="hero-core">
                <span>✦</span>
              </div>

              <div className="visual-label">
                <strong>Grounded AI</strong>
                <span>Retrieval → Context → Answer</span>
              </div>
            </div>
          </section>

          {/* CHAT */}
          <section className="chat-workspace">
            <div className="chat-top">
              <div className="chat-heading">
                <div className="chat-avatar">✦</div>

                <div>
                  <h2>CareerPilot Chat</h2>

                  <p>
                    {documentId
                      ? `Working with ${documentName}`
                      : "Upload a document to start"}
                  </p>
                </div>
              </div>

              <div className="chat-actions">
                {documentId && (
                  <div className="document-status">
                    <span></span>
                    Document active
                  </div>
                )}

                {messages.length > 0 && (
                  <button
                    className="clear-chat"
                    onClick={clearChat}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="chat-context-bar">
              <div>
                <span className="context-icon">⌁</span>

                <span>
                  {documentId
                    ? "Responses are grounded in the selected document"
                    : "No document selected"}
                </span>
              </div>

              {documentId && (
                <span className="context-name">
                  {documentName}
                </span>
              )}
            </div>

            <div className="messages-area">
              {messages.length === 0 ? (
                <div className="welcome-state">
                  <div className="welcome-symbol">
                    <span>✦</span>
                  </div>

                  <div className="welcome-label">
                    CAREERPILOT AI
                  </div>

                  <h3>
                    Your documents,
                    <br />
                    <span>your answers.</span>
                  </h3>

                  <p>
                    {documentId
                      ? "Your document is ready. Ask a question to retrieve relevant information."
                      : "Upload a PDF from the workspace and start exploring its contents."}
                  </p>

                  <div className="suggestion-grid">
                    <button
                      onClick={() =>
                        useSuggestion(
                          "What are the main requirements?"
                        )
                      }
                    >
                      <span>01</span>
                      <div>
                        <strong>Main requirements</strong>
                        <small>Identify key requirements</small>
                      </div>
                      <b>↗</b>
                    </button>

                    <button
                      onClick={() =>
                        useSuggestion(
                          "Summarize the document."
                        )
                      }
                    >
                      <span>02</span>
                      <div>
                        <strong>Summarize</strong>
                        <small>Get a concise overview</small>
                      </div>
                      <b>↗</b>
                    </button>

                    <button
                      onClick={() =>
                        useSuggestion(
                          "What are the important technical details?"
                        )
                      }
                    >
                      <span>03</span>
                      <div>
                        <strong>Technical details</strong>
                        <small>Find important information</small>
                      </div>
                      <b>↗</b>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="conversation">
                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={`message-row ${message.role}`}
                    >
                      <div className="message-avatar">
                        {message.role === "user"
                          ? "YOU"
                          : "✦"}
                      </div>

                      <div className="message-column">
                        <div className="message-meta">
                          {message.role === "user"
                            ? "You"
                            : "CareerPilot AI"}
                        </div>

                        <div className="message-bubble">
                          {message.content}
                        </div>

                        {message.sources &&
                          message.sources.length > 0 && (
                            <div className="source-panel">
                              <div className="source-heading">
                                <span>⌁</span>
                                Retrieved sources
                              </div>

                              {message.sources.map(
                                (source, sourceIndex) => (
                                  <div
                                    className="source-row"
                                    key={sourceIndex}
                                  >
                                    <span className="source-index">
                                      {String(
                                        sourceIndex + 1
                                      ).padStart(2, "0")}
                                    </span>

                                    <div>
                                      <strong>
                                        {source.source}
                                      </strong>

                                      <span>
                                        Chunk{" "}
                                        {source.chunk_id}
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
                      <div className="message-avatar">✦</div>

                      <div className="message-column">
                        <div className="message-meta">
                          CareerPilot AI
                        </div>

                        <div className="typing-bubble">
                          <span></span>
                          <span></span>
                          <span></span>
                          <em>Retrieving context...</em>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* INPUT */}
            <div className="composer">
              <div className="composer-inner">
                <input
                  type="text"
                  placeholder={
                    documentId
                      ? "Ask anything about your document..."
                      : "Upload a PDF to unlock chat..."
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
                  aria-label="Send message"
                >
                  {loading ? (
                    <span className="spinner"></span>
                  ) : (
                    "↑"
                  )}
                </button>
              </div>

              <div className="composer-footer">
                <span>
                  ↳ Press Enter to send
                </span>

                <span>
                  CareerPilot retrieves context before answering
                </span>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
