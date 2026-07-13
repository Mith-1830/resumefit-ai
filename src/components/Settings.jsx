import React, { useState, useEffect } from 'react';
import { X, Key, Eye, EyeOff, ExternalLink, Lock, Check } from 'lucide-react';
import { getStoredApiKey, setStoredApiKey } from '../utils/groq';

export default function Settings({ isOpen, onClose, onKeySaved }) {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setApiKey(getStoredApiKey());
      setIsSaved(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    setStoredApiKey(apiKey);
    setIsSaved(true);
    if (onKeySaved) {
      onKeySaved(apiKey.trim());
    }
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="glass-card modal-content" 
        onClick={(e) => e.stopPropagation()}
        style={{ borderTop: '4px solid var(--accent-primary)' }}
      >
        <button className="modal-close" onClick={onClose} aria-label="Close Settings">
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div className="feature-icon-wrapper" style={{ margin: 0, padding: '0.5rem' }}>
            <Key size={20} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>API Settings</h2>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
          ResumeFit AI is built on a **Bring-Your-Own-Key** architecture. Your API key is stored safely inside your browser's local storage and is sent directly to Groq's API servers.
        </p>

        <form onSubmit={handleSave}>
          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label">Groq API Key</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type={showKey ? 'text' : 'password'}
                className="form-control"
                style={{ paddingRight: '3rem' }}
                placeholder="gsk_..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                style={{
                  position: 'absolute',
                  right: '1rem',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div 
            className="alert-box alert-warning" 
            style={{ fontSize: '0.85rem', padding: '0.75rem 1rem', marginBottom: '1.5rem' }}
          >
            <Lock size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              Don't have an API key? You can get a key from{' '}
              <a 
                href="https://console.groq.com/keys" 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
              >
                Groq Console <ExternalLink size={12} />
              </a>.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button 
              type="submit" 
              className={`btn ${isSaved ? 'btn-success' : 'btn-primary'}`}
              disabled={isSaved}
            >
              {isSaved ? (
                <>
                  <Check size={18} /> Saved!
                </>
              ) : (
                'Save Key'
              )}
            </button>
          </div>
        </form>

        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: '#fff' }}>Quick Instructions:</h3>
          <ol style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <li>Go to the Groq Console and sign in with your account.</li>
            <li>Click <strong>Create API Key</strong>, enter a name, and copy the generated key string.</li>
            <li>Paste it here, click <strong>Save Key</strong>, and you're ready to start using both features!</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
