import { useState, useEffect, useCallback } from 'https://esm.sh/react@18.3.1';
import { translations, languages, getTranslation } from './i18n.js';
import { compressImage, blobToDataURL } from './imageUtils.js';
import { savePhoto, getPhoto, clearPhotos, addToQueue, getPendingSubmissions, removeFromQueue, generateSubmissionId } from './db.js';
import { uploadSubmission, checkConnection } from './api.js';

// Angle definitions
const ANGLES = ['front', 'left', 'back', 'right'];
const ANGLE_ICONS = {
  front: '⬛',
  left: '◀',
  back: '⬜',
  right: '▶'
};

// Hook for translation
function useT(lang) {
  return useCallback((key) => getTranslation(lang, key), [lang]);
}

// Welcome Screen
function WelcomeScreen({ t, onStart, lang, setLang }) {
  return (
    <div className="screen welcome-screen">
      <div className="welcome-content">
        <div className="logo-wrap">
          <img src="./public/trion-logo.png" alt="TRION" className="logo-icon" />
        </div>
        <h1 className="welcome-title">What are you?</h1>
        <div className="row">
          <button className="btn btn-primary btn-large" onClick={() => onStart('designer')}>🛠 Designer</button>
          <button className="btn btn-primary btn-large" onClick={() => onStart('investor')}>💼 Investor</button>
        </div>
      </div>
      <div className="lang-selector">
        <label>{t('language')}:</label>
        <select value={lang} onChange={(e) => setLang(e.target.value)}>
          {languages.map(l => (
            <option key={l.code} value={l.code}>{l.name}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

// Camera Capture Screen
function CaptureScreen({ t, photos, setPhotos, currentAngle, setCurrentAngle, onNext, onBack }) {
  const [stream, setStream] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [preview, setPreview] = useState(null);
  const videoRef = useCallback(node => {
    if (node) {
      if (stream instanceof MediaStream) {
        node.srcObject = stream;
      } else {
        node.srcObject = null;
      }
    }
  }, [stream]);

  const angle = ANGLES[currentAngle];
  const hasPhoto = !!photos[angle];

  // Start camera
  useEffect(() => {
    let activeStream = null;
    
    async function startCamera() {
      try {
        activeStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
        setStream(activeStream);
        setCameraError(null);
      } catch (err) {
        console.error('Camera error:', err);
        setCameraError(err.name === 'NotAllowedError' ? t('permissionDenied') : t('cameraError'));
      }
    }
    
    startCamera();
    
    return () => {
      if (activeStream instanceof MediaStream) {
        activeStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Load existing photo preview
  useEffect(() => {
    if (photos[angle]) {
      blobToDataURL(photos[angle]).then(setPreview);
    } else {
      setPreview(null);
    }
  }, [angle, photos]);

  const capturePhoto = async () => {
    if (!stream) return;
    
    const video = document.querySelector('.capture-video');
    if (!video) return;
    
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      
      try {
        // Compress image
        const compressed = await compressImage(blob);
        
        // Save to IndexedDB
        await savePhoto(angle, compressed);
        
        // Update state
        setPhotos(prev => ({ ...prev, [angle]: compressed }));
        
        // Show preview
        const dataUrl = await blobToDataURL(compressed);
        setPreview(dataUrl);
      } catch (err) {
        console.error('Capture error:', err);
      }
    }, 'image/jpeg', 0.95);
  };

  const uploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      await savePhoto(angle, compressed);
      setPhotos(prev => ({ ...prev, [angle]: compressed }));
      setPreview(await blobToDataURL(compressed));
    } catch (err) {
      console.error('Upload error:', err);
    }
  };

  const retakePhoto = () => {
    setPhotos(prev => {
      const updated = { ...prev };
      delete updated[angle];
      return updated;
    });
    setPreview(null);
  };

  const goToAngle = (index) => {
    if (index >= 0 && index < ANGLES.length) {
      setCurrentAngle(index);
    }
  };

  const allPhotosCaptur = ANGLES.every(a => photos[a]);

  return (
    <div className="screen capture-screen">
      <div className="capture-header">
        <button className="btn-icon" onClick={onBack}>←</button>
        <h2>{t('captureTitle')}</h2>
        <span className="photo-count">{Object.keys(photos).length}/4</span>
      </div>

      <div className="angle-tabs">
        {ANGLES.map((a, i) => (
          <button
            key={a}
            className={`angle-tab ${currentAngle === i ? 'active' : ''} ${photos[a] ? 'done' : ''}`}
            onClick={() => goToAngle(i)}
          >
            <span className="angle-icon">{photos[a] ? '✓' : ANGLE_ICONS[a]}</span>
            <span className="angle-name">{t(`angle${a.charAt(0).toUpperCase() + a.slice(1)}`)}</span>
          </button>
        ))}
      </div>

      <div className="capture-viewport">
        {cameraError ? (
          <div className="camera-error">
            <p>{cameraError}</p>
          </div>
        ) : preview ? (
          <img src={preview} alt={angle} className="photo-preview" />
        ) : (
          <>
            <video
              ref={videoRef}
              className="capture-video"
              autoPlay
              playsInline
              muted
            />
            <div className="capture-guide">
              <div className="guide-frame"></div>
              <p className="guide-text">{t('positionGuide')}</p>
            </div>
          </>
        )}
      </div>

      <div className="angle-instruction">
        <div className="angle-diagram">
          {ANGLES.map((a, i) => (
            <span 
              key={a} 
              className={`diagram-dot ${a === angle ? 'current' : ''} ${photos[a] ? 'captured' : ''}`}
              style={{
                transform: `rotate(${i * 90}deg) translateY(-30px)`
              }}
            />
          ))}
          <span className="diagram-center">📦</span>
        </div>
      </div>

      <div className="capture-actions">
        {hasPhoto ? (
          <button className="btn btn-secondary btn-large" onClick={retakePhoto}>
            {t('retake')}
          </button>
        ) : (
          <button 
            className="btn btn-capture btn-large" 
            onClick={capturePhoto}
            disabled={!stream || cameraError}
          >
            <span className="capture-ring"></span>
          </button>
        )}
        {!hasPhoto && (
          <label className="btn btn-secondary btn-large">
            Upload
            <input type="file" accept="image/*" hidden onChange={uploadPhoto} />
          </label>
        )}
      </div>

      <div className="capture-nav">
        <button 
          className="btn btn-secondary"
          onClick={() => goToAngle(currentAngle - 1)}
          disabled={currentAngle === 0}
        >
          {t('previous')}
        </button>
        {currentAngle < 3 ? (
          <button 
            className="btn btn-primary"
            onClick={() => goToAngle(currentAngle + 1)}
            disabled={!hasPhoto}
          >
            {t('next')}
          </button>
        ) : (
          <button 
            className="btn btn-primary"
            onClick={onNext}
            disabled={!allPhotosCaptur}
          >
            {t('next')}
          </button>
        )}
      </div>
    </div>
  );
}

// Details Screen (voice + dimensions)
function DetailsScreen({ t, voice, setVoice, dimensions, setDimensions, onSubmit, onBack, submitting }) {
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [voicePreview, setVoicePreview] = useState(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      const chunks = [];
      
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setVoice(blob);
        setVoicePreview(URL.createObjectURL(blob));
        stream.getTracks().forEach(track => track.stop());
      };
      
      recorder.start();
      setMediaRecorder(recorder);
      setRecording(true);
    } catch (err) {
      console.error('Mic error:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && recording) {
      mediaRecorder.stop();
      setRecording(false);
    }
  };

  const clearVoice = () => {
    setVoice(null);
    if (voicePreview) {
      URL.revokeObjectURL(voicePreview);
      setVoicePreview(null);
    }
  };

  const updateDimension = (key, value) => {
    const num = value === '' ? '' : parseInt(value, 10) || 0;
    setDimensions(prev => ({ ...prev, [key]: num }));
  };

  return (
    <div className="screen details-screen">
      <div className="capture-header">
        <button className="btn-icon" onClick={onBack} disabled={submitting}>←</button>
        <h2>{t('details')}</h2>
        <span></span>
      </div>

      <div className="details-content">
        {/* Voice Recording */}
        <section className="detail-section">
          <h3>{t('voiceRecord')}</h3>
          {voice && voicePreview ? (
            <div className="voice-preview">
              <audio src={voicePreview} controls />
              <button className="btn btn-secondary btn-small" onClick={clearVoice}>✕</button>
            </div>
          ) : (
            <button 
              className={`btn btn-voice ${recording ? 'recording' : ''}`}
              onClick={recording ? stopRecording : startRecording}
            >
              <span className="mic-icon">{recording ? '⏹' : '🎤'}</span>
              {recording ? t('stopRecording') : t('startRecording')}
            </button>
          )}
        </section>

        {/* Dimensions */}
        <section className="detail-section">
          <h3>{t('dimensions')}</h3>
          <div className="dimension-diagram">
            <div className="dim-box">
              <span className="dim-label dim-length">↔ {t('length')}</span>
              <span className="dim-label dim-width">↕ {t('width')}</span>
              <span className="dim-label dim-height">⤡ {t('height')}</span>
            </div>
          </div>
          <div className="dimension-inputs">
            <div className="dim-input-group">
              <label>{t('length')}</label>
              <div className="dim-input-wrap">
                <input 
                  type="number" 
                  inputMode="numeric"
                  placeholder="0"
                  value={dimensions.length || ''}
                  onChange={(e) => updateDimension('length', e.target.value)}
                />
                <span>{t('cm')}</span>
              </div>
            </div>
            <div className="dim-input-group">
              <label>{t('width')}</label>
              <div className="dim-input-wrap">
                <input 
                  type="number"
                  inputMode="numeric"
                  placeholder="0"
                  value={dimensions.width || ''}
                  onChange={(e) => updateDimension('width', e.target.value)}
                />
                <span>{t('cm')}</span>
              </div>
            </div>
            <div className="dim-input-group">
              <label>{t('height')}</label>
              <div className="dim-input-wrap">
                <input 
                  type="number"
                  inputMode="numeric"
                  placeholder="0"
                  value={dimensions.height || ''}
                  onChange={(e) => updateDimension('height', e.target.value)}
                />
                <span>{t('cm')}</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="details-submit">
        <button 
          className="btn btn-primary btn-large btn-submit"
          onClick={onSubmit}
          disabled={submitting}
        >
          {submitting ? t('submitting') : t('submit')}
        </button>
      </div>
    </div>
  );
}

// Success Screen
function SuccessScreen({ t, onReset }) {
  return (
    <div className="screen success-screen">
      <div className="success-content">
        <div className="success-icon">✓</div>
        <h1>{t('success')}</h1>
        <p>{t('successMessage')}</p>
        <button className="btn btn-primary btn-large" onClick={onReset}>
          {t('submitAnother')}
        </button>
      </div>
    </div>
  );
}

// Upload Progress Overlay
function UploadOverlay({ t, progress, offline }) {
  return (
    <div className="upload-overlay">
      <div className="upload-modal">
        {offline ? (
          <>
            <div className="offline-icon">📵</div>
            <h3>{t('offline')}</h3>
            <p>{t('offlineMessage')}</p>
          </>
        ) : (
          <>
            <div className="progress-ring">
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" className="progress-bg" />
                <circle 
                  cx="50" cy="50" r="45" 
                  className="progress-fill"
                  strokeDasharray={`${progress * 2.83} 283`}
                />
              </svg>
              <span className="progress-text">{progress}%</span>
            </div>
            <h3>{t('uploadProgress')}</h3>
          </>
        )}
      </div>
    </div>
  );
}

// Main App
export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('artisan-lang') === 'fr' ? 'fr' : 'en');
  const [screen, setScreen] = useState('welcome'); // welcome, capture, details, success
  const [userRole, setUserRole] = useState(null);
  const [photos, setPhotos] = useState({});
  const [currentAngle, setCurrentAngle] = useState(0);
  const [voice, setVoice] = useState(null);
  const [dimensions, setDimensions] = useState({ length: '', width: '', height: '' });
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [offline, setOffline] = useState(!navigator.onLine);
  
  const t = useT(lang);

  // Save language preference
  useEffect(() => {
    localStorage.setItem('artisan-lang', lang);
  }, [lang]);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Retry queue when coming online
  useEffect(() => {
    if (!offline) {
      retryPendingSubmissions();
    }
  }, [offline]);

  const retryPendingSubmissions = async () => {
    try {
      const pending = await getPendingSubmissions() || [];
      for (const item of pending) {
        try {
          await uploadSubmission(item, () => {});
          await removeFromQueue(item.id);
        } catch (err) {
          console.error('Retry failed:', err);
        }
      }
    } catch (err) {
      console.error('Queue processing error:', err);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setUploadProgress(0);

    const submissionId = generateSubmissionId();
    const submission = {
      id: submissionId,
      photos,
      voice,
      dimensions: dimensions.length || dimensions.width || dimensions.height ? dimensions : null
    };

    try {
      // Check connection
      const isOnline = await checkConnection();
      
      if (!isOnline) {
        // Queue for later
        await addToQueue(submission);
        setOffline(true);
        
        // Still show success (queued)
        setTimeout(() => {
          setSubmitting(false);
          resetForm();
          setScreen('success');
        }, 1500);
        return;
      }

      // Upload with progress
      await uploadSubmission(submission, setUploadProgress);
      
      // Clear local storage
      await clearPhotos();
      
      // Success
      setSubmitting(false);
      resetForm();
      setScreen('success');
      
    } catch (err) {
      console.error('Submit error:', err);
      
      // Queue for retry
      alert('Saving to the database failed: ' + (err?.message || err) + '\nYour design is kept and will retry.');
      await addToQueue(submission);
      
      // Show offline state briefly then success (queued)
      setOffline(true);
      setTimeout(() => {
        setSubmitting(false);
        setOffline(false);
        resetForm();
        setScreen('success');
      }, 2000);
    }
  };

  const resetForm = () => {
    setPhotos({});
    setCurrentAngle(0);
    setVoice(null);
    setDimensions({ length: '', width: '', height: '' });
    setUploadProgress(0);
  };

  const handleReset = () => {
    resetForm();
    setScreen('welcome');
  };

  return (
    <div className="app" data-screen={screen}>
      {screen === 'welcome' && (
        <WelcomeScreen 
          t={t} 
          onStart={(role) => { setUserRole(role); setScreen('capture'); }} 
          lang={lang}
          setLang={setLang}
        />
      )}
      
      {screen === 'capture' && (
        <CaptureScreen
          t={t}
          photos={photos}
          setPhotos={setPhotos}
          currentAngle={currentAngle}
          setCurrentAngle={setCurrentAngle}
          onNext={() => setScreen('details')}
          onBack={() => setScreen('welcome')}
        />
      )}
      
      {screen === 'details' && (
        <DetailsScreen
          t={t}
          voice={voice}
          setVoice={setVoice}
          dimensions={dimensions}
          setDimensions={setDimensions}
          onSubmit={handleSubmit}
          onBack={() => setScreen('capture')}
          submitting={submitting}
        />
      )}
      
      {screen === 'success' && (
        <SuccessScreen t={t} onReset={handleReset} />
      )}

      {submitting && (
        <UploadOverlay t={t} progress={uploadProgress} offline={offline} />
      )}
    </div>
  );
}
