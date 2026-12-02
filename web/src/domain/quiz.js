export const modeLabels = { practice: '专题练习', test: '顺序测试', review: '错题重练' }

export function checkAnswer(question, selection) {
  return Array.isArray(selection) && selection.length === question.answers.length &&
    question.answers.every((index) => selection.includes(index)) && new Set(selection).size === selection.length
}

export function summarize(session, now = Date.now()) {
  let correct = 0
  let incorrect = 0
  let unanswered = 0
  for (const question of session.questions) {
    const selection = session.responses[question.id]
    if (!selection?.length) unanswered += 1
    else if (checkAnswer(question, selection)) correct += 1
    else incorrect += 1
  }
  return {
    ...session, correct, incorrect, unanswered, endedAt: now,
    score: session.questions.length ? Math.round((correct / session.questions.length) * 100) : 0,
  }
}

export function updateMistakes(existing, result) {
  const next = new Map(existing.map((item) => [item.question.id, item]))
  for (const question of result.questions) {
    const answer = result.responses[question.id]
    if (!answer?.length) continue
    if (checkAnswer(question, answer)) {
      if (result.mode === 'review') next.delete(question.id)
    } else {
      const prior = next.get(question.id)
      next.set(question.id, {
        question, answer, count: (prior?.count ?? 0) + 1,
        bankTitle: prior?.bankTitle ?? result.bankTitle, lastAt: result.endedAt,
      })
    }
  }
  return [...next.values()].sort((a, b) => b.lastAt - a.lastAt)
}
