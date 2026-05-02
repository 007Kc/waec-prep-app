// quiz.js — Quiz and Exam mode logic

const Quiz = (() => {
  let state = {
    questions: [],
    current: 0,
    answers: [],
    score: 0,
    mode: 'practice', // 'practice' | 'exam' | 'daily'
    subject: null,
    subjectName: '',
    startTime: null,
    timer: null,
    timeLeft: 0,
    examDuration: 45 * 60, // seconds
  };

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function start(questions, mode, subject, subjectName) {
    state.questions = mode === 'exam'
      ? shuffle(questions)
      : shuffle(questions).slice(0, Math.min(20, questions.length));
    state.current = 0;
    state.answers = new Array(state.questions.length).fill(null);
    state.score = 0;
    state.mode = mode;
    state.subject = subject;
    state.subjectName = subjectName;
    state.startTime = Date.now();
    if (mode === 'exam') startTimer();
    return state;
  }

  function startDaily(questions) {
    const pool = shuffle(questions).slice(0, APP_CONFIG.dailyQuizCount);
    return start(pool, 'daily', 'mixed', 'Daily Quiz');
  }

  function recalculateScore() {
    state.score = state.answers.reduce((score, answer, i) => {
      return score + (answer === state.questions[i].answer ? 1 : 0);
    }, 0);
  }

  function answer(optionText) {
    const q = state.questions[state.current];
    const isCorrect = optionText === q.answer;
    state.answers[state.current] = optionText;
    recalculateScore();
    return { isCorrect, selected: optionText, correct: q.answer, explanation: q.explanation };
  }

  function next() {
    if (state.current < state.questions.length - 1) {
      state.current++;
      return true;
    }
    return false;
  }

  function prev() {
    if (state.current > 0) { state.current--; return true; }
    return false;
  }

  function getProgress() {
    return {
      current: state.current + 1,
      total: state.questions.length,
      pct: Math.round(((state.current + 1) / state.questions.length) * 100),
      answered: state.answers.filter(a => a !== null).length,
      score: state.score,
    };
  }

  function getCurrentQuestion() {
    return state.questions[state.current];
  }

  function getState() { return state; }

  function startTimer() {
    state.timeLeft = state.examDuration;
    clearInterval(state.timer);
    state.timer = setInterval(() => {
      state.timeLeft--;
      UI.updateTimer(state.timeLeft);
      if (state.timeLeft <= 0) finish();
    }, 1000);
  }

  function stopTimer() {
    clearInterval(state.timer);
    state.timer = null;
  }

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }

  function finish() {
    stopTimer();
    recalculateScore();
    const duration = Math.round((Date.now() - state.startTime) / 1000);
    const total = state.questions.length;
    const correct = state.score;
    const pct = Math.round((correct / total) * 100);

    const resultQuestions = state.questions.map((q, i) => ({
      ...q,
      userAnswer: state.answers[i],
      isCorrect: state.answers[i] === q.answer,
    }));

    const result = {
      subject: state.subject,
      subjectName: state.subjectName,
      mode: state.mode,
      total,
      correct,
      wrong: total - correct,
      pct,
      duration,
      date: new Date().toISOString(),
      questions: resultQuestions,
    };

    if (state.mode === 'daily') Storage.markDailyDone();
    Storage.saveResult(result);
    return result;
  }

  return { start, startDaily, answer, next, prev, getProgress, getCurrentQuestion, getState, finish, stopTimer, formatTime };
})();
