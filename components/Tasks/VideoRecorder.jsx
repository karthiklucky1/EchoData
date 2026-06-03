import React, { useState, useRef, useEffect } from 'react';

export default function VideoRecorder({ onRecordingStart, onRecordingStop, onSubmit }) {
  const [isRecording, setIsRecording] = useState(false);
  const [videoUrl, setVideoUrl] = useState(null);
  const [stream, setStream] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);

  const videoRef = useRef(null);
  const playbackRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    // Start camera feed on mount
    const initCamera = async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
      } catch (e) {
        alert("Camera or microphone access denied.");
      }
    };
    initCamera();

    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
      clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startRecording = () => {
    if (!stream) return;
    setVideoUrl(null);
    chunksRef.current = [];

    mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'video/webm' });
    mediaRecorderRef.current.ondataavailable = e => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      setVideoUrl(URL.createObjectURL(blob));
      onSubmit(blob);
    };

    mediaRecorderRef.current.start();
    setIsRecording(true);
    onRecordingStart();

    setRecordingTime(0);
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      onRecordingStop();
      clearInterval(timerRef.current);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="premium-glass-panel" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
      
      {/* Video Feed */}
      <div style={{ flex: 1, background: '#000', borderRadius: '12px', overflow: 'hidden', position: 'relative' }}>
        {!videoUrl ? (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} 
          />
        ) : (
          <video 
            ref={playbackRef} 
            src={videoUrl} 
            controls 
            style={{ width: '100%', height: '100%', objectFit: 'contain' }} 
          />
        )}

        {isRecording && (
          <div style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(239,68,68,0.8)', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '16px', fontSize: '0.85rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'white', animation: 'pulse 1.5s infinite' }} />
            REC {formatTime(recordingTime)}
          </div>
        )}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        {!isRecording ? (
          <button className="premium-btn" style={{ width: '200px', background: 'var(--error)' }} onClick={startRecording}>
            {videoUrl ? '🔴 Retake Video' : '🔴 Start Record'}
          </button>
        ) : (
          <button className="premium-btn" style={{ width: '200px', background: 'var(--text-muted)' }} onClick={stopRecording}>
            ⏹️ Stop
          </button>
        )}
      </div>

    </div>
  );
}
