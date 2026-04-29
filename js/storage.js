// storage.js — Handles all persistent data

const Storage = (() => {
  const PREFIX = 'waec_';

  function get(key, fallback = null) {
    try {
      const val = localStorage.getItem(PREFIX + key);
      return val !== null ? JSON.parse(val) : fallback;
    } catch { return fallback; }
  }

  function set(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
    catch { return false; }
  }

  function remove(key) {
    localStorage.removeItem(PREFIX + key);
  }

  // ── QUIZ HISTORY ──
  function saveResult(result) {
    const history = get('history', []);
    history.unshift({ ...result, id: Date.now() });
    if (history.length > 100) history.splice(100);
    set('history', history);
    updateTopicStats(result);
    updateStreakOnResult();
  }

  function getHistory() {
    return get('history', []);
  }

  // ── TOPIC STATS ──
  function updateTopicStats(result) {
    const stats = get('topic_stats', {});
    result.questions.forEach(q => {
      const key = `${q.subject}::${q.topic}`;
      if (!stats[key]) stats[key] = { subject: q.subject, topic: q.topic, correct: 0, total: 0 };
      stats[key].total++;
      if (q.userAnswer === q.answer) stats[key].correct++;
    });
    set('topic_stats', stats);
  }

  function getWeakTopics(limit = 5) {
    const stats = get('topic_stats', {});
    return Object.values(stats)
      .filter(t => t.total >= 3)
      .map(t => ({ ...t, pct: Math.round((t.correct / t.total) * 100) }))
      .sort((a, b) => a.pct - b.pct)
      .slice(0, limit);
  }

  function getTopicStats() {
    return get('topic_stats', {});
  }

  // ── STREAK ──
  function updateStreakOnResult() {
    const today = new Date().toDateString();
    const streak = get('streak', { count: 0, lastDate: null });
    if (streak.lastDate === today) return;
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (streak.lastDate === yesterday) {
      streak.count++;
    } else if (streak.lastDate !== today) {
      streak.count = 1;
    }
    streak.lastDate = today;
    set('streak', streak);
  }

  function getStreak() {
    return get('streak', { count: 0, lastDate: null });
  }

  // ── OVERALL STATS ──
  function getOverallStats() {
    const history = getHistory();
    if (!history.length) return { totalQuizzes: 0, totalQuestions: 0, avgScore: 0, bestScore: 0 };
    const totalQuizzes = history.length;
    const totalQuestions = history.reduce((s, h) => s + (h.total || 0), 0);
    const scores = history.map(h => h.pct || 0);
    const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const bestScore = Math.max(...scores);
    return { totalQuizzes, totalQuestions, avgScore, bestScore };
  }

  // ── DAILY QUIZ ──
  function isDailyDone() {
    const today = new Date().toDateString();
    return get('daily_done', null) === today;
  }

  function markDailyDone() {
    set('daily_done', new Date().toDateString());
  }

  return { get, set, remove, saveResult, getHistory, getWeakTopics, getTopicStats, getStreak, getOverallStats, isDailyDone, markDailyDone };
})();
