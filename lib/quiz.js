// Shared quiz validation used by the manual editor and the AI generator.
export function cleanQuiz(qs) {
  if (!Array.isArray(qs)) throw new Error('Bad quiz');
  const clean = [];
  for (const [i, q] of qs.slice(0, 30).entries()) {
    const opts = (q.options || []).map(o => String(o || '').trim()).slice(0, 6);
    const ans = [...new Set((q.answer || []).map(Number).filter(n => Number.isInteger(n) && n >= 0 && n < opts.length))];
    if (!String(q.q || '').trim() || opts.length < 2 || opts.some(o => !o)) throw new Error(`Question ${i + 1}: fill in the question and every option`);
    if (!ans.length) throw new Error(`Question ${i + 1}: tick at least one correct answer`);
    clean.push({ q: String(q.q).trim().slice(0, 500), options: opts.map(o => o.slice(0, 300)), answer: ans.sort(), multi: ans.length > 1 || !!q.multi, why: String(q.why || '').trim().slice(0, 500) });
  }
  return clean;
}
export const QUIZ_SCHEMA = {
  type: 'OBJECT', properties: { questions: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
    q: { type: 'STRING' }, options: { type: 'ARRAY', items: { type: 'STRING' } }, answer: { type: 'ARRAY', items: { type: 'INTEGER' } }, why: { type: 'STRING' },
  }, required: ['q', 'options', 'answer', 'why'] } } }, required: ['questions'],
};
export const quizPrompt = (course, lesson, isVideo) => `You are writing the end-of-lesson quiz for Sommyart Academy, a Nigerian online school teaching AI, digital creativity, web development and digital marketing.
Course: "${course}". Lesson: "${lesson}".
${isVideo ? 'Watch and listen to the whole lesson video above.' : 'Read the whole lesson document above.'}
Write exactly 7 multiple-choice questions that check whether a student understood and can apply what THIS lesson actually teaches (tools, steps, ideas, tips the instructor gives). Do not ask about things that are not in the lesson, about the instructor's appearance, or trivia like timestamps.
Rules:
- Each question has 4 short options. "answer" lists the 0-based index of the correct option(s).
- Make 5 or 6 questions single-answer and at most 2 "choose all that apply" questions (2 correct options).
- Spread correct answers across positions A-D. Wrong options must be believable.
- "why" is one short sentence explaining the right answer, in simple English.
- Simple, friendly English for beginners. No "all of the above" / "none of the above".`;
