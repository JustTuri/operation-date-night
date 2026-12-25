import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config/index.js';

test('config: Terms hiddenClauseCodeWord appears in Terms AND Exam accepts it', () => {
  const codeWord = config.terms.hiddenClauseCodeWord;
  const termsBlob = config.terms.sections
    .map((s) => `${s.highlightClause || ''} ${s.paragraphs.join(' ')}`)
    .join(' ');
  assert.ok(termsBlob.includes(codeWord), `Expected ${codeWord} in Terms text`);

  const lookbackQ = config.games.exam.questions.find((q) => q.isTermsLookback);
  assert.ok(lookbackQ, 'Exam must include a Terms look-back question');
  assert.ok(
    lookbackQ.acceptedAnswers.some((a) => a.toUpperCase() === codeWord.toUpperCase()),
    'Exam look-back question must accept hiddenClauseCodeWord'
  );
});

test('config: Substantial notifications pool (>40) and zero competing-applicant jokes', () => {
  assert.ok(config.notifications.items.length >= 40, `Expected >=40 notifications, got ${config.notifications.items.length}`);
  const allCopy = JSON.stringify({
    copy: config.copy,
    notifications: config.notifications,
    terms: config.terms,
  });
  assert.equal(/1,247 applicants ahead/i.test(allCopy), false);
});

test('config: all referenced local image paths exist on disk', () => {
  const paths = [
    config.media.seal,
    config.media.giftPhoto,
    config.media.mazeSurpriseImage,
    config.media.gooseMemeImage,
    ...Object.values(config.media.captchaTiles),
  ];
  for (const rel of paths) {
    const abs = path.resolve(process.cwd(), rel);
    assert.equal(fs.existsSync(abs), true, `Missing asset file: ${rel}`);
  }
});

test('config: devPreviewMode defaults to false for production safety', () => {
  assert.equal(config.api.devPreviewMode, false);
});

test('config: Terms & Conditions is substantial (>= 3000 words)', () => {
  const fullText =
    config.terms.sections
      .map((s) => `${s.heading} ${s.highlightClause || ''} ${s.paragraphs.join(' ')}`)
      .join(' ') +
    ' ' +
    config.terms.customInterlude.lines.join(' ');
  const wordCount = fullText.trim().split(/\s+/).length;
  assert.ok(wordCount >= 3000, `Expected >= 3000 words in Terms, got ${wordCount}`);
});
