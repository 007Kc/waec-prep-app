// app.js — Main application controller

const App = (() => {
  let subjects = [];
  let questionsCache = {};
  let questionGroupsCache = {};
  let currentSubject = null;
  let deferredInstallPrompt = null;

  // ── INIT ──
  async function init() {
    registerServiceWorker();
    await loadSubjects();
    setupNav();
    setupInstallPrompt();
    UI.renderHome(subjects);
    UI.show('home');
  }

  async function loadSubjects() {
    try {
      const res = await fetch('data/subjects.json');
      subjects = await res.json();
    } catch {
      subjects = [];
      UI.toast('⚠ Could not load subjects. Check your connection.');
    }
  }

  function normalizeQuestion(q, subjectId, fallbackYear) {
    return {
      ...q,
      subject: subjectId,
      year: q.year || fallbackYear,
      topic: q.topic || 'General',
      explanation: q.explanation || ''
    };
  }

  function normalizeQuestionGroups(data, subjectId) {
    if (data && Array.isArray(data.years)) {
      return data.years
        .map(group => ({
          year: Number(group.year),
          questions: (group.questions || [])
            .filter(q => q && q.question && Array.isArray(q.options) && q.options.length && q.answer)
            .map(q => normalizeQuestion(q, subjectId, group.year))
        }))
        .filter(group => Number.isFinite(group.year))
        .sort((a, b) => b.year - a.year);
    }

    const list = Array.isArray(data)
      ? data
      : data && Array.isArray(data.questions) ? data.questions : [];
    const groups = new Map();

    list
      .filter(q => q && q.question && Array.isArray(q.options) && q.options.length && q.answer)
      .forEach(q => {
        const year = Number(q.year || new Date().getFullYear());
        if (!groups.has(year)) groups.set(year, []);
        groups.get(year).push(normalizeQuestion(q, subjectId, year));
      });

    return [...groups.entries()]
      .map(([year, questions]) => ({ year, questions }))
      .sort((a, b) => b.year - a.year);
  }

  async function loadQuestionGroups(subjectId) {
    if (questionGroupsCache[subjectId]) return questionGroupsCache[subjectId];
    try {
      const res = await fetch(`data/questions/${subjectId}.json`);
      const data = await res.json();
      questionGroupsCache[subjectId] = normalizeQuestionGroups(data, subjectId);
      return questionGroupsCache[subjectId];
    } catch {
      return [];
    }
  }

  async function loadQuestions(subjectId) {
    if (questionsCache[subjectId]) return questionsCache[subjectId];
    const groups = await loadQuestionGroups(subjectId);
    questionsCache[subjectId] = groups.flatMap(group => group.questions);
    return questionsCache[subjectId];
  }

  async function loadAllQuestions() {
    const all = [];
    for (const s of subjects) {
      const qs = await loadQuestions(s.id);
      all.push(...qs);
    }
    return all;
  }

  // ── NAVIGATION ──
  function setupNav() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => {
        const target = item.dataset.screen;
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        if (target === 'subjects') {
          renderSubjectsScreen();
        } else if (target === 'progress') {
          UI.renderProgress();
          UI.show('progress');
        } else if (target === 'notes') {
          UI.renderNotes(subjects);
          UI.show('notes');
        } else {
          UI.show('home');
        }
      });
    });
  }

  async function renderSubjectsScreen() {
    const counts = {};
    for (const s of subjects) {
      const qs = await loadQuestions(s.id);
      counts[s.id] = qs.length;
    }
    UI.renderSubjects(subjects, counts);
    UI.show('subjects');
  }

  // ── SUBJECT DETAIL ──
  async function openSubject(subjectId) {
    const subject = subjects.find(s => s.id === subjectId);
    if (!subject) return;
    currentSubject = subject;
    const qs = await loadQuestions(subjectId);
    document.getElementById('subject-hero-icon').textContent = subject.icon;
    document.getElementById('subject-hero-name').textContent = subject.name;
    document.getElementById('subject-hero-count').textContent = `${qs.length} practice questions`;
    document.getElementById('subject-detail-title').textContent = subject.name;
    UI.show('subject-detail');
  }

  // ── START MODES ──
  async function startPractice() {
    if (!currentSubject) return;
    const qs = await loadQuestions(currentSubject.id);
    if (!qs.length) { UI.toast('No questions available yet for this subject.'); return; }
    Quiz.start(qs, 'practice', currentSubject.id, currentSubject.name);
    renderCurrentQuestion();
    UI.show('quiz');
  }

  async function startExam() {
    if (!currentSubject) return;
    const groups = await loadQuestionGroups(currentSubject.id);
    if (!groups.length) { UI.toast('No exam years available yet for this subject.'); return; }
    UI.renderExamYears(currentSubject, groups);
    UI.show('exam-years');
  }

  async function startExamYear(year) {
    if (!currentSubject) return;
    const groups = await loadQuestionGroups(currentSubject.id);
    const group = groups.find(g => String(g.year) === String(year));
    const qs = group ? group.questions : [];
    if (!qs.length) { UI.toast(`No ${year} questions available yet.`); return; }
    Quiz.start(qs, 'exam', currentSubject.id, currentSubject.name);
    renderCurrentQuestion();
    UI.show('quiz');
  }

  async function startDaily() {
    const today = new Date().toDateString();
    if (Storage.isDailyDone()) { UI.toast('✓ Daily quiz already completed! Come back tomorrow.'); return; }
    const all = await loadAllQuestions();
    if (!all.length) { UI.toast('No questions available.'); return; }
    Quiz.startDaily(all);
    renderCurrentQuestion();
    UI.show('quiz');
  }

  function renderCurrentQuestion() {
    const q = Quiz.getCurrentQuestion();
    const progress = Quiz.getProgress();
    const mode = Quiz.getState().mode;
    UI.renderQuestion(q, progress, mode);
  }

  // ── ANSWER SELECTION ──
  function selectAnswer(optionText) {
    const result = Quiz.answer(optionText);
    const mode = Quiz.getState().mode;
    if (mode !== 'exam') {
      UI.markSelectedOption(optionText, result.isCorrect);
    }
    else {
      UI.markSelectedExam(optionText)
    }
    UI.showAnswerFeedback(result, mode);
  }

  // ── NEXT QUESTION ──
  function nextQuestion() {
    const hasNext = Quiz.next();
    if (hasNext) {
      renderCurrentQuestion();
    } else {
      // Quiz finished
      const result = Quiz.finish();
      UI.renderResults(result);
    }
  }

  // ── FINISH EXAM (early submit) ──
  function finishExam() {
    if (!confirm('Are you sure you want to submit the exam?')) return;
    Quiz.stopTimer();
    const result = Quiz.finish();
    UI.renderResults(result);
  }

  // ── SERVICE WORKER ──
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js')
        .then(reg => console.log('SW registered:', reg.scope))
        .catch(err => console.warn('SW failed:', err));
    }
  }

  // ── REFRESH CONTENT ──
  function refreshContent() {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage('REFRESH_DATA');
      questionsCache = {};
      questionGroupsCache = {};
      UI.toast('🔄 Content refreshed!');
    } else {
      questionsCache = {};
      questionGroupsCache = {};
      UI.toast('🔄 Cache cleared. Reloading...');
      setTimeout(() => location.reload(), 800);
    }
  }

  // ── PWA INSTALL PROMPT ──
  function setupInstallPrompt() {
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      deferredInstallPrompt = e;
      const banner = document.getElementById('install-banner');
      if (banner && !localStorage.getItem('install_dismissed')) {
        setTimeout(() => banner.style.display = 'flex', 2000);
      }
    });
  }

  function promptInstall() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then(result => {
        if (result.outcome === 'accepted') UI.toast('✓ App installed successfully!');
        deferredInstallPrompt = null;
        dismissInstall();
      });
    }
  }

  function dismissInstall() {
    const banner = document.getElementById('install-banner');
    if (banner) banner.style.display = 'none';
    localStorage.setItem('install_dismissed', '1');
  }

  // ── BACK NAVIGATION ──
  function goBack(destination) {
    Quiz.stopTimer();
    UI.show(destination);
  }

  function exitQuiz() {
    const mode = Quiz.getState().mode;
    Quiz.stopTimer();
    UI.show(mode === 'exam' ? 'exam-years' : 'subject-detail');
  }

  return {
    init, openSubject, startPractice, startExam, startExamYear, startDaily,
    selectAnswer, nextQuestion, finishExam,
    refreshContent, promptInstall, dismissInstall, goBack, exitQuiz,
    renderSubjectsScreen
  };
})();

// Boot
document.addEventListener('DOMContentLoaded', App.init);
