import React, { useState, useRef } from 'react';
import { Sparkles, AlertTriangle, CheckSquare, ListPlus, Loader, ShieldAlert, Award, Upload, FileText } from 'lucide-react';
import { callGroqAPI, extractAndParseJSON } from '../utils/groq';

// Dynamically inject scripts for parsing PDF and DOCX files client-side if not already loaded
const loadScript = (src) => {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

export default function AtsScoreChecker({ hasApiKey, openSettings }) {
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [scorecard, setScorecard] = useState(null);
  const fileInputRef = useRef(null);

  // File parsing engine
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setError('');
    
    const fileType = file.name.split('.').pop().toLowerCase();

    try {
      if (fileType === 'txt') {
        const text = await file.text();
        setResumeText(text);
      } 
      else if (fileType === 'pdf') {
        // Load PDF.js from CDN
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
        const pdfjsLib = window['pdfjs-dist/build/pdf'];
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map(item => item.str).join(' ');
          fullText += pageText + '\n';
        }
        
        if (!fullText.trim()) throw new Error('Could not extract legible text from this PDF.');
        setResumeText(fullText);
      } 
      else if (fileType === 'docx' || fileType === 'doc') {
        // Load Mammoth from CDN for Word processing
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');
        const arrayBuffer = await file.arrayBuffer();
        const result = await window.mammoth.extractRawText({ arrayBuffer });
        
        if (!result.value.trim()) throw new Error('Could not extract legible text from this Word file.');
        setResumeText(result.value);
      } 
      else {
        throw new Error('Unsupported file extension. Please upload a .pdf, .docx, .doc, or .txt file.');
      }
    } catch (err) {
      setError(`File parsing failed: ${err.message}`);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = ''; // Reset file input click trigger
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasApiKey) {
      setError('Please add your Groq API Key in Settings to score your resume.');
      openSettings();
      return;
    }

    setLoading(true);
    setError('');
    setScorecard(null);

    const prompt = `
You are an expert ATS (Applicant Tracking System) parser and hiring manager.
Compare the following resume text against the provided job description and evaluate it out of 100.

### RESUME TEXT
${resumeText}

### JOB DESCRIPTION
${jobDescription}

---
CRITICAL INSTRUCTIONS:
Evaluate the resume score out of 100 based on the following specific category weightings:
1. Keyword Match: Max 30 points. Evaluate matching hard/soft skills and industry terms.
2. Formatting/ATS Safety: Max 20 points. Deduct if there are tables, columns, or layout symbols that might confuse simple parsers.
3. Quantified Achievements: Max 15 points. Rate the presence of metrics, percentages, dollar amounts, and numeric data in the experience descriptions.
4. Relevant Experience Match: Max 20 points. Evaluate how closely previous job responsibilities and achievements match the requirements of the job description.
5. Structure/Completeness: Max 15 points. Check for contact details, educational background, skills list, and chronological work history.

You MUST return ONLY valid JSON with no conversational text, introductions, or explanations. Do NOT wrap the JSON in markdown code blocks like \`\`\`json. Return a raw JSON string in this exact structure:

{
  "overall_score": 78,
  "categories": [
    {
      "name": "Keyword Match",
      "score": 21,
      "max": 30,
      "feedback": "Pasted resume matches standard technical keywords, but misses key specific tools mentioned."
    },
    {
      "name": "Formatting/ATS Safety",
      "score": 18,
      "max": 20,
      "feedback": "Structure is clean, but verify that columns or graphics are omitted in the original file."
    },
    {
      "name": "Quantified Achievements",
      "score": 8,
      "max": 15,
      "feedback": "Add more numeric achievements. Only one role contains quantified improvements."
    },
    {
      "name": "Relevant Experience Match",
      "score": 16,
      "max": 20,
      "feedback": "Excellent technical overlap. Highlight leadership aspects requested in JD."
    },
    {
      "name": "Structure/Completeness",
      "score": 15,
      "max": 15,
      "feedback": "All vital resume components are present."
    }
  ],
  "missing_keywords": ["Kubernetes", "gRPC", "CI/CD Pipeline Design"],
  "top_fixes": [
    "Include key terms like Kubernetes and CI/CD in your skills and experience descriptions.",
    "Add metrics to your experience bullets, such as team sizes, speed improvements, or revenue impacts.",
    "Ensure your original document is uploaded in a single-column, standard layout."
  ]
}
`;

    try {
      const rawResponse = await callGroqAPI(prompt);
      const parsedData = extractAndParseJSON(rawResponse);
      setScorecard(parsedData);
    } catch (err) {
      setError(err.message || 'Failed to analyze the resume. Please check the inputs and your API key.');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score, max) => {
    const percent = (score / max) * 100;
    if (percent >= 80) return 'var(--accent-success)';
    if (percent >= 50) return 'var(--accent-warning)';
    return 'var(--accent-danger)';
  };

  const strokeRadius = 60;
  const strokeCircumference = 2 * Math.PI * strokeRadius;
  const getStrokeDashOffset = (score) => {
    if (!score) return strokeCircumference;
    const progress = score / 100;
    return strokeCircumference - progress * strokeCircumference;
  };

  return (
    <div className="container" style={{ paddingTop: '2rem' }}>
      <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', marginBottom: '0.5rem' }}>ATS Score Checker</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Upload your file document (.pdf, .docx, .txt) or paste text directly alongside a job description to audit core matching performance.
      </p>

      {!hasApiKey && (
        <div className="alert-box alert-warning">
          <div>
            You need a Groq API Key to check your ATS score.{' '}
            <button 
              onClick={openSettings} 
              style={{ background: 'none', border: 'none', color: '#ffaf3f', textDecoration: 'underline', cursor: 'pointer', fontWeight: 600 }}
            >
              Configure Settings Key
            </button>
          </div>
        </div>
      )}

      <div className="workspace-layout">
        <div className="glass-card">
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={18} style={{ color: 'var(--accent-primary)' }} /> Input Details
          </h3>
          <form onSubmit={handleSubmit}>
            
            {/* File Upload Attachment Area */}
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Upload Document File (.pdf, .docx, .txt)</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: '2px dashed var(--border-color)',
                  borderRadius: '10px',
                  padding: '1.5rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: 'rgba(255,255,255,0.02)',
                  transition: 'border-color 0.2s, background 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent-primary)';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-color)';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                }}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  accept=".pdf,.docx,.doc,.txt" 
                  style={{ display: 'none' }} 
                />
                {uploading ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                    <Loader className="loading-pulse" size={24} style={{ animation: 'spin 1s linear infinite', color: 'var(--accent-primary)' }} />
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Extracting core text contents...</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                    <Upload size={24} style={{ color: 'var(--text-secondary)' }} />
                    <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Click to choose or drop resume file</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Supports PDF, Word (DOCX/DOC), and Text files</span>
                  </div>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Resume Text Content (Extracted or Pasted)</label>
              <textarea
                className="form-control"
                style={{ minHeight: '180px' }}
                placeholder="Upload a document above or paste the raw text of your resume here manually..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Paste Job Description</label>
              <textarea
                className="form-control"
                style={{ minHeight: '180px' }}
                placeholder="Paste the job description or requirement list here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="alert-box alert-danger" style={{ marginTop: '1rem' }}>
                <ShieldAlert size={18} style={{ flexShrink: 0 }} />
                <div>{error}</div>
              </div>
            )}

            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading || uploading}
              style={{ width: '100%', marginTop: '1rem' }}
            >
              {loading ? (
                <>
                  <Loader className="loading-pulse" size={16} style={{ animation: 'spin 1s linear infinite' }} /> Generating Audit...
                </>
              ) : (
                'Calculate ATS Score'
              )}
            </button>
          </form>
        </div>

        <div style={{ minHeight: '100%' }}>
          {loading ? (
            <div className="glass-card" style={{ height: '100%', minHeight: '400px', display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '2.5rem' }}>
              <div style={{ alignSelf: 'center' }} className="radial-score-container">
                <svg className="radial-svg">
                  <circle className="radial-bg" cx="75" cy="75" r={strokeRadius} />
                </svg>
                <div className="score-text">
                  <Loader className="loading-pulse" size={24} style={{ animation: 'spin 1s linear infinite' }} />
                </div>
              </div>
              <div className="skeleton-title loading-pulse" style={{ alignSelf: 'center', width: '30%' }}></div>
              <div className="skeleton-text loading-pulse"></div>
              <div className="skeleton-text loading-pulse" style={{ width: '80%' }}></div>
              <div className="skeleton-text loading-pulse"></div>
            </div>
          ) : scorecard ? (
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <div className="score-summary">
                <div className="radial-score-container">
                  <svg className="radial-svg">
                    <circle className="radial-bg" cx="75" cy="75" r={strokeRadius} />
                    <circle 
                      className="radial-progress" 
                      cx="75" 
                      cy="75" 
                      r={strokeRadius} 
                      stroke={getScoreColor(scorecard.overall_score, 100)}
                      strokeDasharray={strokeCircumference}
                      strokeDashoffset={getStrokeDashOffset(scorecard.overall_score)}
                    />
                  </svg>
                  <div className="score-text">
                    <span className="score-num">{scorecard.overall_score}</span>
                    <span className="score-max">out of 100</span>
                  </div>
                </div>
                <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-heading)' }}>
                  Overall ATS Compatibility
                </h3>
              </div>

              <div className="table-container">
                <table className="score-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Score</th>
                      <th>Feedback</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scorecard.categories?.map((cat, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 600, fontSize: '0.9rem' }}>{cat.name}</td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ fontWeight: 700 }}>{cat.score}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>/{cat.max}</span>
                          <div style={{ display: 'block', marginTop: '0.25rem' }}>
                            <div className="score-bar-bg">
                              <div 
                                className="score-bar-fill" 
                                style={{ 
                                  width: `${(cat.score / cat.max) * 100}%`,
                                  backgroundColor: getScoreColor(cat.score, cat.max)
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '250px' }}>
                          {cat.feedback}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
                <h4 className="panel-title">
                  <ListPlus size={16} style={{ color: 'var(--accent-secondary)' }} /> Missing Keywords
                </h4>
                {scorecard.missing_keywords && scorecard.missing_keywords.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                    {scorecard.missing_keywords.map((kw, idx) => (
                      <span key={idx} className="keyword-badge">{kw}</span>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    No missing keywords detected! Your resume aligns very well with the job vocabulary.
                  </p>
                )}
              </div>

              <div style={{ textAlign: 'left' }}>
                <h4 className="panel-title">
                  <AlertTriangle size={16} style={{ color: 'var(--accent-warning)' }} /> Recommended Improvements
                </h4>
                {scorecard.top_fixes && scorecard.top_fixes.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {scorecard.top_fixes.map((fix, idx) => (
                      <div key={idx} className="fix-item">
                        <CheckSquare size={16} />
                        <span>{fix}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--accent-success)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Award size={16} /> Perfect! No layout or structural flaws identified.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="glass-card" style={{ height: '100%', minHeight: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>
              <AlertTriangle size={48} style={{ color: 'var(--border-color-focus)', marginBottom: '1.5rem', opacity: 0.5 }} />
              <h3 style={{ fontSize: '1.25rem', color: '#fff', marginBottom: '0.5rem' }}>Ready for Audit</h3>
              <p style={{ maxWidth: '350px', fontSize: '0.9rem' }}>
                Select a file document or drop text directly alongside your target job requirements, then calculate to execute.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}