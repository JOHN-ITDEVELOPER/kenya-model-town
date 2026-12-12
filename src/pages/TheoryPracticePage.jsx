import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpenCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  KeyRound,
  RotateCcw,
  ShieldAlert,
  TriangleAlert
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup } from 'firebase/auth';
import ThemeToggle from '../components/ThemeToggle';
import SiteFooter from '../components/SiteFooter';
import TheoryPassPurchaseModal from '../components/TheoryPassPurchaseModal';
import { fetchTheoryQuestions } from '../services/theoryQuestionService';
import {
  auth,
  googleProvider,
  isFirebaseConfigured
} from '../services/firebase';
import { isUserAdmin } from '../services/challengeService';
import {
  hasActiveTheoryPass,
  getRemainingTheoryPassDays,
  subscribeToMonetizationSettings,
  subscribeToUserProfile,
  syncUserProfileOnLogin
} from '../services/userService';
import {
  addExamResult,
  addPracticeAttempt,
  getProgressAccuracy,
  readTheoryProgress,
  writeTheoryProgress
} from '../services/theoryProgressService';
import {
  createExamSession,
  formatDuration,
  scoreExam,
  shuffleItems,
  THEORY_EXAM_DURATION_SECONDS,
  THEORY_PASS_THRESHOLD,
  THEORY_QUESTION_COUNT
} from '../utils/theoryUtils';

const cardClass =
  'rounded-2xl border border-slate-800 bg-slate-900/80 shadow-lg shadow-black/10';
const buttonClass =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-50';
const secondaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-200 transition hover:border-emerald-500/60 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-300';

