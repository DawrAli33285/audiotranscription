import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Upload, Download, Copy, Trash2, Play, Pause, Volume2 } from 'lucide-react';

const TranscriptionApp = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('realtime');
  const [audioTranscript, setAudioTranscript] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    // Initialize Web Speech API for real-time transcription
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPart = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcriptPart + ' ';
          } else {
            interimTranscript += transcriptPart;
          }
        }

        setTranscript(prev => prev + finalTranscript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };
    }
  }, []);

  const startRecording = async () => {
    try {
      setIsRecording(true);
      
      if (recognitionRef.current) {
        recognitionRef.current.start();
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.start();
    } catch (error) {
      console.error('Error starting recording:', error);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('audio/')) {
      setAudioFile(file);
      setAudioTranscript('');
    }
  };

  const processAudioFile = () => {
    if (!audioFile) return;
    
    setIsProcessing(true);
    
    // Simulate audio processing (in a real app, you'd send this to a transcription service)
    setTimeout(() => {
      setAudioTranscript(`This is a simulated transcription of the audio file "${audioFile.name}". In a real implementation, this would be processed by a speech-to-text service like Google Cloud Speech API, AWS Transcribe, or Azure Speech Services. The transcription would appear here with timestamps and speaker identification if available.

Key features would include:
- Accurate speech recognition
- Multiple speaker detection
- Timestamp synchronization
- Punctuation and formatting
- Support for multiple languages
- Background noise filtering`);
      setIsProcessing(false);
    }, 3000);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const downloadTranscript = (text, filename) => {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const clearTranscript = () => {
    if (activeTab === 'realtime') {
      setTranscript('');
    } else {
      setAudioTranscript('');
      setAudioFile(null);
    }
  };

  const toggleAudioPlayback = () => {
    if (!audioFile) return;
    
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      if (audioRef.current) {
        audioRef.current.play();
      } else {
        const audio = new Audio(URL.createObjectURL(audioFile));
        audioRef.current = audio;
        audio.play();
        audio.onended = () => setIsPlaying(false);
      }
    }
    setIsPlaying(!isPlaying);
  };

  const appStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #581c87 0%, #1e3a8a 50%, #312e81 100%)',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  };

  const headerStyle = {
    background: 'rgba(0, 0, 0, 0.2)',
    backdropFilter: 'blur(16px)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
  };

  const containerStyle = {
    maxWidth: '1152px',
    margin: '0 auto',
    padding: '0 24px'
  };

  const logoStyle = {
    width: '40px',
    height: '40px',
    background: 'linear-gradient(135deg, #a855f7, #ec4899)',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  };

  const tabContainerStyle = {
    display: 'flex',
    gap: '4px',
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(16px)',
    borderRadius: '12px',
    padding: '4px',
    marginBottom: '32px'
  };

  const getTabStyle = (isActive) => ({
    flex: 1,
    padding: '12px 24px',
    borderRadius: '8px',
    fontWeight: '500',
    transition: 'all 0.3s ease',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: isActive ? '#ffffff' : 'transparent',
    color: isActive ? '#581c87' : '#ffffff'
  });

  const cardStyle = {
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(16px)',
    borderRadius: '16px',
    padding: '32px',
    marginBottom: '24px'
  };

  const getRecordButtonStyle = () => ({
    width: '96px',
    height: '96px',
    borderRadius: '50%',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    transform: 'scale(1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: isRecording 
      ? '#ef4444' 
      : 'linear-gradient(135deg, #8b5cf6, #ec4899)',
    animation: isRecording ? 'pulse 2s infinite' : 'none'
  });

  const transcriptContainerStyle = {
    background: 'rgba(0, 0, 0, 0.2)',
    borderRadius: '8px',
    padding: '16px',
    minHeight: '200px',
    maxHeight: '400px',
    overflowY: 'auto',
    fontFamily: 'monospace',
    lineHeight: '1.6'
  };

  const buttonStyle = {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    background: '#3b82f6',
    color: 'white'
  };

  const successButtonStyle = {
    ...buttonStyle,
    background: '#10b981',
    color: 'white'
  };

  const dangerButtonStyle = {
    ...buttonStyle,
    background: '#ef4444',
    color: 'white'
  };

  const disabledButtonStyle = {
    ...buttonStyle,
    background: '#6b7280',
    color: 'white',
    cursor: 'not-allowed'
  };

  const uploadButtonStyle = {
    display: 'inline-block',
    padding: '12px 32px',
    background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
    color: 'white',
    fontWeight: '600',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    textDecoration: 'none'
  };

  const fileInfoStyle = {
    background: 'rgba(0, 0, 0, 0.2)',
    borderRadius: '8px',
    padding: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '16px'
  };

  const soundWaveStyle = {
    display: 'flex',
    gap: '4px',
    alignItems: 'center',
    justifyContent: 'center'
  };

  const getSoundBarStyle = (index) => ({
    width: '8px',
    height: '32px',
    background: '#a855f7',
    borderRadius: '4px',
    animation: isRecording ? `soundWave 0.8s ease-in-out infinite ${index * 0.1}s` : 'none'
  });

  const spinnerStyle = {
    width: '24px',
    height: '24px',
    border: '4px solid #8b5cf6',
    borderTop: '4px solid transparent',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  };

  // Add CSS animations
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
    
    @keyframes soundWave {
      0%, 100% { height: 32px; }
      50% { height: 16px; }
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    button:hover {
      transform: scale(1.05);
    }
    
    button:disabled:hover {
      transform: none;
    }
  `;
  document.head.appendChild(styleSheet);

  return (
    <div style={appStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <div style={{ ...containerStyle, paddingTop: '16px', paddingBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={logoStyle}>
                <Volume2 style={{ width: '24px', height: '24px', color: 'white' }} />
              </div>
              <div>
                <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: 'white', margin: 0 }}>
                  TranscribeAI
                </h1>
                <p style={{ color: '#c4b5fd', fontSize: '14px', margin: 0 }}>
                  Real-time & Audio File Transcription
                </p>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#c4b5fd', fontSize: '14px' }}>Professional Transcription</div>
              <div style={{ color: 'white', fontWeight: '600' }}>Powered by AI</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ ...containerStyle, paddingTop: '32px', paddingBottom: '32px' }}>
        {/* Tab Navigation */}
        <div style={tabContainerStyle}>
          <button
            onClick={() => setActiveTab('realtime')}
            style={getTabStyle(activeTab === 'realtime')}
          >
            <Mic style={{ width: '20px', height: '20px', marginRight: '8px' }} />
            Real-time Transcription
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            style={getTabStyle(activeTab === 'upload')}
          >
            <Upload style={{ width: '20px', height: '20px', marginRight: '8px' }} />
            Audio File Upload
          </button>
        </div>

        {/* Real-time Transcription Tab */}
        {activeTab === 'realtime' && (
          <div>
            {/* Recording Controls */}
            <div style={cardStyle}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'center' }}>
                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    style={getRecordButtonStyle()}
                  >
                    {isRecording ? (
                      <MicOff style={{ width: '40px', height: '40px', color: 'white' }} />
                    ) : (
                      <Mic style={{ width: '40px', height: '40px', color: 'white' }} />
                    )}
                  </button>
                </div>
                <div style={{ marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: 'white', margin: '0 0 8px 0' }}>
                    {isRecording ? 'Recording in Progress...' : 'Click to Start Recording'}
                  </h2>
                  <p style={{ color: '#c4b5fd', margin: 0 }}>
                    {isRecording 
                      ? 'Speak clearly into your microphone. Transcription will appear below.'
                      : 'Grant microphone permission and start speaking for real-time transcription.'
                    }
                  </p>
                </div>
                {isRecording && (
                  <div style={soundWaveStyle}>
                    {[...Array(5)].map((_, i) => (
                      <div key={i} style={getSoundBarStyle(i)} />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Real-time Transcript Display */}
            <div style={cardStyle}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: '600', color: 'white', margin: 0 }}>
                  Live Transcript
                </h3>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => copyToClipboard(transcript)}
                    disabled={!transcript}
                    style={transcript ? primaryButtonStyle : disabledButtonStyle}
                  >
                    <Copy style={{ width: '16px', height: '16px' }} />
                    Copy
                  </button>
                  <button
                    onClick={() => downloadTranscript(transcript, 'realtime-transcript.txt')}
                    disabled={!transcript}
                    style={transcript ? successButtonStyle : disabledButtonStyle}
                  >
                    <Download style={{ width: '16px', height: '16px' }} />
                    Download
                  </button>
                  <button
                    onClick={clearTranscript}
                    disabled={!transcript}
                    style={transcript ? dangerButtonStyle : disabledButtonStyle}
                  >
                    <Trash2 style={{ width: '16px', height: '16px' }} />
                    Clear
                  </button>
                </div>
              </div>
              <div style={transcriptContainerStyle}>
                <div style={{ color: 'white', whiteSpace: 'pre-wrap' }}>
                  {transcript || (
                    <div style={{ color: '#9ca3af', fontStyle: 'italic' }}>
                      Your real-time transcription will appear here...
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Audio File Upload Tab */}
        {activeTab === 'upload' && (
          <div>
            {/* File Upload Area */}
            <div style={cardStyle}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'center' }}>
                  <div style={{
                    width: '96px',
                    height: '96px',
                    background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Upload style={{ width: '40px', height: '40px', color: 'white' }} />
                  </div>
                </div>
                <div>
                  <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: 'white', margin: '0 0 8px 0' }}>
                    Upload Audio File
                  </h2>
                  <p style={{ color: '#c4b5fd', margin: '0 0 24px 0' }}>
                    Support for MP3, WAV, M4A, and other audio formats
                  </p>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                    id="audio-upload"
                  />
                  <label htmlFor="audio-upload" style={uploadButtonStyle}>
                    Choose Audio File
                  </label>
                </div>
                
                {audioFile && (
                  <div style={fileInfoStyle}>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ color: 'white', fontWeight: '600' }}>{audioFile.name}</div>
                      <div style={{ color: '#c4b5fd', fontSize: '14px' }}>
                        {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={toggleAudioPlayback}
                        style={primaryButtonStyle}
                      >
                        {isPlaying ? <Pause style={{ width: '16px', height: '16px' }} /> : <Play style={{ width: '16px', height: '16px' }} />}
                      </button>
                      <button
                        onClick={processAudioFile}
                        disabled={isProcessing}
                        style={isProcessing ? disabledButtonStyle : successButtonStyle}
                      >
                        {isProcessing ? 'Processing...' : 'Transcribe'}
                      </button>
                    </div>
                  </div>
                )}
                
                {isProcessing && (
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '24px' }}>
                    <div style={spinnerStyle}></div>
                    <span style={{ color: 'white' }}>Processing audio file...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Audio File Transcript Display */}
            {audioTranscript && (
              <div style={cardStyle}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '20px', fontWeight: '600', color: 'white', margin: 0 }}>
                    Audio File Transcript
                  </h3>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => copyToClipboard(audioTranscript)}
                      style={primaryButtonStyle}
                    >
                      <Copy style={{ width: '16px', height: '16px' }} />
                      Copy
                    </button>
                    <button
                      onClick={() => downloadTranscript(audioTranscript, `${audioFile?.name || 'audio'}-transcript.txt`)}
                      style={successButtonStyle}
                    >
                      <Download style={{ width: '16px', height: '16px' }} />
                      Download
                    </button>
                    <button
                      onClick={clearTranscript}
                      style={dangerButtonStyle}
                    >
                      <Trash2 style={{ width: '16px', height: '16px' }} />
                      Clear
                    </button>
                  </div>
                </div>
                <div style={transcriptContainerStyle}>
                  <div style={{ color: 'white', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                    {audioTranscript}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        background: 'rgba(0, 0, 0, 0.2)',
        backdropFilter: 'blur(16px)',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        paddingTop: '32px',
        paddingBottom: '32px',
        marginTop: '48px'
      }}>
        <div style={{ ...containerStyle, textAlign: 'center' }}>
          <div style={{ color: '#c4b5fd', marginBottom: '8px' }}>
            Built with React • Web Speech API • Modern UI/UX
          </div>
          <div style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px' }}>
            Professional transcription solution for real-time and file-based audio processing
          </div>
        </div>
      </div>
    </div>
  );
};

export default TranscriptionApp;