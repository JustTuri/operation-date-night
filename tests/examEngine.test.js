import test from 'node:test';
import assert from 'node:assert/strict';
import { createExamSession, submitExamAttempt, normalizeAnswer } from '../src/games/examEngine.js';
import { evaluateGridCaptcha, evaluateSliderCaptcha, shuffleTiles } from '../src/games/captchaEngine.js';
import { gamesConfig } from '../config/games.js';

test('examEngine: normalizeAnswer trims, uppercases, and collapses whitespace', () => {
  assert.equal(normalizeAnswer('  pretzel-7  '), 'PRETZEL-7');
  assert.equal(normalizeAnswer('date   night'), 'DATE NIGHT');
});

test('examEngine: wrong answers NEVER advance and unlock hints after configured tries', () => {
  const qList = [
    {
      id: 'q1',
      type: 'text',
      acceptedAnswers: ['PRETZEL-7'],
      hint: 'Check Section 7.4(b)',
      explanation: 'Nice!',
    },
    {
      id: 'q2',
      type: 'choice',
      options: ['Wrong', 'Right'],
      correctIndex: 1,
      hint: 'Pick B',
      explanation: 'Done!',
    },
  ];
  let session = createExamSession(qList, 2);

  // Attempt 1: wrong -> stays on q1, no hint yet
  let res = submitExamAttempt(session, 'WRONG', ['Nope #1', 'Nope #2']);
  assert.equal(res.ok, false);
  assert.equal(res.session.currentIndex, 0);
  assert.equal(res.showHint, false);
  assert.equal(res.feedback, 'Nope #1');
  session = res.session;

  // Attempt 2: wrong -> stays on q1, hint unlocked!
  res = submitExamAttempt(session, 'STILL WRONG', ['Nope #1', 'Nope #2']);
  assert.equal(res.ok, false);
  assert.equal(res.session.currentIndex, 0);
  assert.equal(res.showHint, true);
  assert.equal(res.hint, 'Check Section 7.4(b)');
  session = res.session;

  // Attempt 3: correct (lowercase + spaces) -> advances to q2
  res = submitExamAttempt(session, '  pretzel-7 ', ['Nope']);
  assert.equal(res.ok, true);
  assert.equal(res.session.currentIndex, 1);
  assert.equal(res.completed, false);
  session = res.session;

  // Wrong choice on q2 -> stays on q2!
  res = submitExamAttempt(session, 0, ['Nope']);
  assert.equal(res.ok, false);
  assert.equal(res.session.currentIndex, 1);
  session = res.session;

  // Right choice on q2 -> completes!
  res = submitExamAttempt(session, 1, ['Nope']);
  assert.equal(res.ok, true);
  assert.equal(res.completed, true);
  assert.equal(res.session.completed, true);
});

test('captchaEngine: enforces first-attempt recalibration joke then verifies', () => {
  const tiles = gamesConfig.captcha.tiles;
  const targets = tiles.filter((t) => t.isTarget).map((t) => t.id);

  // Wrong selection
  const bad = evaluateGridCaptcha({ tiles, selectedIds: ['t2'], attemptCount: 0, triggerFirstAttemptRecalibration: true });
  assert.equal(bad.ok, false);
  assert.equal(bad.reason, 'mismatch');

  // Correct on attempt 0 -> recalibrate gag!
  const first = evaluateGridCaptcha({ tiles, selectedIds: targets, attemptCount: 0, triggerFirstAttemptRecalibration: true });
  assert.equal(first.ok, false);
  assert.equal(first.reason, 'recalibrate');

  // Correct on attempt 1 -> verified!
  const second = evaluateGridCaptcha({ tiles, selectedIds: targets, attemptCount: 1, triggerFirstAttemptRecalibration: true });
  assert.equal(second.ok, true);
  assert.equal(second.reason, 'verified');

  // Slider bounds
  assert.equal(evaluateSliderCaptcha(77.5, 78, 83), false);
  assert.equal(evaluateSliderCaptcha(80.5, 78, 83), true);
  assert.equal(evaluateSliderCaptcha(83.5, 78, 83), false);
});

test('captchaEngine: shuffleTiles preserves items and visibly changes order', () => {
  const tiles = gamesConfig.captcha.tiles;
  const shuffled = shuffleTiles(tiles, () => 0.42);
  assert.equal(shuffled.length, tiles.length);
  const origIds = tiles.map((t) => t.id).sort();
  const shufIds = shuffled.map((t) => t.id).sort();
  assert.deepEqual(shufIds, origIds);
  const orderChanged = shuffled.some((t, i) => t.id !== tiles[i].id);
  assert.equal(orderChanged, true);
});
