import { useState } from "react";
import "./App.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

function App() {
  const [apiKey, setApiKey] = useState("");
  const [file, setFile] = useState(null);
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

      setUploadStatus(
        `✓ ${data.filename} uploaded successfully. ${data.chunks} chunks indexed.`
      );
    } catch (error) {
      setUploadStatus(`Upload failed: ${error.message}`);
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

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="logo">CP</div>

          <div>
            <h1>CareerPilot AI</h1>
            <p>Intelligent document assistant</p>
          </div>
        </div>

        <div className="status-badge">
          <span className="status-dot"></span>
          AI Assistant
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div>
            <span className="eyebrow">RAG-POWERED ASSISTANT</span>

            <h2>
              Ask questions.
              <br />
              Get grounded answers.
            </h2>

            <p>
              Upload your documents and ask CareerPilot AI
              questions based on their content.
            </p>
          </div>
        </section>

        <div className="grid">
          <aside>
            <section className="card">
              <div className="section-title">
                <span className="icon">🔐</span>

                <div>
                  <h3>Authentication</h3>
                  <p>Secure API access</p>
                </div>
              </div>

              <label htmlFor="api-key">Application API key</label>

              <input
                id="api-key"
                type="password"
                placeholder="Enter your API key"
                value={apiKey}
                onChange={(event) =>
                  setApiKey(event.target.value)
                }
              />

              <p className="security-note">
                Your LLM credentials remain on the server.
              </p>
            </section>

            <section className="card">
              <div className="section-title">
                <span className="icon">📄</span>

                <div>
                  <h3>Knowledge Base</h3>
                  <p>Upload a PDF document</p>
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

                <span className="upload-icon">↑</span>

                <strong>
                  {file
                    ? file.name
                    : "Choose a PDF document"}
                </strong>

                <small>
                  {file
                    ? `${(file.size / 1024 / 1024).toFixed(
                        2
                      )} MB`
                    : "PDF files up to 10 MB"}
                </small>
              </label>

              <button
                className="primary-button full-width"
                onClick={uploadDocument}
                disabled={uploading}
              >
                {uploading
                  ? "Indexing..."
                  : "Upload & Index"}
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
            </section>

            <section className="info-card">
              <strong>How it works</strong>

              <div className="step">
                <span>1</span>
                Upload a PDF
              </div>

              <div className="step">
                <span>2</span>
                Documents are indexed
              </div>

              <div className="step">
                <span>3</span>
                Ask questions
              </div>

              <div className="step">
                <span>4</span>
                Get sourced answers
              </div>
            </section>
          </aside>

          <section className="chat-card">
            <div className="chat-header">
              <div>
                <h3>CareerPilot Chat</h3>
                <p>Ask about your uploaded documents</p>
              </div>

              {messages.length > 0 && (
                <button
                  className="clear-button"
                  onClick={clearChat}
                >
                  Clear chat
                </button>
              )}
            </div>

            <div className="messages">
              {messages.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">✦</div>

                  <h3>Ready when you are</h3>

                  <p>
                    Upload a document and ask me
                    something about it.
                  </p>

                  <div className="suggestions">
                    <button
                      onClick={() =>
                        setQuestion(
                          "What are the main requirements?"
                        )
                      }
                    >
                      Main requirements
                    </button>

                    <button
                      onClick={() =>
                        setQuestion(
                          "Summarize the document."
                        )
                      }
                    >
                      Summarize
                    </button>

                    <button
                      onClick={() =>
                        setQuestion(
                          "What are the important technical details?"
                        )
                      }
                    >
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
                    {message.role === "user"
                      ? "You"
                      : "CP"}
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
                            📚 Sources
                          </div>

                          {message.sources.map(
                            (source, sourceIndex) => (
                              <div
                                className="source-item"
                                key={sourceIndex}
                              >
                                <span>•</span>
                                <span>
                                  {source.source}
                                  {source.chunk_id !==
                                    undefined &&
                                    ` · chunk ${source.chunk_id}`}
                                </span>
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
                  <div className="avatar">CP</div>

                  <div className="message">
                    <div className="message-label">
                      CareerPilot AI
                    </div>

                    <div className="typing">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="input-area">
              <input
                type="text"
                placeholder="Ask a question about your document..."
                value={question}
                onChange={(event) =>
                  setQuestion(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    sendMessage();
                  }
                }}
                disabled={loading}
              />

              <button
                className="send-button"
                onClick={sendMessage}
                disabled={loading || !question.trim()}
              >
                {loading ? "..." : "Send →"}
              </button>
            </div>

            <p className="chat-disclaimer">
              CareerPilot AI answers using retrieved
              document context.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
