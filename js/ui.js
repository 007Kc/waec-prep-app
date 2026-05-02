// ui.js — All screen rendering and UI logic

const UI = (() => {

  // ── HELPERS ──
  function show(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(screenId);
    if (el) { el.classList.add('active'); el.scrollTop = 0; window.scrollTo(0, 0); }
  }

  function toast(msg, duration = 2500) {
    const old = document.querySelector('.toast');
    if (old) old.remove();
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), duration);
  }

  function gradeInfo(pct) {
    if (pct >= 75) return { label: 'Excellent!', cls: 'grade-a', msg: 'Outstanding! You are well prepared.' };
    if (pct >= 60) return { label: 'Good', cls: 'grade-b', msg: 'Good performance. Keep practising!' };
    if (pct >= 50) return { label: 'Average', cls: 'grade-c', msg: 'You\'re getting there. Review weak areas.' };
    return { label: 'Needs Work', cls: 'grade-f', msg: 'Don\'t give up. Review your notes and try again.' };
  }

  // ── HOME ──
  function renderHome(subjects) {
    const streak = Storage.getStreak();
    const stats = Storage.getOverallStats();
    const dailyDone = Storage.isDailyDone();

    document.getElementById('streak-count').textContent = streak.count;
    document.getElementById('streak-label').textContent = streak.count === 1 ? '1 day streak' : `${streak.count} day streak`;

    const dailyBanner = document.getElementById('daily-banner');
    if (dailyDone) {
      dailyBanner.querySelector('.daily-text strong').textContent = 'Daily Quiz Done ✓';
      dailyBanner.querySelector('.daily-text span').textContent = 'Come back tomorrow!';
      dailyBanner.querySelector('.daily-btn').textContent = 'Completed';
      dailyBanner.querySelector('.daily-btn').disabled = true;
    }
  }

  // ── SUBJECTS LIST ──
  function renderSubjects(subjects, counts) {
    const grid = document.getElementById('subjects-grid');
    grid.innerHTML = subjects.map(s => `
      <div class="subject-card" style="--subject-color:${s.color}" onclick="App.openSubject('${s.id}')">
        <div class="subject-icon">${s.icon}</div>
        <div class="subject-name">${s.name}</div>
        <div class="subject-count">${counts[s.id] || 0} questions</div>
      </div>
    `).join('');
  }

  // ── SUBJECT DETAIL ──
  function renderSubjectDetail(subject) {
    document.getElementById('subject-detail-title').textContent = subject.name;
    document.getElementById('subject-hero-icon').textContent = subject.icon;
    document.getElementById('subject-hero-name').textContent = subject.name;
  }

  // ── QUIZ SCREEN ──
  function renderExamYears(subject, groups) {
    document.getElementById('exam-years-title').textContent = subject.name;
    document.getElementById('exam-years-hero-icon').textContent = subject.icon;
    document.getElementById('exam-years-hero-name').textContent = subject.name;

    const total = groups.reduce((sum, group) => sum + group.questions.length, 0);
    document.getElementById('exam-years-hero-count').textContent = `${total} exam questions`;

    const grid = document.getElementById('exam-years-grid');
    grid.innerHTML = groups.map(group => {
      const count = group.questions.length;
      const disabled = count === 0;
      return `
        <button class="year-card ${disabled ? 'disabled' : ''}" ${disabled ? 'disabled' : `onclick="App.startExamYear(${group.year})"`}>
          <span class="year-value">${group.year}</span>
          <span class="year-count">${count ? `${count} questions` : 'Coming soon'}</span>
        </button>
      `;
    }).join('');
  }

  function renderQuestion(q, progress, mode) {
    const isExam = mode === 'exam';
    document.getElementById('quiz-title').textContent = isExam ? '📋 Exam Mode' : '📚 Practice Mode';
    document.getElementById('quiz-counter').textContent = `${progress.current} / ${progress.total}`;
    document.getElementById('progress-fill').style.width = progress.pct + '%';
    document.getElementById('topic-tag').textContent = `${q.topic} • ${q.year || ''}`;
    document.getElementById('question-year').textContent = `WAEC ${q.year || ''}`;
    document.getElementById('question-text').textContent = q.question;

    const scoreBadge = document.getElementById('quiz-score-badge');
    if (isExam) {
      scoreBadge.style.display = 'none';
    } else {
      scoreBadge.style.display = 'inline-flex';
      scoreBadge.textContent = `Score ${progress.score}`;
    }

    const timerEl = document.getElementById('quiz-timer');
    timerEl.style.display = isExam ? 'inline-flex' : 'none';

    const opts = document.getElementById('options-list');
    const letters = ['A', 'B', 'C', 'D', 'E'];
    opts.innerHTML = q.options.map((opt, i) => `
      <button class="option-btn" onclick="App.selectAnswer('${opt.replace(/'/g, "\\'")}')">
        <span class="option-letter">${letters[i]}</span>
        <span class="option-text">${opt}</span>
      </button>
    `).join('');

    document.getElementById('explanation-box').style.display = 'none';
    document.getElementById('next-btn').style.display = 'none';
  }

  function showAnswerFeedback(result, mode) {
    if (mode === 'exam') {
      const prog = Quiz.getProgress();
      const nextBtn = document.getElementById('next-btn');
      nextBtn.textContent = prog.current >= prog.total ? 'See Results →' : 'Next →';
      nextBtn.style.display = 'flex';
      return;
    }

    const btns = document.querySelectorAll('.option-btn');
    btns.forEach(btn => {
      const text = btn.querySelector('.option-text').textContent;
      if (text === result.correct) btn.classList.add('correct');
    });

    const expBox = document.getElementById('explanation-box');
    document.getElementById('explanation-text').textContent = result.explanation;
    expBox.style.display = 'block';
    document.getElementById('next-btn').style.display = 'flex';

    const prog = Quiz.getProgress();
    const scoreBadge = document.getElementById('quiz-score-badge');
    if (scoreBadge) scoreBadge.textContent = `Score ${prog.score}`;

    const nextBtn = document.getElementById('next-btn');
    nextBtn.textContent = prog.current >= prog.total ? 'See Results →' : 'Next →';
  }

  function markSelectedOption(optionText, isCorrect) {
    document.querySelectorAll('.option-btn').forEach(btn => {
      btn.disabled = false;
      btn.classList.remove('selected', 'correct', 'wrong');
      if (btn.querySelector('.option-text').textContent === optionText) {
        btn.classList.add(isCorrect ? 'correct' : 'wrong');
        btn.classList.add('selected');
      }
    });
  }

  function markSelectedExam(optionText) {
    document.querySelectorAll('.option-btn').forEach(btn => {
      btn.disabled = false;
      btn.classList.remove('selected', 'correct', 'wrong');
      if (btn.querySelector('.option-text').textContent === optionText) {
        btn.classList.add('selected');
      }
    });
  }

  function updateTimer(seconds) {
    const el = document.getElementById('quiz-timer');
    if (!el) return;
    el.textContent = '⏱ ' + Quiz.formatTime(seconds);
    if (seconds <= 60) el.classList.add('timer-warning');
    else el.classList.remove('timer-warning');
  }

  // ── RESULTS ──
  function renderResults(result) {
    const grade = gradeInfo(result.pct);
    document.getElementById('score-pct-val').textContent = result.pct + '%';
    document.getElementById('score-sub').textContent = `${result.correct}/${result.total} correct`;

    // Animate SVG ring
    const circ = 2 * Math.PI * 54;
    const fill = (result.pct / 100) * circ;
    const arc = document.getElementById('score-arc');
    if (arc) {
      arc.setAttribute('stroke-dasharray', `0 ${circ}`);
      setTimeout(() => {
        arc.style.transition = 'stroke-dasharray 0.8s ease';
        arc.setAttribute('stroke-dasharray', `${fill} ${circ}`);
      }, 100);
    }

    document.getElementById('grade-badge').className = `grade-badge ${grade.cls}`;
    document.getElementById('grade-badge').textContent = grade.label;
    document.getElementById('grade-msg').textContent = grade.msg;
    document.getElementById('stat-correct').textContent = result.correct;
    document.getElementById('stat-wrong').textContent = result.wrong;
    document.getElementById('stat-total').textContent = result.total;
    document.getElementById('result-subject').textContent = result.subjectName;
    document.getElementById('result-mode').textContent = result.mode === 'exam' ? 'Exam Mode' : 'Practice Mode';

    // Review section
    renderReview(result.questions);
    show('results');
  }

  function renderReview(questions) {
    const list = document.getElementById('review-list');
    list.innerHTML = questions.map((q, i) => {
      const correct = q.userAnswer === q.answer;
      const unanswered = q.userAnswer === null;
      return `
        <div class="review-item">
          <div class="review-q"><strong>Q${i + 1}.</strong> ${q.question}</div>
          <div class="review-answers">
            ${unanswered
          ? `<div class="review-answer your-wrong">⚠ Not answered</div>`
          : `<div class="review-answer ${correct ? 'your-correct' : 'your-wrong'}">
                  ${correct ? '✓' : '✗'} Your answer: ${q.userAnswer}
                </div>`
        }
            ${!correct ? `<div class="review-answer correct-ans">✓ Correct: ${q.answer}</div>` : ''}
          </div>
          <div class="review-exp">💡 ${q.explanation}</div>
        </div>
      `;
    }).join('');
  }

  // ── PROGRESS SCREEN ──
  function renderProgress() {
    const stats = Storage.getOverallStats();
    const streak = Storage.getStreak();
    const weak = Storage.getWeakTopics();
    const history = Storage.getHistory();

    document.getElementById('prog-total-quizzes').textContent = stats.totalQuizzes;
    document.getElementById('prog-avg-score').textContent = stats.avgScore + '%';
    document.getElementById('prog-streak').textContent = streak.count;
    document.getElementById('prog-best').textContent = stats.bestScore + '%';

    const weakList = document.getElementById('weak-topics-list');
    if (weak.length === 0) {
      weakList.innerHTML = '<div class="empty-state" style="padding:20px"><div class="empty-icon">🎯</div><div class="empty-desc">Complete more quizzes to see your weak topics.</div></div>';
    } else {
      weakList.innerHTML = weak.map(t => `
        <div class="weak-topic-item">
          <div>
            <div class="weak-topic-name">${t.topic}</div>
            <div class="weak-topic-sub">${t.subject} • ${t.total} attempts</div>
          </div>
          <div class="weak-pct">${t.pct}%</div>
        </div>
      `).join('');
    }

    const histEl = document.getElementById('history-list');
    if (history.length === 0) {
      histEl.innerHTML = '<div class="empty-state" style="padding:20px"><div class="empty-icon">📋</div><div class="empty-desc">No quiz history yet. Start practising!</div></div>';
    } else {
      histEl.innerHTML = history.slice(0, 20).map(h => {
        const pass = h.pct >= 50;
        const date = new Date(h.date).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
        return `
          <div class="history-item">
            <div class="history-dot ${pass ? 'pass' : 'fail'}">${h.pct}%</div>
            <div class="history-info">
              <div class="history-subject">${h.subjectName}</div>
              <div class="history-date">${date} · ${h.correct}/${h.total} correct</div>
              <div class="history-mode">${h.mode === 'exam' ? '📋 Exam' : '📚 Practice'}</div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // ── NOTES SCREEN ──
  function renderNotes(subjects) {
    const list = document.getElementById('notes-subject-list');
    list.innerHTML = subjects.map(s => `
      <div class="notes-subject-btn">
        <span class="notes-subject-icon">${s.icon}</span>
        <span class="notes-subject-name">${s.name}</span>
        <span class="notes-coming-soon">Coming soon</span>
      </div>
    `).join('');
  }

  return {
    show, toast, renderHome, renderSubjects, renderSubjectDetail, renderExamYears,
    renderQuestion, showAnswerFeedback, markSelectedOption, markSelectedExam,
    updateTimer, renderResults, renderProgress, renderNotes
  };
})();