function OptionList({ question, optionKeys, selectedKey, onSelect, disabled }) {
  return (
    <div className="space-y-3">
      {optionKeys.map((key, index) => {
        const selected = selectedKey === key;
        return (
          <button
            key={key}
            type="button"
            disabled={disabled}
            aria-pressed={selected}
            onClick={() => onSelect(key)}
            className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition focus:outline-none focus:ring-2 focus:ring-emerald-300 disabled:cursor-default ${
              selected
                ? 'border-emerald-400 bg-emerald-500/10 text-white'
                : 'border-slate-700 bg-slate-950/60 text-slate-200 hover:border-slate-500 hover:bg-slate-800'
            }`}
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                selected ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {String.fromCharCode(65 + index)}
            </span>
            <span className="pt-0.5 text-sm leading-relaxed">{question.options[key]}</span>
          </button>
        );
      })}
    </div>
  );
}

function SourceNote({ question }) {
  if (!question.source_title && !question.source_url) return null;
  return (
    <p className="mt-4 border-t border-slate-800 pt-3 text-xs leading-relaxed text-slate-400">
      Source reference: {question.source_title || question.source_ref || 'Reference'}
      {question.source_url && (
        <>
          {' · '}
          <a
            href={question.source_url}
            target="_blank"
            rel="noreferrer"
            className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
          >
            Open source
          </a>
        </>
      )}
    </p>
  );
}

function StatCard({ label, value, detail, icon: Icon }) {
  return (
    <div className={`${cardClass} p-4 sm:p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-black text-white">{value}</p>
          {detail && <p className="mt-1 text-xs text-slate-400">{detail}</p>}
        </div>
        <Icon className="h-5 w-5 text-emerald-400" aria-hidden="true" />
      </div>
    </div>
  );
}

function AnswerReview({ result, onDashboard, onRetake, onReviewIncorrect, showOnlyIncorrect = false, onAllAnswers }) {
  const incorrectCount = result.results.filter(
    (answer) => answer.selectedKey && !answer.isCorrect
  ).length;
  const answersToShow = showOnlyIncorrect
    ? result.results.filter((answer) => answer.selectedKey && !answer.isCorrect)
    : result.results;

  return (
    <section className="space-y-6" aria-labelledby="exam-results-heading">
      <div className={`${cardClass} p-5 sm:p-7`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-emerald-300">
              Mock examination complete
            </p>
            <h1 id="exam-results-heading" className="mt-2 text-2xl font-black text-white sm:text-3xl">
              Your results
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Practice pass threshold: {THEORY_PASS_THRESHOLD}% (a website practice benchmark, not an official NTSA pass mark).
            </p>
          </div>
          <span
            className={`rounded-full border px-3 py-1.5 text-sm font-black ${
              result.passed
                ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/50 bg-amber-500/10 text-amber-300'
            }`}
          >
            {result.passed ? 'Practice benchmark reached' : 'Keep practising'}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            ['Questions', result.total],
            ['Correct', result.correct],
            ['Incorrect', result.incorrect],
            ['Unanswered', result.unanswered],
            ['Score', `${result.percentage}%`]
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
              <p className="mt-1 text-xl font-black text-white">{value}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 flex items-center gap-2 text-sm text-slate-300">
          <Clock3 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          Time taken: {formatDuration(result.timeTakenSeconds)}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className={buttonClass} onClick={onRetake}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retake examination
          </button>
          <button
            type="button"
            className={secondaryButtonClass}
            onClick={onReviewIncorrect}
            disabled={!incorrectCount}
          >
            Review incorrect answers ({incorrectCount})
          </button>
          {showOnlyIncorrect && (
            <button type="button" className={secondaryButtonClass} onClick={onAllAnswers}>
              Review all answers
            </button>
          )}
          <button type="button" className={secondaryButtonClass} onClick={onDashboard}>
            Return to dashboard
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-black text-white">
          {showOnlyIncorrect ? 'Incorrect answers' : 'Answer review'}
        </h2>
        {answersToShow.map(({ question, selectedKey, isCorrect }, index) => (
          <article
            key={`${question.id}-${index}`}
            className={`${cardClass} border-l-4 p-4 sm:p-5 ${
              isCorrect
                ? 'border-l-emerald-500'
                : selectedKey
                  ? 'border-l-rose-500'
                  : 'border-l-amber-500'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                Question {index + 1} · {question.category}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                  isCorrect
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : selectedKey
                      ? 'bg-rose-500/10 text-rose-300'
                      : 'bg-amber-500/10 text-amber-300'
                }`}
              >
                {isCorrect ? 'Correct' : selectedKey ? 'Incorrect' : 'Unanswered'}
              </span>
            </div>
            <p className="mt-3 font-semibold leading-relaxed text-white">{question.question}</p>
            <p className="mt-3 text-sm text-slate-300">
              Your answer:{' '}
              <span className={isCorrect ? 'text-emerald-300' : 'text-rose-300'}>
                {selectedKey ? question.options[selectedKey] : 'No answer selected'}
              </span>
            </p>
            {!isCorrect && (
              <p className="mt-1 text-sm text-slate-300">
                Correct answer: <span className="font-semibold text-emerald-300">{question.options[question.correct_option]}</span>
              </p>
            )}
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{question.explanation}</p>
            <SourceNote question={question} />
          </article>
        ))}
      </div>
    </section>
  );
}

export default function TheoryPracticePage() {
  const [initialProgress] = useState(() => readTheoryProgress());
  const [progress, setProgress] = useState(initialProgress);
  const [mode, setMode] = useState(initialProgress.activeExam ? 'exam' : 'dashboard');
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const [monetizationSettings, setMonetizationSettings] = useState({
    theoryPassPriceKes: 0,
    theoryPassDurationDays: 90
  });
  const [questions, setQuestions] = useState([]);
  const [totalAvailable, setTotalAvailable] = useState(0);
  const [hasFullAccess, setHasFullAccess] = useState(false);
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [storageWarning, setStorageWarning] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [topicSession, setTopicSession] = useState(null);
  const [examResults, setExamResults] = useState(initialProgress.lastExamResult);
  const [secondsRemaining, setSecondsRemaining] = useState(THEORY_EXAM_DURATION_SECONDS);
  const submittedExamId = useRef(null);
  const finishExamRef = useRef(null);

  const persistProgress = useCallback((updater) => {
    setProgress((current) => {
      const next = typeof updater === 'function' ? updater(current) : updater;
      return next;
    });
  }, []);

  useEffect(() => {
    setStorageWarning(!writeTheoryProgress(progress));
  }, [progress]);

  useEffect(() => {
    if (!auth || !isFirebaseConfigured) {
      setAuthReady(true);
      setProfileReady(true);
      return undefined;
    }

    return onAuthStateChanged(auth, (currentUser) => {
      setFirebaseUser(currentUser);
      setProfileReady(!currentUser);
      setUserProfile(null);
      setAuthReady(true);
      if (currentUser) {
        syncUserProfileOnLogin(currentUser).catch((error) => {
          console.error('Could not sync theory practice user profile:', error);
          setAuthError('Could not prepare your learner account. Please refresh and try again.');
        });
      }
    });
  }, []);

  useEffect(() => {
    if (!firebaseUser?.uid) return undefined;
    return subscribeToUserProfile(
      firebaseUser.uid,
      (profile) => {
        setUserProfile(profile);
        setProfileReady(true);
      },
      (error) => {
        console.error('Could not load theory pass status:', error);
        setAuthError('Could not check your Theory Pass status. Refresh the page to try again.');
        setProfileReady(true);
      }
    );
  }, [firebaseUser?.uid]);

  useEffect(() => subscribeToMonetizationSettings(setMonetizationSettings), []);

  useEffect(() => {
    if (!authReady || !profileReady) return undefined;
    let active = true;
    setLoading(true);
    setLoadError('');
    fetchTheoryQuestions(firebaseUser)
      .then((result) => {
        if (active) {
          setQuestions(result.questions);
          setHasFullAccess(result.hasFullAccess);
          setTotalAvailable(result.totalAvailable);
          if (!result.hasFullAccess) {
            setProgress((current) => {
              const hasPaidActiveExam = current.activeExam?.questions?.some(
                (question) => question.isPreview !== true
              );
              const hasPaidSavedResult = current.lastExamResult?.results?.some(
                (answer) => answer.question?.isPreview !== true
              );
              if (!hasPaidActiveExam && !hasPaidSavedResult) return current;
              const next = {
                ...current,
                activeExam: hasPaidActiveExam ? null : current.activeExam,
                lastExamResult: hasPaidSavedResult ? null : current.lastExamResult
              };
              writeTheoryProgress(next);
              return next;
            });
            setExamResults((current) =>
              current?.results?.some((answer) => answer.question?.isPreview !== true)
                ? null
                : current
            );
            setMode((current) =>
              ['exam', 'results', 'incorrectResults'].includes(current)
                ? 'dashboard'
                : current
            );
          }
          setLoading(false);
        }
      })
      .catch((error) => {
        if (active) {
          console.error('Could not load theory practice questions:', error);
          setLoadError(error.message || 'Could not load practice questions. Please try again later.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [authReady, profileReady, firebaseUser?.uid]);

  const handleSignInAndPurchase = async () => {
    setAuthError('');
    if (!auth || !googleProvider) {
      setAuthError('Sign-in is temporarily unavailable. Please try again later.');
      return;
    }
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const syncedProfile = await syncUserProfileOnLogin(credential.user);
      setFirebaseUser(credential.user);
      setUserProfile(syncedProfile);
      setProfileReady(true);
      setPurchaseModalOpen(true);
    } catch (error) {
      console.error('Theory pass sign-in failed:', error);
      setAuthError('Google sign-in failed. Please try again later.');
    }
  };

  const refreshQuestionsAfterPurchase = useCallback(async () => {
    try {
      const result = await fetchTheoryQuestions(auth?.currentUser || firebaseUser);
      setQuestions(result.questions);
      setHasFullAccess(result.hasFullAccess);
      setTotalAvailable(result.totalAvailable);
      if (!result.hasFullAccess) {
        setLoadError('Payment was confirmed, but the Theory Pass has not appeared on your account yet. Refresh your access shortly.');
      } else {
        setLoadError('');
      }
    } catch (error) {
      console.error('Could not refresh theory questions after purchase:', error);
      setLoadError('Payment was confirmed, but questions could not be refreshed. Please reload this page.');
    }
  }, [firebaseUser]);

  const categories = useMemo(
    () => [...new Set(questions.map((question) => question.category))].sort((a, b) => a.localeCompare(b)),
    [questions]
  );
  const difficulties = useMemo(
    () => [...new Set(questions.map((question) => question.difficulty).filter(Boolean))].sort(),
    [questions]
  );
  const accuracy = getProgressAccuracy(progress);
  const theoryPassActive = isUserAdmin(firebaseUser) || hasActiveTheoryPass(userProfile);
  const categoryPerformance = useMemo(
    () =>
      Object.entries(progress.categoryStats)
        .filter(([, stats]) => stats.attempts > 0)
        .map(([category, stats]) => ({
          category,
          attempts: stats.attempts,
          accuracy: Math.round((stats.correct / stats.attempts) * 100)
        }))
        .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
        .slice(0, 3),
    [progress.categoryStats]
  );
  const questionLookup = useMemo(
    () => new Map(questions.map((question) => [question.id, question])),
    [questions]
  );

  const startTopic = (category = selectedCategory) => {
    const filtered = questions.filter(
      (question) =>
        (category === 'all' || question.category === category) &&
        (selectedDifficulty === 'all' || question.difficulty === selectedDifficulty)
    );
    if (!filtered.length) return;
    setTopicSession({
      category,
      difficulty: selectedDifficulty,
      questions: shuffleItems(filtered),
      index: 0,
      selectedKey: null,
      submitted: false,
      complete: false
    });
    setMode('topic');
  };

  const submitTopicAnswer = () => {
    if (!topicSession?.selectedKey || topicSession.submitted) return;
    const question = topicSession.questions[topicSession.index];
    persistProgress((current) => addPracticeAttempt(current, question, topicSession.selectedKey));
    setTopicSession((current) => ({ ...current, submitted: true }));
  };

  const moveToNextTopicQuestion = () => {
    setTopicSession((current) => {
      if (current.index + 1 >= current.questions.length) {
        return { ...current, complete: true };
      }
      return {
        ...current,
        index: current.index + 1,
        selectedKey: null,
        submitted: false
      };
    });
  };

  const startExam = () => {
    if (!hasFullAccess) {
      setAuthError(
        'An active 90-day Full Driving Class Pass or Theory Practice Pass is required for mock examinations.'
      );
      return;
    }
    try {
      const exam = createExamSession(questions);
      submittedExamId.current = null;
      setExamResults(null);
      persistProgress((current) => ({ ...current, activeExam: exam }));
      setSecondsRemaining(exam.durationSeconds);
      setMode('exam');
    } catch (error) {
      setLoadError(error.message);
    }
  };

  const finishExam = (automatic = false) => {
    const currentExam = progress.activeExam;
    if (!currentExam || submittedExamId.current === currentExam.id) return;
    submittedExamId.current = currentExam.id;
    const result = {
      ...scoreExam(currentExam),
      automaticSubmission: automatic
    };
    persistProgress((current) => addExamResult(current, result));
    setExamResults(result);
    setMode('results');
  };
  finishExamRef.current = finishExam;

  useEffect(() => {
    const exam = progress.activeExam;
    if (mode !== 'exam' || !exam) return undefined;
    const updateTimer = () => {
      const remaining = Math.max(0, Math.ceil((exam.deadlineAt - Date.now()) / 1000));
      setSecondsRemaining(remaining);
      if (remaining === 0) finishExamRef.current?.(true);
    };
    updateTimer();
    const timerId = window.setInterval(updateTimer, 500);
    return () => window.clearInterval(timerId);
  }, [mode, progress.activeExam?.id, progress.activeExam?.deadlineAt]);

  const updateExam = (updater) => {
    persistProgress((current) => {
      if (!current.activeExam) return current;
      return {
        ...current,
        activeExam: updater(current.activeExam)
      };
    });
  };

  const requestExamSubmit = () => {
    const unanswered = progress.activeExam.questions.length - Object.keys(progress.activeExam.answers).length;
    const message = unanswered
      ? `You have ${unanswered} unanswered question${unanswered === 1 ? '' : 's'}. Submit the examination anyway?`
      : 'Submit your examination now? You will not be able to change your answers.';
    if (window.confirm(message)) finishExam(false);
  };

  const openIncorrectReview = () => {
    if (examResults) setMode('incorrectResults');
    else setMode('missed');
  };

  const restartTopic = () => {
    if (topicSession) startTopic(topicSession.category);
  };

  const activeTopicQuestion =
    topicSession && !topicSession.complete ? topicSession.questions[topicSession.index] : null;
  const activeExam = progress.activeExam;
  const examQuestion = activeExam?.questions[activeExam.currentIndex] || null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <header className="border-b border-emerald-800/60 bg-slate-900/95 px-4 py-3 shadow-lg">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <a href="/" className="flex items-center gap-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400">
            <img src="/favicon.svg" alt="" aria-hidden="true" className="h-9 w-9" />
            <span>
              <span className="block text-sm font-extrabold tracking-tight text-white sm:text-base">
                KENYA MODEL TOWN BOARD
              </span>
              <span className="block text-[11px] text-slate-400">NTSA Theory Practice</span>
            </span>
          </a>
          <nav aria-label="Theory practice navigation" className="flex items-center gap-2">
            <a href="/" className={secondaryButtonClass}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Simulator</span>
            </a>
            {mode !== 'dashboard' && (
              <button type="button" className={secondaryButtonClass} onClick={() => setMode('dashboard')}>
                Dashboard
              </button>
            )}
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-9">
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
          <p>
            Independent practice questions—not official NTSA exam questions or leaked past papers.
            Some source references are older; verify current road rules with NTSA and qualified instructors.
          </p>
        </div>
        {storageWarning && (
          <div className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200" role="alert">
            Progress could not be saved in this browser. Check your browser storage settings before continuing.
          </div>
        )}

        {loading && (
          <div className={`${cardClass} p-8 text-center`} role="status">
            <p className="font-semibold text-white">Loading questions</p>
            <p className="mt-2 text-sm text-slate-400">Loading the question bank.</p>
          </div>
        )}

        {!loading && loadError && !progress.activeExam && (
          <div className={`${cardClass} mx-auto max-w-2xl p-6`} role="alert">
            <div className="flex items-start gap-3">
              <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
              <div>
                <h1 className="text-lg font-black text-white">Question bank unavailable</h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{loadError}</p>
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  Please try again shortly. If the problem continues, contact support.
                </p>
                <button type="button" className={`${secondaryButtonClass} mt-4`} onClick={() => window.location.reload()}>
                  Try again
                </button>
              </div>
            </div>
          </div>
        )}
        {authError && (
          <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200" role="alert">
            <p>{authError}</p>
            <button type="button" className="font-bold underline" onClick={() => setAuthError('')}>
              Dismiss
            </button>
          </div>
        )}
        {!loading && loadError && progress.activeExam && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-100" role="status">
            <p>
              Could not verify your theory access. Your saved mock is preserved locally;
              reconnect and refresh to verify access before resuming.
            </p>
            <button type="button" className={secondaryButtonClass} onClick={() => window.location.reload()}>
              Retry access check
            </button>
          </div>
        )}

        {!loading && !loadError && mode === 'dashboard' && (
          <section className="space-y-7" aria-labelledby="theory-title">
            <div className={`${cardClass} overflow-hidden p-5 sm:p-8`}>
              <div className="flex flex-wrap items-start justify-between gap-5">
                <div className="max-w-2xl">
                  <p className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-emerald-300">
                    <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                    Theory learning
                  </p>
                  <h1 id="theory-title" className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
                    NTSA Theory Practice
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                    Build confidence with category-based practice or take a timed 30-question mock.
                    Explanations and source references help you learn after each answer. Start with
                    the free sample; the Full Driving Class Pass includes the complete bank.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:min-w-56">
                  <button type="button" className={buttonClass} onClick={() => startTopic()}>
                    <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                    {hasFullAccess ? 'Start topic practice' : 'Try free questions'}
                  </button>
                  {hasFullAccess ? (
                    <button type="button" className={secondaryButtonClass} onClick={startExam} disabled={questions.length < THEORY_QUESTION_COUNT}>
                      <Clock3 className="h-4 w-4" aria-hidden="true" />
                      Start 30-question mock
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={secondaryButtonClass}
                      disabled={monetizationSettings.theoryPassPriceKes < 1}
                      onClick={() => {
                        if (firebaseUser) setPurchaseModalOpen(true);
                        else handleSignInAndPurchase();
                      }}
                    >
                      <KeyRound className="h-4 w-4" aria-hidden="true" />
                      {monetizationSettings.theoryPassPriceKes > 0
                        ? `Theory-only pass · KES ${monetizationSettings.theoryPassPriceKes}`
                        : 'Theory-only pass unavailable'}
                    </button>
                  )}
                  {!hasFullAccess && (
                    <a href="/" className={`${secondaryButtonClass} text-center`}>
                      See Full Driving Class Pass
                    </a>
                  )}
                  {activeExam && (
                    <button type="button" className={secondaryButtonClass} onClick={() => setMode('exam')}>
                      Resume saved examination
                    </button>
                  )}
                  {examResults && (
                    <button type="button" className={secondaryButtonClass} onClick={() => setMode('results')}>
                      View last examination
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-800 pt-4 text-xs text-slate-400">
                <span className="rounded-full border border-emerald-700/50 bg-emerald-500/10 px-2.5 py-1 font-bold text-emerald-300">
                  {hasFullAccess
                    ? `${questions.length} questions available`
                    : `${questions.length} free preview questions`}
                </span>
                {!hasFullAccess && totalAvailable > questions.length && (
                  <span>{totalAvailable} questions in the complete bank</span>
                )}
                {theoryPassActive && (
                  <span className="rounded-full border border-emerald-700/50 bg-emerald-500/10 px-2.5 py-1 font-bold text-emerald-300">
                    Full theory access active
                    {!isUserAdmin(firebaseUser) && ` · ${getRemainingTheoryPassDays(userProfile)} days left`}
                  </span>
                )}
                <span>Mock timer: 30 minutes</span>
                <span>Practice benchmark: {THEORY_PASS_THRESHOLD}% (not an official NTSA pass mark)</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard
                label={hasFullAccess ? 'Available' : 'Free preview'}
                value={hasFullAccess ? questions.length : `${questions.length} / ${totalAvailable || questions.length}`}
                detail={hasFullAccess ? 'Full question bank' : 'questions available / in full bank'}
                icon={CircleHelp}
              />
              <StatCard label="Attempted" value={progress.attemptedQuestions} detail="Answered across practice and mocks" icon={BookOpenCheck} />
              <StatCard label="Correct" value={progress.correctAnswers} detail="Across all completed attempts" icon={Check} />
              <StatCard label="Accuracy" value={`${accuracy}%`} detail={`${progress.completedExams} mock examinations completed`} icon={Award} />
            </div>

            <section className={`${cardClass} p-5 sm:p-6`} aria-labelledby="category-title">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 id="category-title" className="text-xl font-black text-white">Practice by topic</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {hasFullAccess
                      ? 'Choose any category. Questions are shuffled and won’t repeat until you finish that session.'
                      : 'Try the free sample. Full access is included with the 90-day Full Driving Class Pass or a standalone Theory Practice Pass.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <label className="sr-only" htmlFor="theory-category">Choose category</label>
                  <select
                    id="theory-category"
                    value={selectedCategory}
                    onChange={(event) => setSelectedCategory(event.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  >
                    <option value="all">All topics</option>
                    {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                  <label className="sr-only" htmlFor="theory-difficulty">Filter by difficulty</label>
                  <select
                    id="theory-difficulty"
                    value={selectedDifficulty}
                    onChange={(event) => setSelectedDifficulty(event.target.value)}
                    className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm capitalize text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  >
                    <option value="all">All difficulties</option>
                    {difficulties.map((difficulty) => <option key={difficulty} value={difficulty}>{difficulty}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <button
                  type="button"
                  onClick={() => startTopic('all')}
                  className="rounded-xl border border-emerald-700/50 bg-emerald-500/5 p-4 text-left transition hover:border-emerald-400/70 hover:bg-emerald-500/10"
                >
                  <span className="block text-sm font-black text-white">All topics</span>
                  <span className="mt-1 block text-xs text-slate-400">
                    {questions.filter((question) => selectedDifficulty === 'all' || question.difficulty === selectedDifficulty).length} available questions
                  </span>
                </button>
                {categories.map((category) => {
                  const count = questions.filter(
                    (question) =>
                      question.category === category &&
                      (selectedDifficulty === 'all' || question.difficulty === selectedDifficulty)
                  ).length;
                  return (
                    <button
                      key={category}
                      type="button"
                      disabled={!count}
                      onClick={() => startTopic(category)}
                      className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-left transition hover:border-emerald-500/60 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="block text-sm font-black text-white">{category}</span>
                      <span className="mt-1 block text-xs text-slate-400">{count} available questions</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="grid gap-4 lg:grid-cols-2">
              <section className={`${cardClass} p-5`} aria-labelledby="weak-categories-title">
                <h2 id="weak-categories-title" className="text-lg font-black text-white">Categories to revisit</h2>
                {categoryPerformance.length ? (
                  <ul className="mt-3 space-y-3">
                    {categoryPerformance.map((item) => (
                      <li key={item.category} className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-slate-300">{item.category}</span>
                        <span className="text-xs font-bold text-amber-300">{item.accuracy}% · {item.attempts} attempts</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-slate-400">Your topic performance will appear here after you answer questions.</p>
                )}
              </section>
              <section className={`${cardClass} p-5`} aria-labelledby="review-missed-title">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 id="review-missed-title" className="text-lg font-black text-white">Questions to review</h2>
                    <p className="mt-1 text-sm text-slate-400">{progress.incorrectQuestionIds.length} questions currently marked incorrect</p>
                  </div>
                  <button
                    type="button"
                    className={secondaryButtonClass}
                    onClick={() => setMode('missed')}
                    disabled={!progress.incorrectQuestionIds.some((id) => questionLookup.has(id))}
                  >
                    Review missed questions
                  </button>
                </div>
                {progress.examHistory.length > 0 && (
                  <p className="mt-3 text-xs text-slate-400">
                    Latest mock: {progress.examHistory[0].percentage}% on{' '}
                    {new Date(progress.examHistory[0].completedAt).toLocaleDateString()}
                  </p>
                )}
              </section>
            </div>

            <section className={`${cardClass} p-5`} aria-labelledby="exam-history-title">
              <h2 id="exam-history-title" className="text-lg font-black text-white">Mock examination history</h2>
              {progress.examHistory.length ? (
                <ul className="mt-3 divide-y divide-slate-800">
                  {progress.examHistory.slice(0, 5).map((exam) => (
                    <li key={exam.examId} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                      <span className="text-slate-300">
                        {new Date(exam.completedAt).toLocaleString()}
                      </span>
                      <span className="font-bold text-white">
                        {exam.correct}/{exam.total} · {exam.percentage}%
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        {formatDuration(exam.timeTakenSeconds)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-slate-400">Completed mock examinations will appear here.</p>
              )}
            </section>
            {!hasFullAccess && (
              <section className={`${cardClass} flex flex-wrap items-center justify-between gap-4 border-emerald-700/50 p-5`}>
                <div>
                  <h2 className="text-lg font-black text-white">Unlock the complete theory bank</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Included with the 90-day Full Driving Class Pass, or available through the
                    standalone 90-day Theory Practice Pass.
                    {monetizationSettings.theoryPassPriceKes > 0
                      ? ` Theory-only price: KES ${monetizationSettings.theoryPassPriceKes}.`
                      : ' Theory-only sales have not been enabled yet.'}
                  </p>
                </div>
                <button
                  type="button"
                  className={buttonClass}
                  disabled={monetizationSettings.theoryPassPriceKes < 1}
                  onClick={() => {
                    if (firebaseUser) setPurchaseModalOpen(true);
                    else handleSignInAndPurchase();
                  }}
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  {monetizationSettings.theoryPassPriceKes > 0
                    ? 'Get Theory-only Pass'
                    : 'Theory-only unavailable'}
                </button>
                <a href="/" className={secondaryButtonClass}>
                  See Full Driving Class Pass
                </a>
              </section>
            )}
          </section>
        )}

        {!loading && !loadError && mode === 'topic' && topicSession && (
          <section className="mx-auto max-w-3xl space-y-5" aria-labelledby="topic-question-heading">
            {topicSession.complete ? (
              <div className={`${cardClass} p-6 text-center sm:p-9`}>
                <Award className="mx-auto h-10 w-10 text-emerald-400" aria-hidden="true" />
                <h1 className="mt-4 text-2xl font-black text-white">Topic session complete</h1>
                <p className="mt-2 text-sm text-slate-300">
                  You’ve answered all {topicSession.questions.length} questions in this session. Start again to get a new shuffled order.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button type="button" className={buttonClass} onClick={restartTopic}>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Restart topic
                  </button>
                  <button type="button" className={secondaryButtonClass} onClick={() => setMode('dashboard')}>Dashboard</button>
                </div>
              </div>
            ) : activeTopicQuestion ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-black uppercase tracking-widest text-emerald-300">Topic practice · {topicSession.category === 'all' ? 'All topics' : topicSession.category}</p>
                    <h1 className="mt-1 text-xl font-black text-white" id="topic-question-heading">
                      Question {topicSession.index + 1} of {topicSession.questions.length}
                    </h1>
                  </div>
                  <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold capitalize text-slate-300">
                    {activeTopicQuestion.difficulty || 'General'}
                  </span>
                </div>
                <div className={`${cardClass} p-5 sm:p-7`}>
                  <p className="mb-5 text-lg font-bold leading-relaxed text-white">{activeTopicQuestion.question}</p>
                  <OptionList
                    question={activeTopicQuestion}
                    optionKeys={Object.keys(activeTopicQuestion.options)}
                    selectedKey={topicSession.selectedKey}
                    disabled={topicSession.submitted}
                    onSelect={(key) => setTopicSession((current) => ({ ...current, selectedKey: key }))}
                  />
                  {topicSession.submitted && (
                    <div className={`mt-5 rounded-xl border p-4 ${
                      topicSession.selectedKey === activeTopicQuestion.correct_option
                        ? 'border-emerald-600/50 bg-emerald-500/10'
                        : 'border-rose-600/50 bg-rose-500/10'
                    }`} role="status">
                      <p className={`font-black ${
                        topicSession.selectedKey === activeTopicQuestion.correct_option ? 'text-emerald-300' : 'text-rose-300'
                      }`}>
                        {topicSession.selectedKey === activeTopicQuestion.correct_option ? 'Correct answer' : 'Not quite'}
                      </p>
                      <p className="mt-1 text-sm text-slate-200">
                        Correct answer: {activeTopicQuestion.options[activeTopicQuestion.correct_option]}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-slate-300">{activeTopicQuestion.explanation}</p>
                      <SourceNote question={activeTopicQuestion} />
                    </div>
                  )}
                  <div className="mt-6 flex flex-wrap justify-between gap-3">
                    <button type="button" className={secondaryButtonClass} onClick={() => setMode('dashboard')}>Exit practice</button>
                    {!topicSession.submitted ? (
                      <button type="button" className={buttonClass} onClick={submitTopicAnswer} disabled={!topicSession.selectedKey}>
                        Submit answer
                      </button>
                    ) : (
                      <button type="button" className={buttonClass} onClick={moveToNextTopicQuestion}>
                        {topicSession.index + 1 === topicSession.questions.length ? 'Finish session' : 'Next question'}
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </>
            ) : null}
          </section>
        )}

        {!loading && hasFullAccess && mode === 'exam' && activeExam && examQuestion && (
          <section className="space-y-5" aria-labelledby="exam-title">
            <div className={`${cardClass} p-4 sm:p-5`}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-emerald-300">Timed mock · {THEORY_QUESTION_COUNT} questions</p>
                  <h1 id="exam-title" className="mt-1 text-xl font-black text-white">NTSA Theory Mock Examination</h1>
                </div>
                <div className={`flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-lg font-black ${
                  secondsRemaining <= 60 ? 'border-rose-500/60 bg-rose-500/10 text-rose-300' : 'border-slate-700 bg-slate-950 text-white'
                }`} aria-live="polite">
                  <Clock3 className="h-5 w-5" aria-hidden="true" />
                  {formatDuration(secondsRemaining)}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-10">
                {activeExam.questions.map((question, index) => {
                  const answered = Boolean(activeExam.answers[question.id]);
                  const current = index === activeExam.currentIndex;
                  return (
                    <button
                      key={question.id}
                      type="button"
                      aria-label={`Go to question ${index + 1}${answered ? ', answered' : ', unanswered'}${current ? ', current question' : ''}`}
                      aria-current={current ? 'step' : undefined}
                      onClick={() => updateExam((exam) => ({ ...exam, currentIndex: index }))}
                      className={`h-10 rounded-lg border text-sm font-black transition focus:outline-none focus:ring-2 focus:ring-emerald-300 ${
                        current
                          ? 'border-emerald-300 bg-emerald-500 text-slate-950'
                          : answered
                            ? 'border-emerald-700 bg-emerald-500/15 text-emerald-300'
                            : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-500'
                      }`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-slate-400">
                <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-slate-700" />Unanswered</span>
                <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-emerald-500/50" />Answered</span>
                <span><i className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-emerald-400" />Current</span>
              </div>
            </div>

            <div className={`${cardClass} p-5 sm:p-7`}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-black uppercase tracking-widest text-emerald-300">
                  Question {activeExam.currentIndex + 1} of {activeExam.questions.length}
                </p>
                <p className="text-xs text-slate-400">{examQuestion.category}</p>
              </div>
              <h2 className="mb-5 text-lg font-bold leading-relaxed text-white">{examQuestion.question}</h2>
              <OptionList
                question={examQuestion}
                optionKeys={examQuestion.optionOrder}
                selectedKey={activeExam.answers[examQuestion.id] || null}
                onSelect={(key) => updateExam((exam) => ({
                  ...exam,
                  answers: { ...exam.answers, [examQuestion.id]: key }
                }))}
              />
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  className={secondaryButtonClass}
                  disabled={activeExam.currentIndex === 0}
                  onClick={() => updateExam((exam) => ({ ...exam, currentIndex: Math.max(0, exam.currentIndex - 1) }))}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </button>
                <div className="flex flex-wrap gap-3">
                  {activeExam.currentIndex < activeExam.questions.length - 1 && (
                    <button
                      type="button"
                      className={secondaryButtonClass}
                      onClick={() => updateExam((exam) => ({ ...exam, currentIndex: Math.min(exam.questions.length - 1, exam.currentIndex + 1) }))}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  <button type="button" className={buttonClass} onClick={requestExamSubmit}>
                    Submit examination
                  </button>
                </div>
              </div>
            </div>
            <p className="text-center text-xs text-slate-500">
              Your answers and remaining time are saved on this device so you can resume after refreshing.
            </p>
          </section>
        )}

        {!loading && ['results', 'incorrectResults'].includes(mode) && examResults && (
          <AnswerReview
            result={examResults}
            onDashboard={() => setMode('dashboard')}
            onRetake={startExam}
            onReviewIncorrect={openIncorrectReview}
            showOnlyIncorrect={mode === 'incorrectResults'}
            onAllAnswers={() => setMode('results')}
          />
        )}

        {!loading && !loadError && mode === 'missed' && (
          <section className="space-y-4" aria-labelledby="missed-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 id="missed-title" className="text-2xl font-black text-white">Review questions to revisit</h1>
                <p className="mt-1 text-sm text-slate-400">Correct answers and explanations are shown for questions previously answered incorrectly.</p>
              </div>
              <button type="button" className={secondaryButtonClass} onClick={() => setMode('dashboard')}>Dashboard</button>
            </div>
            {progress.incorrectQuestionIds
              .map((id) => questionLookup.get(id))
              .filter(Boolean)
              .map((question) => (
                <article key={question.id} className={`${cardClass} border-l-4 border-l-amber-500 p-4 sm:p-5`}>
                  <p className="text-xs font-black uppercase tracking-wider text-amber-300">{question.category}</p>
                  <h2 className="mt-2 font-bold leading-relaxed text-white">{question.question}</h2>
                  <p className="mt-3 text-sm text-emerald-300">
                    Correct answer: {question.options[question.correct_option]}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{question.explanation}</p>
                  <SourceNote question={question} />
                </article>
              ))}
            {!progress.incorrectQuestionIds.some((id) => questionLookup.has(id)) && (
              <div className={`${cardClass} p-6 text-center text-sm text-slate-400`}>
                No incorrect questions to review yet. Try a topic session or mock examination.
              </div>
            )}
          </section>
        )}

        {!loading && !loadError && mode === 'exam' && !activeExam && (
          <div className={`${cardClass} p-6 text-center`}>
            <p className="text-white">There is no saved examination to resume.</p>
            <button type="button" className={`${buttonClass} mt-4`} onClick={() => setMode('dashboard')}>Return to dashboard</button>
          </div>
        )}
        {!loading && !loadError && !hasFullAccess && mode === 'exam' && activeExam && (
          <div className={`${cardClass} p-6 text-center`}>
            <p className="text-white">
              An active Full Driving Class Pass or Theory Practice Pass is required to resume this mock examination.
            </p>
            <button type="button" className={`${buttonClass} mt-4`} onClick={() => setMode('dashboard')}>Return to dashboard</button>
          </div>
        )}
      </main>
      <SiteFooter />
      {purchaseModalOpen && firebaseUser && monetizationSettings.theoryPassPriceKes > 0 && (
        <TheoryPassPurchaseModal
          user={firebaseUser}
          priceKes={monetizationSettings.theoryPassPriceKes}
          onClose={() => setPurchaseModalOpen(false)}
          onPaymentComplete={refreshQuestionsAfterPurchase}
        />
      )}
    </div>
  );
}
