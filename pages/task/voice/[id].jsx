import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuthGuard } from '@/lib/useAuthGuard';
import VoiceRecorder from '@/components/Tasks/VoiceRecorder';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { saveProgress, loadProgress } from '@/lib/taskProgress';
import { uploadRecording } from '@/lib/uploadRecording';
import { getCachedContent, setCachedContent } from '@/lib/dailyContent';
import { mergeAudioBlobs } from '@/lib/mergeAudio';

const STREAK_UNLOCK = 14;
const BASIC_CATEGORIES = ['Legal', 'Business', 'General', 'News'];
const ALL_CATEGORIES = ['Medical', 'Legal', 'Business', 'General', 'News'];
const CATEGORY_COLORS = { Medical: '#06b6d4', Legal: '#8b5cf6', Business: '#f59e0b', General: '#10b981', News: '#ef4444' };

function pickCategory(streak) {
  const pool = streak >= STREAK_UNLOCK ? ALL_CATEGORIES : BASIC_CATEGORIES;
  const dayOfYear = Math.floor(Date.now() / 86400000);
  return pool[dayOfYear % pool.length];
}

function chunkArray(arr, n) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += n) chunks.push(arr.slice(i, i + n));
  return chunks;
}

export default function VoiceTaskPage() {
  const ready = useAuthGuard();
  const router = useRouter();
  const { id } = router.query;

  const [task, setTask] = useState(null);
  const [portions, setPortions] = useState([]);
  const [contentLoading, setContentLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [category, setCategory] = useState('General');

  const [currentPortion, setCurrentPortion] = useState(0);
  const [currentScript, setCurrentScript] = useState(0);

  // allScriptBlobs[portionIdx][scriptIdx] = Blob — in-memory only, reset on refresh
  const [allScriptBlobs, setAllScriptBlobs] = useState({});
  // mergedPortionBlobs[portionIdx] = merged WAV Blob — kept for final combine at submit
  const [mergedPortionBlobs, setMergedPortionBlobs] = useState({});

  const [portionPaths, setPortionPaths] = useState({});
  const [completedPortions, setCompletedPortions] = useState(new Set());
  const [submittedPortions, setSubmittedPortions] = useState(new Set()); // locked after submit
  const [currentBlob, setCurrentBlob] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [recorderKey, setRecorderKey] = useState(0);

  const [submitStatus, setSubmitStatus] = useState('idle');
  const [submitMsg, setSubmitMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    document.body.classList.add('premium-theme');
    return () => document.body.classList.remove('premium-theme');
  }, []);

  useEffect(() => {
    if (!id) return;
    async function loadAll() {
      setContentLoading(true);

      const { data: { user } } = await supabase.auth.getUser();
      let userProfile = null;
      if (user) {
        const { data } = await supabase.from('users').select('native_language,current_streak,tier').eq('id', user.id).maybeSingle();
        userProfile = data;
        setProfile(data);
      }

      const streak = userProfile?.current_streak || 0;
      const language = userProfile?.native_language || 'English';
      const cat = pickCategory(streak);
      setCategory(cat);

      let loadedTask = null;
      if (id.includes('-')) {
        const { data } = await supabase.from('daily_user_tasks').select('*, tasks(*)').eq('id', id).maybeSingle();
        if (data) loadedTask = data;
      }
      setTask(loadedTask);

      const dbContent = loadedTask?.tasks?.content_payload?.paragraphs || loadedTask?.tasks?.content_payload?.sentences;
      if (dbContent && dbContent.length >= 4) {
        setPortions(chunkArray(dbContent, Math.ceil(dbContent.length / 4)));
      } else {
        let generated = await getCachedContent('voice');
        if (!generated) {
          try {
            const res = await fetch('/api/generate-content', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ taskType: 'voice', count: 20, language, category: cat }),
            });
            const data = await res.json();
            if (data.content && Array.isArray(data.content) && data.content.length >= 4) {
              generated = data.content;
              await setCachedContent('voice', generated);
            }
          } catch { /* fall through to fallback */ }
        }
        setPortions(generated?.length >= 4 ? chunkArray(generated, 5) : getFallbackPortions());
      }

      const state = await loadProgress(id);
      if (state) {
        if (typeof state.currentPortion === 'number') setCurrentPortion(state.currentPortion);
        if (typeof state.currentScript === 'number') setCurrentScript(state.currentScript);
        if (Array.isArray(state.completedPortions)) setCompletedPortions(new Set(state.completedPortions));
        if (state.portionPaths && typeof state.portionPaths === 'object') setPortionPaths(state.portionPaths);
        if (Array.isArray(state.submittedPortions)) setSubmittedPortions(new Set(state.submittedPortions));
      }

      setContentLoading(false);
    }
    loadAll();
  }, [id]);

  useEffect(() => {
    if (!id || contentLoading) return;
    saveProgress(id, 'voice', {
      currentPortion,
      currentScript,
      completedPortions: [...completedPortions],
      portionPaths,
      submittedPortions: [...submittedPortions],
    });
  }, [id, currentPortion, currentScript, completedPortions, portionPaths, submittedPortions, contentLoading]);

  function getFallbackPortions() {
    return [
      ['The defendant entered a plea of not guilty before the presiding judge. Legal proceedings were scheduled for the following month. Both parties agreed to the terms of mediation. The attorney filed a motion to dismiss the case. A final hearing date was set for early spring.'],
      ['The quarterly earnings report exceeded analyst expectations by a wide margin. Revenue growth was driven primarily by the technology sector. Operating costs were reduced through strategic restructuring. Shareholders responded positively to the announcement. The board approved a dividend increase for the coming year.'],
      ['The weather forecast predicted heavy rainfall throughout the weekend. Local authorities issued an advisory for residents in low-lying areas. Emergency services were placed on standby as a precaution. Residents were advised to stock up on essential supplies. Schools and public offices remained open with limited services.'],
      ['The annual sports championship drew record attendance this year. Athletes from across the country competed in multiple events. The host city prepared months in advance for the large-scale event. Media coverage reached a global audience of millions. The closing ceremony celebrated achievements across all sporting disciplines.'],
    ];
  }

  const totalPortions = portions.length || 4;
  const currentScripts = portions[currentPortion] || [];
  const currentParagraph = currentScripts[currentScript] || '';

  const portionScriptBlobs = allScriptBlobs[currentPortion] || {};
  const recordedCount = currentScripts.filter((_, i) => !!portionScriptBlobs[i]).length;
  const allScriptsRecorded = recordedCount === currentScripts.length && currentScripts.length > 0;
  const canCompletePorton = allScriptsRecorded && !completedPortions.has(currentPortion);

  function goToScript(scriptIdx) {
    setCurrentScript(scriptIdx);
    setCurrentBlob((allScriptBlobs[currentPortion] || {})[scriptIdx] || null);
    setRecorderKey(prev => prev + 1);
    setIsRecording(false);
  }

  function goToPorton(idx) {
    setCurrentPortion(idx);
    setCurrentScript(0);
    setCurrentBlob((allScriptBlobs[idx] || {})[0] || null);
    setRecorderKey(prev => prev + 1);
    setIsRecording(false);
  }

  async function handleCompletePorton() {
    setIsUploading(true);
    let path = portionPaths[currentPortion] || null;
    if (!path) {
      const blobs = currentScripts.map((_, i) => portionScriptBlobs[i]).filter(Boolean);
      if (blobs.length > 0) {
        try {
          const mergedBlob = await mergeAudioBlobs(blobs);
          setMergedPortionBlobs(prev => ({ ...prev, [currentPortion]: mergedBlob }));
          path = await uploadRecording(mergedBlob, 'voice', currentPortion, task?.task_id || task?.id || id);
        } catch (e) {
          console.error('Merge/upload failed:', e.message);
        }
      }
    }
    const newPaths = { ...portionPaths, ...(path ? { [currentPortion]: path } : {}) };
    const newCompleted = new Set([...completedPortions, currentPortion]);

    // Find next incomplete portion
    let nextPortion = currentPortion;
    for (let i = 0; i < portions.length; i++) {
      if (!newCompleted.has(i)) { nextPortion = i; break; }
    }

    // Save immediately with the new values — don't rely on the useEffect timing
    await saveProgress(id, 'voice', {
      currentPortion: nextPortion,
      currentScript: 0,
      completedPortions: [...newCompleted],
      portionPaths: newPaths,
      submittedPortions: [...submittedPortions],
    });

    setPortionPaths(newPaths);
    setCompletedPortions(newCompleted);
    setIsUploading(false);
    goToPorton(nextPortion);
  }

  const payout = task?.tasks?.base_pay || 1.00;
  // Only count portions not yet submitted (new work since last submit)
  const newPortions = [...completedPortions].filter(i => !submittedPortions.has(i));
  const earnedPayout = ((newPortions.length / totalPortions) * parseFloat(payout)).toFixed(2);

  const handleSubmit = async () => {
    if (newPortions.length === 0) return;
    setSubmitStatus('submitting');
    setSubmitMsg('');
    setErrorMsg('');

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');
      const { data: { session } } = await supabase.auth.getSession();

      // Only submit newly completed portions (not already submitted ones)
      const portionData = newPortions.sort()
        .map(i => ({ portionIdx: i, path: portionPaths[i], blob: mergedPortionBlobs[i] }))
        .filter(d => d.path);

      if (portionData.length === 0) throw new Error('No recordings found. Please re-record.');

      let fileUrls = [];

      if (portionData.length === 1) {
        fileUrls = [{ portion: portionData[0].portionIdx, path: portionData[0].path }];
      } else {
        // Get blobs: use in-memory if available, otherwise re-fetch from storage
        let blobsToMerge = portionData.map(d => d.blob);
        if (blobsToMerge.some(b => !b)) {
          setSubmitMsg('Fetching recordings...');
          const res = await fetch('/api/my-signed-url', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
            body: JSON.stringify({ paths: portionData.map(d => d.path) }),
          });
          const { urls } = await res.json();
          blobsToMerge = await Promise.all(urls.map(({ url }) => url ? fetch(url).then(r => r.blob()) : null));
          blobsToMerge = blobsToMerge.filter(Boolean);
        }

        if (blobsToMerge.length >= 2) {
          setSubmitMsg('Combining all portions...');
          try {
            const finalBlob = await mergeAudioBlobs(blobsToMerge);
            const finalPath = await uploadRecording(finalBlob, 'voice', 'combined', task?.task_id || task?.id || id);
            fileUrls = [{ portion: -1, path: finalPath }];
          } catch (e) {
            console.error('Final merge failed, using individual paths:', e);
            fileUrls = portionData.map(d => ({ portion: d.portionIdx, path: d.path }));
          }
        } else {
          fileUrls = portionData.map(d => ({ portion: d.portionIdx, path: d.path }));
        }
      }
      setSubmitMsg('');

      const { data: submission, error: subErr } = await supabase
        .from('submissions')
        .insert({ user_id: user.id, task_id: task?.task_id || null, status: 'pending_review', payout_amount: earnedPayout, file_urls: fileUrls })
        .select().single();

      if (subErr) throw subErr;

      if (task?.id) {
        await supabase.from('daily_user_tasks').update({ status: 'completed' }).eq('id', task.id);
      }

      const title = (task?.tasks?.title || 'Voice Recording').replace(/\s*\([^)]*\)\s*/g, '').trim();
      await supabase.from('wallet_transactions').insert({
        user_id: user.id, submission_id: submission.id, type: 'earning',
        amount: earnedPayout, status: 'pending',
        description: `Voice Task – ${title} (${completedPortions.size}/${totalPortions} portions)`,
      });

      const { data: profileData } = await supabase.from('users').select('wallet_pending').eq('id', user.id).single();
      await supabase.from('users')
        .update({ wallet_pending: (parseFloat(profileData?.wallet_pending) || 0) + parseFloat(earnedPayout) })
        .eq('id', user.id);

      // Lock submitted portions — find next uncompleted to resume from
      const newSubmitted = new Set([...submittedPortions, ...newPortions]);
      let nextPortion = [...Array(totalPortions).keys()].find(i => !newSubmitted.has(i)) ?? currentPortion;
      await saveProgress(id, 'voice', {
        currentPortion: nextPortion,
        currentScript: 0,
        completedPortions: [...completedPortions],
        portionPaths,
        submittedPortions: [...newSubmitted],
      });
      setSubmittedPortions(newSubmitted);
      setSubmitStatus('submitted');
    } catch (err) {
      setErrorMsg(err.message || 'Submission failed. Please try again.');
      setSubmitStatus('error');
      setSubmitMsg('');
    }
  };

  if (!ready) return null;

  if (contentLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-subtle)', borderTop: '3px solid var(--accent-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: 'var(--text-secondary)' }}>Generating today's scripts with AI...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (submitStatus === 'submitted') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="premium-glass-panel animate-fade-in" style={{ textAlign: 'center', padding: '3rem 2rem', maxWidth: '480px' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
          <h2 className="premium-title">Task Submitted!</h2>
          <p className="premium-subtitle" style={{ marginBottom: '0.5rem' }}>
            {completedPortions.size}/{totalPortions} portions submitted for review.
          </p>
          <p style={{ color: 'var(--accent-secondary)', fontWeight: '600', marginBottom: '2rem' }}>
            +${earnedPayout} pending in your wallet
          </p>
          <Link href="/dashboard"><button className="premium-btn">Return to Dashboard</button></Link>
        </div>
      </div>
    );
  }

  const rawTitle = task?.tasks?.title || 'Voice Recording';
  const displayTitle = rawTitle.replace(/\s*\([^)]*\)\s*/g, '').trim();

  return (
    <div style={{ minHeight: '100vh', padding: '2rem', maxWidth: '960px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
            <h1 className="premium-title" style={{ fontSize: '1.8rem', margin: 0 }}>{displayTitle}</h1>
            <span style={{
              padding: '0.2rem 0.65rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: '700',
              background: `${CATEGORY_COLORS[category]}22`, color: CATEGORY_COLORS[category],
              border: `1px solid ${CATEGORY_COLORS[category]}44`, textTransform: 'uppercase', letterSpacing: '0.06em',
            }}>{category}</span>
          </div>
          <p className="premium-subtitle" style={{ margin: 0 }}>
            Language: {profile?.native_language || 'English'} · {totalPortions} portions × {currentScripts.length} scripts each
          </p>
        </div>
        <Link href="/dashboard">
          <button className="premium-btn premium-btn-secondary" style={{ width: 'auto' }}>Cancel</button>
        </Link>
      </div>

      {/* Portion tabs */}
      <div style={{ display: 'flex', gap: '0.6rem' }}>
        {portions.map((_, i) => {
          const submitted = submittedPortions.has(i);
          const done = completedPortions.has(i);
          const active = i === currentPortion;
          return (
            <button key={i}
              onClick={() => !submitted && goToPorton(i)}
              disabled={submitted}
              style={{
                flex: 1, padding: '0.65rem 0.5rem', borderRadius: '10px', border: 'none',
                cursor: submitted ? 'not-allowed' : 'pointer',
                fontWeight: '700', fontSize: '0.85rem', transition: 'all 0.2s',
                background: submitted ? 'rgba(16,185,129,0.08)' : done ? 'rgba(16,185,129,0.18)' : active ? 'var(--accent-primary)' : 'var(--border-subtle)',
                color: submitted ? 'rgba(52,211,153,0.5)' : done ? 'var(--success)' : active ? '#fff' : 'var(--text-muted)',
                outline: active ? '2px solid var(--accent-primary)' : 'none', outlineOffset: '2px',
              }}>
              {submitted ? '🔒 ' : done ? '✓ ' : ''}Portion {i + 1}
            </button>
          );
        })}
      </div>

      {/* Overall progress */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ flex: 1, height: '6px', background: 'var(--border-subtle)', borderRadius: '999px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${(completedPortions.size / totalPortions) * 100}%`, background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', borderRadius: '999px', transition: 'width 0.4s' }} />
        </div>
        <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
          {completedPortions.size}/{totalPortions} done
        </span>
      </div>

      {/* Script panel */}
      <div className="premium-glass-panel" style={{ padding: '2rem', flex: 1 }}>

        {/* Script header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Portion {currentPortion + 1} — Script {currentScript + 1} of {currentScripts.length}
              </span>
              <span style={{ fontSize: '0.72rem', fontWeight: '700', color: recordedCount === currentScripts.length ? 'var(--success)' : 'var(--text-muted)' }}>
                {recordedCount}/{currentScripts.length} recorded
              </span>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              {currentScripts.map((_, i) => {
                const recorded = !!portionScriptBlobs[i];
                const isActive = i === currentScript;
                return (
                  <div
                    key={i}
                    onClick={() => !isRecording && goToScript(i)}
                    style={{
                      width: '28px', height: '5px', borderRadius: '999px', cursor: isRecording ? 'default' : 'pointer',
                      background: recorded ? 'var(--success)' : isActive ? 'var(--accent-primary)' : 'var(--border-subtle)',
                      transition: 'background 0.2s',
                    }}
                  />
                );
              })}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => goToScript(Math.max(currentScript - 1, 0))}
              disabled={currentScript === 0 || isRecording}
              className="premium-btn premium-btn-secondary"
              style={{ width: 'auto', padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
            >← Prev</button>
            <button
              onClick={() => goToScript(Math.min(currentScript + 1, currentScripts.length - 1))}
              disabled={currentScript === currentScripts.length - 1 || isRecording}
              className="premium-btn premium-btn-secondary"
              style={{ width: 'auto', padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
            >Next →</button>
          </div>
        </div>

        {/* Script text */}
        <p style={{
          fontSize: '1.3rem', lineHeight: '2', fontWeight: '400', margin: 0, letterSpacing: '0.01em',
          color: isRecording ? 'var(--text-primary)' : 'rgba(255,255,255,0.8)',
          transition: 'color 0.3s ease',
        }}>
          {currentParagraph}
        </p>
      </div>

      {/* Recorder — hidden for submitted (locked) portions */}
      {submittedPortions.has(currentPortion) ? (
        <div className="premium-glass-panel" style={{ padding: '1.5rem', textAlign: 'center', color: 'rgba(52,211,153,0.6)', fontSize: '0.95rem' }}>
          🔒 Portion {currentPortion + 1} has been submitted and is locked.
        </div>
      ) : (
        <VoiceRecorder
          key={recorderKey}
          onRecordingStart={() => setIsRecording(true)}
          onRecordingStop={() => setIsRecording(false)}
          onSubmit={(blob) => {
            setCurrentBlob(blob);
            setAllScriptBlobs(prev => ({
              ...prev,
              [currentPortion]: { ...(prev[currentPortion] || {}), [currentScript]: blob },
            }));
          }}
        />
      )}

      {/* Portion complete + submit row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>

        {canCompletePorton ? (
          <button
            className="premium-btn"
            style={{ flex: 1, background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.4)', color: 'var(--success)', opacity: isUploading ? 0.7 : 1 }}
            onClick={handleCompletePorton}
            disabled={isUploading}
          >
            {isUploading ? 'Merging & Uploading...' : `✓ Mark Portion ${currentPortion + 1} Complete`}
          </button>
        ) : (
          <div style={{ flex: 1, padding: '0.75rem 1rem', borderRadius: '10px', background: 'var(--border-subtle)', fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            {completedPortions.has(currentPortion)
              ? `Portion ${currentPortion + 1} complete ✓`
              : `Record all ${currentScripts.length} scripts (${recordedCount}/${currentScripts.length} done)`}
          </div>
        )}

        <button
          className="premium-btn"
          style={{ width: '220px' }}
          disabled={newPortions.length === 0 || submitStatus === 'submitting'}
          onClick={handleSubmit}
        >
          {submitStatus === 'submitting'
            ? (submitMsg || 'Submitting...')
            : newPortions.length > 0
              ? `Submit ${newPortions.length} portion${newPortions.length > 1 ? 's' : ''} — +$${earnedPayout}`
              : 'Complete a portion first'}
        </button>
      </div>

      {submitStatus === 'error' && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '8px', padding: '0.75rem 1rem', color: 'var(--error)', fontSize: '0.9rem' }}>
          {errorMsg}
        </div>
      )}

    </div>
  );
}
