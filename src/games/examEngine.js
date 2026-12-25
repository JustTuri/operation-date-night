/**
 * PURE RELATIONSHIP EXAM ENGINE (Zero DOM dependencies — fully unit-testable)
 * ---------------------------------------------------------------------------
 * Enforces STRICT correctness: incorrect answers NEVER advance the exam!
 * Tracks wrong attempts per question and unlocks progressive hints cleanly.
 */

export function normalizeAnswer(value) {
  return String(value ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, ' ');
}

export function checkExamAnswer(question, submission) {
  if (!question) return false;
  if (question.type === 'choice') {
    return Number(submission) === Number(question.correctIndex);
  }
  if (question.type === 'text') {
    const normalized = normalizeAnswer(submission);
    if (!normalized) return false;
    const accepted = (question.acceptedAnswers || []).map(normalizeAnswer);
    return accepted.includes(normalized);
  }
  return false;
}

export function createExamSession(questions, hintsUnlockAfterAttempts = 2) {
  return {
    questions,
    hintsUnlockAfterAttempts,
    currentIndex: 0,
    attemptsByQuestion: {},
    wrongTotal: 0,
    completed: false,
  };
}

export function submitExamAttempt(session, submission, feedbackPool = []) {
  if (session.completed) {
    return { ok: true, alreadyCompleted: true, session };
  }

  const question = session.questions[session.currentIndex];
  const prevAttempts = session.attemptsByQuestion[question.id] || 0;
  const attempts = prevAttempts + 1;
  const nextAttemptsMap = { ...session.attemptsByQuestion, [question.id]: attempts };

  const isCorrect = checkExamAnswer(question, submission);

  if (!isCorrect) {
    const nextWrongTotal = session.wrongTotal + 1;
    const feedback =
      feedbackPool.length > 0
        ? feedbackPool[(nextWrongTotal - 1) % feedbackPool.length]
        : 'Incorrect. Please try again.';
    const showHint = attempts >= session.hintsUnlockAfterAttempts;
    return {
      ok: false,
      feedback,
      attempts,
      showHint,
      hint: showHint ? question.hint : null,
      session: {
        ...session,
        attemptsByQuestion: nextAttemptsMap,
        wrongTotal: nextWrongTotal,
        // STRICT: NEVER advance currentIndex on a wrong answer!
        currentIndex: session.currentIndex,
      },
    };
  }

  const isLast = session.currentIndex >= session.questions.length - 1;
  return {
    ok: true,
    explanation: question.explanation || 'Correct!',
    completed: isLast,
    session: {
      ...session,
      attemptsByQuestion: nextAttemptsMap,
      currentIndex: isLast ? session.currentIndex : session.currentIndex + 1,
      completed: isLast,
    },
  };
}
