import React, { useState, useRef } from 'react';
import AudioVisualizer from './AudioVisualizer';

export default function MicTestFlow({ onComplete }) {
  const [status, setStatus] = useState('idle'); // idle, requesting, noise, recording, analyzing, pass, fail
  const [stream, setStream] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [metrics, setMetrics] = useState(null);

  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const noiseRMSRef = useRef(0);
  const signalRMSRef = useRef(0);
  const clipSamplesRef = useRef(0);
  const totalSamplesRef = useRef(0);

  const startTest = async () => {
    clipSamplesRef.current = 0;
    totalSamplesRef.current = 0;
    try {
      setStatus('requesting');
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream(micStream);
      
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const sampleRate = audioCtxRef.current.sampleRate;
      
      if (sampleRate < 16000) {
        throw new Error(`Sample rate too low: ${sampleRate}Hz. Minimum required is 16000Hz.`);
      }

      const source = audioCtxRef.current.createMediaStreamSource(micStream);
      const analyser = audioCtxRef.current.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Phase 1: Noise calibration
      setStatus('noise');
      await recordPhase(2000, true);

      // Phase 2: Speech test
      setStatus('recording');
      await recordPhase(4000, false);

      // Phase 3: Analyze
      setStatus('analyzing');
      analyzeResults();

    } catch (err) {
      setStatus('fail');
      setErrorMsg(err.message || 'Microphone access denied or device error.');
    }
  };

  const recordPhase = (duration, isNoise) => {
    return new Promise((resolve) => {
      const startTime = Date.now();
      const bufferLength = analyserRef.current.fftSize;
      const dataArray = new Float32Array(bufferLength);
      let totalRMS = 0;
      let iterations = 0;

      const checkAudio = () => {
        if (Date.now() - startTime >= duration) {
          const avgRMS = totalRMS / iterations;
          if (isNoise) noiseRMSRef.current = avgRMS;
          else signalRMSRef.current = avgRMS;
          resolve();
          return;
        }

        analyserRef.current.getFloatTimeDomainData(dataArray);
        
        let sumSquares = 0;
        for (let i = 0; i < bufferLength; i++) {
          const val = dataArray[i];
          sumSquares += val * val;
          if (!isNoise) {
            totalSamplesRef.current++;
            if (Math.abs(val) > 0.99) clipSamplesRef.current++;
          }
        }
        
        totalRMS += Math.sqrt(sumSquares / bufferLength);
        iterations++;
        requestAnimationFrame(checkAudio);
      };
      
      checkAudio();
    });
  };

  const analyzeResults = () => {
    // Stop tracks
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      setStream(null);
    }
    
    // Calculate SNR in dB
    const snr = 20 * Math.log10(signalRMSRef.current / (noiseRMSRef.current || 0.0001));
    const clipRatio = totalSamplesRef.current > 0 ? clipSamplesRef.current / totalSamplesRef.current : 0;
    const clipped = clipRatio > 0.02;

    setMetrics({ snr: snr.toFixed(1), clipped });

    if (clipped) {
      setStatus('fail');
      setErrorMsg('Clipping detected. Your voice is distorting. Please move the microphone slightly further away.');
    } else if (snr < 15) {
      setStatus('fail');
      setErrorMsg('Signal-to-Noise Ratio too low. We detected too much background noise. Please move to a quieter room or speak louder.');
    } else {
      setStatus('pass');
    }
  };

  const renderContent = () => {
    switch (status) {
      case 'idle':
        return (
          <>
            <p className="premium-subtitle text-center">We need to ensure your microphone meets AI training quality standards.</p>
            <button className="premium-btn" onClick={startTest}>Start Device Test</button>
          </>
        );
      case 'requesting':
        return <p className="text-center">Requesting microphone permissions...</p>;
      case 'noise':
        return (
          <div className="text-center animate-fade-in">
            <h3 className="text-xl font-bold mb-2">Shhh...</h3>
            <p className="premium-subtitle">Measuring background noise (2s)...</p>
            <AudioVisualizer stream={stream} />
          </div>
        );
      case 'recording':
        return (
          <div className="text-center animate-fade-in">
            <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--accent-primary)' }}>Speak Now</h3>
            <p className="premium-subtitle">Please say your full name clearly into the mic.</p>
            <AudioVisualizer stream={stream} />
          </div>
        );
      case 'analyzing':
        return <p className="text-center animate-fade-in">Analyzing audio quality...</p>;
      case 'pass':
        return (
          <div className="text-center animate-fade-in">
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
            <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--success)' }}>Test Passed!</h3>
            <p className="premium-subtitle text-sm">SNR: {metrics?.snr} dB | No clipping detected</p>
            <button className="premium-btn mt-4" onClick={onComplete}>Unlock Dashboard</button>
          </div>
        );
      case 'fail':
        return (
          <div className="text-center animate-fade-in">
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⚠️</div>
            <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--error)' }}>Test Failed</h3>
            <p className="premium-error justify-center">{errorMsg}</p>
            {metrics && <p className="text-xs text-slate-500 mt-2">Diagnostic - SNR: {metrics.snr} dB | Clipped: {metrics.clipped ? 'Yes' : 'No'}</p>}
            <button className="premium-btn premium-btn-secondary mt-6" onClick={() => setStatus('idle')}>Try Again</button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="premium-glass-panel">
      <h2 className="premium-title text-center mb-6">Microphone Check</h2>
      <div style={{ minHeight: '200px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {renderContent()}
      </div>
    </div>
  );
}
