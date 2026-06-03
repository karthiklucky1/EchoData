import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuthGuard } from '@/lib/useAuthGuard';
import VideoRecorder from '@/components/Tasks/VideoRecorder';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { saveProgress, loadProgress, clearProgress } from '@/lib/taskProgress';
import { uploadRecording } from '@/lib/uploadRecording';
import { getCachedContent, setCachedContent } from '@/lib/dailyContent';

const TASK_PAYOUT = 2.50;
const TOTAL_SCRIPTS = 3;
const STREAK_UNLOCK = 14;
const BASIC_CATEGORIES = ['Legal', 'Business', 'General', 'News'];
const ALL_CATEGORIES = ['Medical', 'Legal', 'Business', 'General', 'News'];
const CATEGORY_COLORS = { Medical: '#06b6d4', Legal: '#8b5cf6', Business: '#f59e0b', General: '#10b981', News: '#ef4444' };

function pickCategory(streak) {
  const pool = streak >= STREAK_UNLOCK ? ALL_CATEGORIES : BASIC_CATEGORIES;
  const dayOfYear = Math.floor(Date.now() / 86400000);
  return pool[dayOfYear % pool.length];
}


export default function VideoTaskPage() {
  const ready = useAuthGuard();
  const router = useRouter();
  const { id } = router.query;

  const [task, setTask] = useState(null);
  const [scripts, setScripts] = useState([]);
  const [contentLoading, setContentLoading] = useState(true);
  const [language, setLanguage] = useState('English');
  const [category, setCategory] = useState('General');

  // Progress — restored from localStorage
  const [currentScript, setCurrentScript] = useState(0);
  const [completedScripts, setCompletedScripts] = useState(new Set());
  const [recorderKey, setRecorderKey] = useState(0);

  const [isRecording, setIsRecording] = useState(false);
  const [currentBlob, setCurrentBlob] = useState(null);
  const [scriptPaths, setScriptPaths] = useState({});
  const [isUploading, setIsUploading] = useState(false);

  const [submitStatus, setSubmitStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    document.body.classList.add('premium-theme');
    return () => document.body.classList.remove('premium-theme');
  }, []);

  // Persist progress to Supabase
  useEffect(() => {
    if (!id || contentLoading) return;
    saveProgress(id, 'video', {
      currentScript,
      completedScripts: [...completedScripts],
      scriptPaths,
    });
  }, [id, currentScript, completedScripts, scriptPaths, contentLoading]);

  useEffect(() => {
    if (!id) return;

    async function loadAll() {
      setContentLoading(true);

      const { data: { user } } = await supabase.auth.getUser();
      let userLanguage = 'English';
      let cat = 'General';
      if (user) {
        const { data: prof } = await supabase.from('users').select('native_language,current_streak').eq('id', user.id).maybeSingle();
        userLanguage = prof?.native_language || 'English';
        cat = pickCategory(prof?.current_streak || 0);
      }
      setLanguage(userLanguage);
      setCategory(cat);

      let loadedTask = null;
      if (id.includes('-')) {
        const { data } = await supabase.from('daily_user_tasks').select('*, tasks(*)').eq('id', id).maybeSingle();
        if (data) loadedTask = data;
      }
      setTask(loadedTask);

      // Task already submitted — show completed screen immediately
      if (loadedTask?.status === 'completed') {
        setSubmitStatus('submitted');
        setContentLoading(false);
        return;
      }

      const dbScripts = loadedTask?.tasks?.content_payload?.paragraphs || loadedTask?.tasks?.content_payload?.sentences;
      if (dbScripts && dbScripts.length >= TOTAL_SCRIPTS) {
        setScripts(dbScripts.slice(0, TOTAL_SCRIPTS));
      } else {
        let generated = await getCachedContent('video');
        if (!generated) {
          try {
            const res = await fetch('/api/generate-content', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ taskType: 'video', count: TOTAL_SCRIPTS, language: userLanguage, category: cat }),
            });
            const data = await res.json();
            if (data.content?.length >= TOTAL_SCRIPTS) {
              generated = data.content;
              await setCachedContent('video', generated);
            }
          } catch { /* fall through to fallback */ }
        }
        setScripts(generated?.length >= TOTAL_SCRIPTS ? generated.slice(0, TOTAL_SCRIPTS) : getFallback());
      }

      // Restore saved progress from Supabase
      const state = await loadProgress(id);
      if (state) {
        if (typeof state.currentScript === 'number') setCurrentScript(state.currentScript);
        if (Array.isArray(state.completedScripts)) setCompletedScripts(new Set(state.completedScripts));
        if (state.scriptPaths && typeof state.scriptPaths === 'object') setScriptPaths(state.scriptPaths);
      }

      setContentLoading(false);
    }

    loadAll();
  }, [id]);

  function getFallback() {
    return [
      'Hello and welcome to today\'s recording session. I am here to complete the video task for the EchoData platform. Please ensure your face is clearly visible and well lit before proceeding. Speak each sentence clearly and at a natural pace. Thank you for your participation in this data collection project.',
      'The following information relates to a business communication exercise. Clear and professional speech is important in corporate settings. Ensure you are seated comfortably before beginning this segment. Maintain eye contact with the camera throughout the recording. Your submission will be reviewed by our quality assurance team.',
      'This is the final segment of today\'s video recording task. Take a moment to ensure your surroundings are quiet and free from distractions. Speak with confidence and at a measured pace throughout this paragraph. Each sentence should flow naturally into the next without long pauses. Thank you for completing all three segments of this session.',
    ];
  }

  function goToScript(idx) {
    setCurrentScript(idx);
    setCurrentBlob(null);
    setRecorderKey(k => k + 1);
    setIsRecording(false);
  }

  async function markScriptComplete() {
    setIsUploading(true);
    let path = scriptPaths[currentScript] || null;
    if (currentBlob && !path) {
      try {
        path = await uploadRecording(currentBlob, 'video', currentScript, task?.task_id || task?.id || id);
      } catch (e) {
        console.error('Upload failed:', e.message);
      }
    }
    const newPaths = { ...scriptPaths, ...(path ? { [currentScript]: path } : {}) };
    setScriptPaths(newPaths);
    const newCompleted = new Set([...completedScripts, currentScript]);
    setCompletedScripts(newCompleted);
    setIsUploading(false);
    // Auto-advance to next incomplete script
    for (let i = 0; i < TOTAL_SCRIPTS; i++) {
      if (!newCompleted.has(i)) {
        goToScript(i);
        break;
      }
    }
  }

  const allDone = completedScripts.size === TOTAL_SCRIPTS;
  const payout = task?.tasks?.base_pay || TASK_PAYOUT;

  async function handleSubmit() {
    if (!allDone) return;
    setSubmitStatus('submitting');
    setErrorMsg('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const fileUrls = [];
      for (const scriptIdx of completedScripts) {
        const path = scriptPaths[scriptIdx];
        if (path) fileUrls.push({ script: scriptIdx, path });
      }

      const { data: submission, error: subErr } = await supabase
        .from('submissions')
        .insert({ user_id: user.id, task_id: task?.task_id || null, status: 'pending_review', payout_amount: payout, file_urls: fileUrls })
        .select().single();
      if (subErr) throw subErr;

      if (task?.id) await supabase.from('daily_user_tasks').update({ status: 'completed' }).eq('id', task.id);

      const title = (task?.tasks?.title || 'Video Recording').replace(/\s*\([^)]*\)\s*/g, '').trim();
      await supabase.from('wallet_transactions').insert({
        user_id: user.id, submission_id: submission.id, type: 'earning',
        amount: payout, status: 'pending', description: `Video Task – ${title}`,
      });

      const { data: prof } = await supabase.from('users').select('wallet_pending').eq('id', user.id).single();
      await supabase.from('users').update({ wallet_pending: (parseFloat(prof?.wallet_pending) || 0) + parseFloat(payout) }).eq('id', user.id);

      await clearProgress(id);
      setSubmitStatus('submitted');
    } catch (err) {
      setErrorMsg(err.message || 'Submission failed.');
      setSubmitStatus('idle');
    }
  }

  if (!ready) return null;

  if (contentLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ width: '36px', height: '36px', border: '3px solid var(--border-subtle)', borderTop: '3px solid var(--accent-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Generating today's scripts with AI...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (submitStatus === 'submitted') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="premium-glass-panel animate-fade-in" style={{ textAlign: 'center', padding: '2.5rem 2rem', maxWidth: '420px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🎉</div>
          <h2 className="premium-title" style={{ marginBottom: '0.5rem' }}>Video Submitted!</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>All 3 scripts reviewed by AI</p>
          <p style={{ color: 'var(--accent-secondary)', fontWeight: '700', fontSize: '1.1rem', marginBottom: '1.5rem' }}>+${parseFloat(payout).toFixed(2)}</p>
          <Link href="/dashboard"><button className="premium-btn">Back to Dashboard</button></Link>
        </div>
      </div>
    );
  }

  const catColor = CATEGORY_COLORS[category] || '#10b981';
  const currentParagraph = scripts[currentScript] || '';
  const canComplete = (currentBlob || scriptPaths[currentScript]) && !completedScripts.has(currentScript);

  return (
    <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <h1 className="premium-title" style={{ fontSize: '1.3rem', margin: 0 }}>Video Recording</h1>
          <span style={{ padding: '0.15rem 0.55rem', borderRadius: '999px', fontSize: '0.68rem', fontWeight: '700', background: `${catColor}20`, color: catColor, border: `1px solid ${catColor}40` }}>{category}</span>
          <span style={{ padding: '0.15rem 0.55rem', borderRadius: '999px', fontSize: '0.68rem', fontWeight: '700', background: 'rgba(124,58,237,0.12)', color: 'var(--accent-primary)', border: '1px solid rgba(124,58,237,0.25)' }}>{language}</span>
        </div>
        <Link href="/dashboard">
          <button className="premium-btn premium-btn-secondary" style={{ width: 'auto', padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Cancel</button>
        </Link>
      </div>

      {/* Script tabs + progress */}
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        {scripts.map((_, i) => {
          const done = completedScripts.has(i);
          const active = i === currentScript;
          return (
            <button key={i} onClick={() => goToScript(i)} style={{
              padding: '0.4rem 1.1rem', borderRadius: '8px', border: 'none', cursor: 'pointer',
              fontWeight: '700', fontSize: '0.82rem', transition: 'all 0.2s',
              background: done ? 'rgba(16,185,129,0.18)' : active ? 'var(--accent-primary)' : 'var(--border-subtle)',
              color: done ? 'var(--success)' : active ? '#fff' : 'var(--text-muted)',
              outline: active ? '2px solid var(--accent-primary)' : 'none', outlineOffset: '2px',
            }}>{done ? '✓ ' : ''}Script {i + 1}</button>
          );
        })}
        <div style={{ flex: 1, height: '5px', background: 'var(--border-subtle)', borderRadius: '999px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${(completedScripts.size / TOTAL_SCRIPTS) * 100}%`, background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', borderRadius: '999px', transition: 'width 0.4s' }} />
        </div>
        <span style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
          {completedScripts.size}/{TOTAL_SCRIPTS}
        </span>
      </div>

      {/* Main layout: script left, recorder right */}
      <div className="grid-2" style={{ flex: 1 }}>

        {/* Script panel */}
        <div className="premium-glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              Script {currentScript + 1} of {TOTAL_SCRIPTS}
            </span>
            {completedScripts.has(currentScript) && (
              <span style={{ fontSize: '0.72rem', color: 'var(--success)', fontWeight: '700' }}>✓ Recorded</span>
            )}
            {isRecording && (
              <span style={{ fontSize: '0.72rem', color: 'var(--error)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--error)', display: 'inline-block', animation: 'pulse 1s infinite' }} />
                Recording
              </span>
            )}
          </div>
          <p style={{
            fontSize: '1.05rem', lineHeight: '1.9', fontWeight: '400', margin: 0,
            color: isRecording ? 'var(--text-primary)' : 'rgba(255,255,255,0.75)',
            transition: 'color 0.3s',
          }}>
            {currentParagraph}
          </p>
          <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }`}</style>
        </div>

        {/* Recorder panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <VideoRecorder
            key={recorderKey}
            onRecordingStart={() => setIsRecording(true)}
            onRecordingStop={() => setIsRecording(false)}
            onSubmit={(blob) => setCurrentBlob(blob)}
          />

          {/* Per-script complete button */}
          {canComplete ? (
            <button onClick={markScriptComplete} className="premium-btn" disabled={isUploading} style={{
              background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.4)', color: 'var(--success)', fontSize: '0.85rem', opacity: isUploading ? 0.7 : 1,
            }}>
              {isUploading ? 'Uploading...' : `✓ Mark Script ${currentScript + 1} Complete`}
            </button>
          ) : (
            <div style={{ padding: '0.6rem 0.9rem', borderRadius: '8px', background: 'var(--border-subtle)', fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              {completedScripts.has(currentScript)
                ? 'Script completed — pick next script above'
                : 'Record a video to complete this script'}
            </div>
          )}
        </div>
      </div>

      {/* Submit row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
        {!allDone ? (
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Complete all {TOTAL_SCRIPTS} scripts to submit · {TOTAL_SCRIPTS - completedScripts.size} remaining
          </span>
        ) : (
          <span style={{ fontSize: '0.82rem', color: 'var(--success)', fontWeight: '600' }}>
            All {TOTAL_SCRIPTS} scripts recorded — ready to submit
          </span>
        )}
        <button className="premium-btn" style={{ width: '200px' }}
          disabled={!allDone || submitStatus === 'submitting'} onClick={handleSubmit}>
          {submitStatus === 'submitting' ? 'Submitting...' : `Submit · +$${parseFloat(payout).toFixed(2)}`}
        </button>
      </div>

      {errorMsg && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '0.6rem 0.9rem', color: 'var(--error)', fontSize: '0.82rem' }}>
          {errorMsg}
        </div>
      )}
    </div>
  );
}
