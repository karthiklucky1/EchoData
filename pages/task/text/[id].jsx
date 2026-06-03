import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { saveProgress, loadProgress, clearProgress } from '@/lib/taskProgress';
import { getCachedContent, setCachedContent } from '@/lib/dailyContent';

const TASK_PAYOUT = 0.80;

const ALL_LANGUAGES = [
  'English', 'Spanish', 'Hindi', 'French', 'Mandarin', 'German',
  'Arabic', 'Portuguese', 'Japanese', 'Korean', 'Italian',
  'Russian', 'Tamil', 'Telugu', 'Bengali', 'Swahili',
];

const CATEGORIES = [
  { key: 'General',  color: '#10b981', icon: '🌍' },
  { key: 'News',     color: '#ef4444', icon: '📰' },
  { key: 'Business', color: '#f59e0b', icon: '💼' },
  { key: 'Legal',    color: '#8b5cf6', icon: '⚖️'  },
  { key: 'Medical',  color: '#06b6d4', icon: '🏥' },
];

function chunkArray(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

function countSentences(text) {
  return text.split(/[.!?]+/).filter(s => s.trim().length > 2).length;
}

const MIN_SENTENCES = 5;

export default function TextTaskPage() {
  const ready = useAuthGuard();
  const router = useRouter();
  const { id } = router.query;

  const [phase, setPhase] = useState('setup');
  const [fromLang, setFromLang] = useState('English');
  const [toLang, setToLang] = useState('Spanish');
  const [fromExpanded, setFromExpanded] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('General');
  const [task, setTask] = useState(null);

  const [portions, setPortions] = useState([]);
  const [currentPortion, setCurrentPortion] = useState(0);
  const [currentPhrase, setCurrentPhrase] = useState(0);
  const [answers, setAnswers] = useState({});
  const [completedPortions, setCompletedPortions] = useState(new Set());

  const [submitStatus, setSubmitStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    document.body.classList.add('premium-theme');
    return () => document.body.classList.remove('premium-theme');
  }, []);

  useEffect(() => {
    if (!id || !id.includes('-')) return;
    supabase.from('daily_user_tasks').select('*, tasks(*)').eq('id', id).maybeSingle()
      .then(({ data }) => { if (data) setTask(data); });
  }, [id]);

  async function handleStart() {
    setPhase('loading');

    // Restore saved progress for this task
    const state = await loadProgress(id);
    if (state) {
      if (state.fromLang) setFromLang(state.fromLang);
      if (state.toLang) setToLang(state.toLang);
      if (state.selectedCategory) setSelectedCategory(state.selectedCategory);
      if (typeof state.currentPortion === 'number') setCurrentPortion(state.currentPortion);
      if (typeof state.currentPhrase === 'number') setCurrentPhrase(state.currentPhrase);
      if (state.answers) setAnswers(state.answers);
      if (Array.isArray(state.completedPortions)) setCompletedPortions(new Set(state.completedPortions));
      if (Array.isArray(state.portions) && state.portions.length >= 2) {
        setPortions(state.portions);
        setPhase('task');
        return;
      }
    }

    const dbContent = task?.tasks?.content_payload?.paragraphs;
    if (dbContent && dbContent.length >= 2) {
      setPortions(chunkArray(dbContent, 5));
      setPhase('task');
      return;
    }
    const cacheExtra = `${selectedCategory}-${fromLang}`;
    let generated = await getCachedContent('text', cacheExtra);
    if (!generated) {
      try {
        const res = await fetch('/api/generate-content', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ taskType: 'text', count: 10, language: fromLang, category: selectedCategory }),
        });
        const data = await res.json();
        if (data.content?.length >= 2) {
          generated = data.content;
          await setCachedContent('text', generated, cacheExtra);
        }
      } catch { /* fall through to fallback */ }
    }
    setPortions(generated?.length >= 2 ? chunkArray(generated, 5) : getFallback());
    setPhase('task');
  }

  function getFallback() {
    return [
      [
        'The local government announced a new infrastructure plan last week. The project aims to improve roads and public transport. Officials expect construction to begin within six months. Funding has been secured from both public and private sources. Residents are encouraged to attend community meetings for details.',
        'Many schools are adopting technology-based learning tools this year. Tablets and interactive whiteboards are being introduced in classrooms. Teachers received special training to use these systems. Students report higher engagement with digital materials. Parents access online portals to monitor their child\'s progress.',
        'Healthy eating habits play a significant role in long-term well-being. Nutritionists recommend a balanced diet rich in vegetables and proteins. Regular meal timing contributes to better digestion and energy levels. Processed foods should be consumed in moderation. Staying hydrated throughout the day supports overall bodily functions.',
        'The annual cultural festival attracted thousands of visitors this year. Musicians, dancers, and artisans showcased their talents over three days. Local vendors offered traditional dishes to eager crowds. The event featured exhibitions highlighting regional history. Organizers plan to expand the festival next year.',
        'Renewable energy sources are becoming increasingly affordable worldwide. Solar panels and wind turbines are installed at record rates. Governments offer incentives to households switching to clean energy. Energy companies invest heavily in battery storage technology. Experts predict renewables will dominate the market within a decade.',
      ],
      [
        'Public libraries are adapting their services to modern community needs. Digital borrowing allows readers to access books from home. Libraries also host workshops, language classes, and coding sessions. These services help bridge gaps for communities with limited resources. Funding campaigns are underway to expand these programs.',
        'Space exploration has entered a new era driven by private companies. Reusable rockets have dramatically reduced the cost of reaching orbit. Missions to the Moon and Mars are planned for the coming decade. International collaborations expand our understanding of the solar system. Young scientists increasingly choose careers in aerospace.',
        'Urban gardens are transforming unused city spaces into productive green areas. Community members come together to grow vegetables, herbs, and flowers. These gardens improve air quality and provide fresh produce locally. They also serve as educational spaces for children. City councils offer grants to support urban gardening projects.',
        'Mental health awareness has grown significantly in recent years. Campaigns encourage people to speak openly about emotional struggles. Workplaces are introducing wellness programs and counseling support. Schools teach students how to manage stress and build resilience. Experts emphasize that mental health matters as much as physical health.',
        'Advances in artificial intelligence are changing how businesses operate. Automated systems handle tasks that once required large teams. Customer service chatbots resolve queries around the clock. Data analysis tools help companies make faster decisions. Employees are being upskilled to work alongside intelligent systems.',
      ],
    ];
  }

  const aKey = (p, f) => `${p}-${f}`;
  const getAns = (p, f) => answers[aKey(p, f)] || '';
  const setAns = (p, f, v) => setAnswers(prev => ({ ...prev, [aKey(p, f)]: v }));
  const isValid = t => countSentences(t) >= MIN_SENTENCES;

  const currentPhrases = portions[currentPortion] || [];
  const currentParagraph = currentPhrases[currentPhrase] || '';
  const currentAnswer = getAns(currentPortion, currentPhrase);
  const sentCount = countSentences(currentAnswer);
  const allValid = currentPhrases.length > 0 && currentPhrases.every((_, i) => isValid(getAns(currentPortion, i)));
  const canComplete = allValid && !completedPortions.has(currentPortion);

  function markComplete() {
    setCompletedPortions(prev => new Set([...prev, currentPortion]));
  }

  // Persist progress whenever task state changes
  useEffect(() => {
    if (!id || phase !== 'task' || portions.length === 0) return;
    saveProgress(id, 'text', {
      fromLang, toLang, selectedCategory,
      currentPortion, currentPhrase,
      answers, portions,
      completedPortions: [...completedPortions],
    });
  }, [id, phase, fromLang, toLang, selectedCategory, currentPortion, currentPhrase, answers, portions, completedPortions]);

  const totalPortions = portions.length || 2;
  const payout = task?.tasks?.base_pay || TASK_PAYOUT;
  const earnedPayout = ((completedPortions.size / totalPortions) * parseFloat(payout)).toFixed(2);
  const langLabel = `${fromLang} → ${toLang}`;

  async function handleSubmit() {
    if (completedPortions.size === 0) return;
    setSubmitStatus('submitting');
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');
      const textContent = Array.from(completedPortions).flatMap(pIdx =>
        (portions[pIdx] || []).map((para, fIdx) =>
          `${fromLang}: ${para}\n${toLang}: ${getAns(pIdx, fIdx)}`
        )
      ).join('\n\n---\n\n');
      const { data: sub, error: subErr } = await supabase.from('submissions')
        .insert({ user_id: user.id, task_id: task?.task_id || null, status: 'pending_review', text_content: textContent, payout_amount: earnedPayout })
        .select().single();
      if (subErr) throw subErr;
      if (task?.id) await supabase.from('daily_user_tasks').update({ status: 'completed' }).eq('id', task.id);
      await supabase.from('wallet_transactions').insert({
        user_id: user.id, submission_id: sub.id, type: 'earning',
        amount: earnedPayout, status: 'pending',
        description: `Writing – ${langLabel} (${selectedCategory}) ${completedPortions.size}/${totalPortions}`,
      });
      const { data: prof } = await supabase.from('users').select('wallet_pending').eq('id', user.id).single();
      await supabase.from('users').update({ wallet_pending: (parseFloat(prof?.wallet_pending) || 0) + parseFloat(earnedPayout) }).eq('id', user.id);
      await clearProgress(id);
      setSubmitStatus('submitted');
    } catch (err) {
      setErrorMsg(err.message || 'Submission failed.');
      setSubmitStatus('idle');
    }
  }

  if (!ready) return null;

  const catObj = CATEGORIES.find(c => c.key === selectedCategory) || CATEGORIES[0];

  // ── SETUP ──────────────────────────────────────────────────────────────────
  if (phase === 'setup') {
    return (
      <div style={{ minHeight: '100vh', padding: '2rem', maxWidth: '580px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="premium-title" style={{ fontSize: '1.4rem', margin: 0 }}>Writing Task Setup</h1>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>2 portions · 5 paragraphs each · min 5 sentences</p>
          </div>
          <Link href="/dashboard">
            <button className="premium-btn premium-btn-secondary" style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.82rem' }}>Cancel</button>
          </Link>
        </div>

        {/* Two-panel language selector */}
        <div className="premium-glass-panel" style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.75rem' }}>
            Select Languages
          </div>

          <div className="lang-picker">

            {/* FROM side */}
            <div style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
              <div style={{ padding: '0.4rem 0.6rem', background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>From</div>

              {/* Collapsed: show selected lang, click to expand */}
              {!fromExpanded ? (
                <button
                  onClick={() => setFromExpanded(true)}
                  style={{
                    width: '100%', padding: '0.65rem 0.75rem', border: 'none', cursor: 'pointer', textAlign: 'left',
                    background: 'rgba(124,58,237,0.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    fontSize: '0.9rem', fontWeight: '700', color: 'var(--accent-primary)',
                  }}
                >
                  {fromLang}
                  <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>▾ change</span>
                </button>
              ) : (
                <div style={{ maxHeight: '200px', overflowY: 'auto', scrollbarWidth: 'thin' }}>
                  {ALL_LANGUAGES.map(lang => (
                    <button key={lang} onClick={() => { setFromLang(lang); setFromExpanded(false); }}
                      style={{
                        width: '100%', padding: '0.5rem 0.75rem', border: 'none', cursor: 'pointer', textAlign: 'left',
                        fontSize: '0.85rem', fontWeight: lang === fromLang ? '700' : '400', transition: 'background 0.1s',
                        background: lang === fromLang ? 'rgba(124,58,237,0.18)' : 'transparent',
                        color: lang === fromLang ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        borderLeft: lang === fromLang ? '2px solid var(--accent-primary)' : '2px solid transparent',
                      }}
                    >{lang}</button>
                  ))}
                </div>
              )}
            </div>

            {/* Arrow */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: 'var(--text-muted)' }}>→</div>

            {/* TO side — always open */}
            <div style={{ borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
              <div style={{ padding: '0.4rem 0.6rem', background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>To</div>
              <div style={{ maxHeight: '200px', overflowY: 'auto', scrollbarWidth: 'thin' }}>
                {ALL_LANGUAGES.filter(l => l !== fromLang).map(lang => (
                  <button key={lang} onClick={() => setToLang(lang)}
                    style={{
                      width: '100%', padding: '0.5rem 0.75rem', border: 'none', cursor: 'pointer', textAlign: 'left',
                      fontSize: '0.85rem', fontWeight: lang === toLang ? '700' : '400', transition: 'background 0.1s',
                      background: lang === toLang ? 'rgba(6,182,212,0.18)' : 'transparent',
                      color: lang === toLang ? '#06b6d4' : 'var(--text-secondary)',
                      borderLeft: lang === toLang ? '2px solid #06b6d4' : '2px solid transparent',
                    }}
                  >{lang}</button>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: '0.65rem', fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-secondary)', textAlign: 'center' }}>
            <span style={{ color: 'var(--accent-primary)' }}>{fromLang}</span>
            <span style={{ margin: '0 0.4rem', color: 'var(--text-muted)' }}>→</span>
            <span style={{ color: '#06b6d4' }}>{toLang}</span>
          </div>
        </div>

        {/* Category */}
        <div className="premium-glass-panel" style={{ padding: '1rem' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.6rem' }}>Topic Category</div>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {CATEGORIES.map(cat => (
              <button key={cat.key} onClick={() => setSelectedCategory(cat.key)} style={{
                padding: '0.4rem 0.8rem', borderRadius: '8px', border: selectedCategory === cat.key ? `1.5px solid ${cat.color}` : '1.5px solid transparent',
                cursor: 'pointer', fontSize: '0.82rem', fontWeight: '600', transition: 'all 0.15s',
                background: selectedCategory === cat.key ? `${cat.color}20` : 'var(--border-subtle)',
                color: selectedCategory === cat.key ? cat.color : 'var(--text-muted)',
              }}>{cat.icon} {cat.key}</button>
            ))}
          </div>
        </div>

        <button className="premium-btn" onClick={handleStart} style={{ padding: '0.75rem', fontSize: '0.92rem' }}>
          Start — {fromLang} → {toLang} · {selectedCategory}
        </button>
      </div>
    );
  }

  // ── LOADING ────────────────────────────────────────────────────────────────
  if (phase === 'loading') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ width: '36px', height: '36px', border: '3px solid var(--border-subtle)', borderTop: '3px solid var(--accent-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Generating {selectedCategory} content...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── SUBMITTED ──────────────────────────────────────────────────────────────
  if (submitStatus === 'submitted') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="premium-glass-panel animate-fade-in" style={{ textAlign: 'center', padding: '2.5rem 2rem', maxWidth: '420px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🎉</div>
          <h2 className="premium-title" style={{ marginBottom: '0.5rem' }}>Submitted!</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>{langLabel} · {selectedCategory}</p>
          <p style={{ color: 'var(--accent-secondary)', fontWeight: '700', fontSize: '1.1rem', marginBottom: '1.5rem' }}>+${earnedPayout}</p>
          <Link href="/dashboard"><button className="premium-btn">Back to Dashboard</button></Link>
        </div>
      </div>
    );
  }

  // ── TASK ───────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', padding: '1.5rem', maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <h1 className="premium-title" style={{ fontSize: '1.3rem', margin: 0 }}>Writing Task</h1>
          <span style={{ padding: '0.15rem 0.55rem', borderRadius: '999px', fontSize: '0.68rem', fontWeight: '700', background: `${catObj.color}20`, color: catObj.color, border: `1px solid ${catObj.color}40` }}>{catObj.icon} {selectedCategory}</span>
          <span style={{ padding: '0.15rem 0.55rem', borderRadius: '999px', fontSize: '0.68rem', fontWeight: '700', background: 'rgba(124,58,237,0.15)', color: 'var(--accent-primary)', border: '1px solid rgba(124,58,237,0.3)' }}>{langLabel}</span>
        </div>
        <Link href="/dashboard">
          <button className="premium-btn premium-btn-secondary" style={{ width: 'auto', padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>Cancel</button>
        </Link>
      </div>

      {/* Portion tabs + progress */}
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        {portions.map((_, i) => {
          const done = completedPortions.has(i);
          const active = i === currentPortion;
          return (
            <button key={i} onClick={() => { setCurrentPortion(i); setCurrentPhrase(0); }} style={{
              padding: '0.4rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer',
              fontWeight: '700', fontSize: '0.8rem', transition: 'all 0.2s',
              background: done ? 'rgba(16,185,129,0.18)' : active ? 'var(--accent-primary)' : 'var(--border-subtle)',
              color: done ? 'var(--success)' : active ? '#fff' : 'var(--text-muted)',
            }}>{done ? '✓ ' : ''}Portion {i + 1}</button>
          );
        })}
        <div style={{ flex: 1, height: '5px', background: 'var(--border-subtle)', borderRadius: '999px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${(completedPortions.size / totalPortions) * 100}%`, background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', borderRadius: '999px', transition: 'width 0.4s' }} />
        </div>
        <span style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{completedPortions.size}/{totalPortions}</span>
      </div>

      {/* Phrase tabs */}
      <div style={{ display: 'flex', gap: '0.35rem' }}>
        {currentPhrases.map((_, i) => (
          <button key={i} onClick={() => setCurrentPhrase(i)} style={{
            flex: 1, padding: '0.35rem', borderRadius: '6px', border: 'none', cursor: 'pointer',
            fontWeight: '700', fontSize: '0.75rem', transition: 'all 0.15s',
            background: i === currentPhrase ? catObj.color : isValid(getAns(currentPortion, i)) ? 'rgba(16,185,129,0.2)' : 'var(--border-subtle)',
            color: i === currentPhrase ? '#fff' : isValid(getAns(currentPortion, i)) ? 'var(--success)' : 'var(--text-muted)',
          }}>{isValid(getAns(currentPortion, i)) && i !== currentPhrase ? '✓' : i + 1}</button>
        ))}
      </div>

      {/* Two-column: source + answer */}
      <div className="grid-2">
        <div className="premium-glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.5rem' }}>
            {fromLang} — Para {currentPhrase + 1}/{currentPhrases.length}
          </div>
          <p style={{ fontSize: '0.92rem', lineHeight: '1.75', color: 'var(--text-primary)', margin: 0 }}>{currentParagraph}</p>
        </div>

        <div className="premium-glass-panel" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{toLang} Translation</div>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: sentCount >= MIN_SENTENCES ? 'var(--success)' : 'var(--text-muted)' }}>
              {sentCount}/{MIN_SENTENCES}{sentCount >= MIN_SENTENCES ? ' ✓' : ''}
            </span>
          </div>
          <textarea
            value={currentAnswer}
            onChange={e => setAns(currentPortion, currentPhrase, e.target.value)}
            placeholder={`Write in ${toLang}... (min ${MIN_SENTENCES} sentences)`}
            rows={7}
            className="premium-input"
            style={{ width: '100%', resize: 'none', fontFamily: 'inherit', fontSize: '0.9rem', lineHeight: '1.65', flex: 1 }}
          />
          {currentAnswer.length > 0 && sentCount < MIN_SENTENCES && (
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {MIN_SENTENCES - sentCount} more sentence{MIN_SENTENCES - sentCount !== 1 ? 's' : ''} needed
            </p>
          )}
        </div>
      </div>

      {/* Nav + actions */}
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <button onClick={() => setCurrentPhrase(p => Math.max(p - 1, 0))} disabled={currentPhrase === 0}
          className="premium-btn premium-btn-secondary" style={{ width: 'auto', padding: '0.4rem 0.85rem', fontSize: '0.82rem' }}>← Prev</button>
        <button onClick={() => setCurrentPhrase(p => Math.min(p + 1, currentPhrases.length - 1))} disabled={currentPhrase === currentPhrases.length - 1}
          className="premium-btn premium-btn-secondary" style={{ width: 'auto', padding: '0.4rem 0.85rem', fontSize: '0.82rem' }}>Next →</button>
        <div style={{ flex: 1 }} />
        {canComplete ? (
          <button onClick={markComplete} className="premium-btn" style={{
            width: 'auto', padding: '0.4rem 1rem', fontSize: '0.82rem',
            background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.4)', color: 'var(--success)',
          }}>✓ Complete Portion {currentPortion + 1}</button>
        ) : (
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {completedPortions.has(currentPortion) ? `Portion ${currentPortion + 1} done ✓` : 'Answer all 5 to complete'}
          </span>
        )}
        <button className="premium-btn" style={{ width: 'auto', padding: '0.4rem 1rem', fontSize: '0.82rem' }}
          disabled={completedPortions.size === 0 || submitStatus === 'submitting'} onClick={handleSubmit}>
          {submitStatus === 'submitting' ? 'Submitting...' : completedPortions.size > 0 ? `Submit ${completedPortions.size}/${totalPortions} · +$${earnedPayout}` : 'Submit'}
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
