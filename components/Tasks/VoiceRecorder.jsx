import React, { useState, useRef, useEffect } from 'react';
import AudioVisualizer from '@/components/DeviceTest/AudioVisualizer';

export default function VoiceRecorder({ onRecordingStart, onRecordingStop, onSubmit }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [stream, setStream] = useState(null);
  const [clipping, setClipping] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const timerRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    return () => {
      stopStreams();
      clearInterval(timerRef.current);
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  const stopStreams = () => {
    if (stream) stream.getTracks().forEach(t => t.stop());
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close();
    }
  };

  const startRecording = async () => {
    try {
      setAudioUrl(null);
      setClipping(false);
      audioChunksRef.current = [];

      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream(micStream);
      
      // Setup MediaRecorder
      mediaRecorderRef.current = new MediaRecorder(micStream);
      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        onSubmit(audioBlob); // Pass blob up if needed
      };

      // Setup Quality Monitoring
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioCtxRef.current.createMediaStreamSource(micStream);
      const analyser = audioCtxRef.current.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      const monitorQuality = () => {
        const dataArray = new Float32Array(analyser.fftSize);
        analyser.getFloatTimeDomainData(dataArray);
        let isClipped = false;
        for (let i = 0; i < dataArray.length; i++) {
          if (Math.abs(dataArray[i]) > 0.99) {
            isClipped = true;
            break;
          }
        }
        if (isClipped) setClipping(true);
        animationRef.current = requestAnimationFrame(monitorQuality);
      };
      monitorQuality();

      // Start Recording
      mediaRecorderRef.current.start();
      setIsRecording(true);
      onRecordingStart();

      // Timer
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      alert("Microphone access denied or device error.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      onRecordingStop();
      stopStreams();
      clearInterval(timerRef.current);
      cancelAnimationFrame(animationRef.current);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="premium-glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      
      {/* Top Bar: Visualizer & Alerts */}
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          {stream && isRecording ? (
            <AudioVisualizer stream={stream} />
          ) : (
            <div style={{ height: '80px', background: 'rgba(0,0,0,0.3)', borderRadius: '8px', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              {audioUrl ? 'Recording Saved' : 'Mic Idle'}
            </div>
          )}
          
          {/* Clipping Alert Overlay */}
          {clipping && isRecording && (
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(239, 68, 68, 0.2)', border: '2px solid var(--error)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--error)', fontWeight: 'bold' }}>
              ⚠️ CLIPPING DETECTED: Move mic further away
            </div>
          )}
        </div>
      </div>

      {/* Bottom Bar: Controls & Playback */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {!isRecording ? (
            <button className="premium-btn" style={{ width: '150px', background: 'var(--error)' }} onClick={startRecording}>
              🔴 Start Record
            </button>
          ) : (
            <button className="premium-btn" style={{ width: '150px', background: 'var(--text-muted)' }} onClick={stopRecording}>
              ⏹️ Stop
            </button>
          )}
          <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: isRecording ? 'var(--error)' : 'var(--text-primary)' }}>
            {formatTime(recordingTime)}
          </span>
        </div>

        {audioUrl && !isRecording && (
          <audio src={audioUrl} controls style={{ height: '40px' }} />
        )}
      </div>

    </div>
  );
}
