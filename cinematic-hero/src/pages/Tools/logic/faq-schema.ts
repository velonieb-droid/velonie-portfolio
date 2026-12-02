// @ts-nocheck -- verbatim JavaScript port; behaviour is pinned by tests/tools-logic.test.mjs.
// Ported verbatim from assets/tools/js/faq-schema.js (the live tool's pure logic).
// Only the DOM binding (init) was removed; the React page replaces it.
// Covered by tests/tools-logic.test.mjs (the original suite, run against this copy).
// FAQ Schema Generator. Runs entirely in the browser.


const trim = (value) => String(value ?? '').trim();

/**
 * Check each row. Rows that are completely empty are ignored.
 * Returns { rowErrors: [{question, answer}], complete: [{question, answer}], message }.
 */
export function validateFaq(items) {
  const rowErrors = [];
  const complete = [];
  items.forEach((item) => {
    const question = trim(item.question);
    const answer = trim(item.answer);
    const err = { question: '', answer: '' };
    if (question && !answer) err.answer = 'Add an answer for this question.';
    if (!question && answer) err.question = 'Add the question this answer belongs to.';
    if (question && answer) complete.push({ question, answer });
    rowErrors.push(err);
  });
  const hasErrors = rowErrors.some((e) => e.question || e.answer);
  let message = '';
  if (hasErrors) message = 'Complete or remove the highlighted items to generate the schema.';
  else if (complete.length === 0) message = 'Add at least one question and its answer to generate the schema.';
  return { rowErrors, complete, valid: !hasErrors && complete.length > 0, message };
}

/** Build the Schema.org FAQPage object. */
export function buildFaqObject(pairs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: pairs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer }
    }))
  };
}

/**
 * Serialize with JSON.stringify, then escape "<" as <.
 * The result is still valid JSON, and text such as </script> or <!-- can no longer
 * end or confuse the surrounding HTML script element.
 */
export function serializeJsonLd(object) {
  return JSON.stringify(object, null, 2).replace(/</g, '\\u003c');
}

export function buildFaqOutput(pairs, wrap) {
  const json = serializeJsonLd(buildFaqObject(pairs));
  return wrap ? `<script type="application/ld+json">\n${json}\n</script>\n` : json + '\n';
}
