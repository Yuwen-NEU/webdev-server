// Pure helpers shared by the quiz routes: grading, availability, and
// hiding answers from students.

const normalize = (text) =>
  String(text ?? "")
    .trim()
    .toLowerCase();

// Returns true when `answer` (always a string) is right for `question`.
export function isCorrect(question, answer) {
  if (answer === undefined || answer === null || answer === "") return false;
  switch (question.type) {
    case "TRUE_FALSE":
      return String(answer) === String(question.correctBoolean);
    case "FILL_IN_BLANK":
      return (question.answers ?? []).some(
        (accepted) => normalize(accepted) === normalize(answer),
      );
    default: // MULTIPLE_CHOICE: answer is the chosen choice's _id
      return (question.choices ?? []).some(
        (choice) => choice.correct && choice._id === answer,
      );
  }
}

// answers: { [questionId]: string }
export function gradeQuiz(quiz, answers = {}) {
  const graded = (quiz.questions ?? []).map((question) => {
    const answer = answers[question._id] ?? "";
    const correct = isCorrect(question, answer);
    return {
      question: question._id,
      answer: String(answer),
      correct,
      points: correct ? Number(question.points) || 0 : 0,
    };
  });
  return {
    answers: graded,
    score: graded.reduce((total, a) => total + a.points, 0),
    totalPoints: (quiz.questions ?? []).reduce(
      (total, q) => total + (Number(q.points) || 0),
      0,
    ),
  };
}

// "NOT_YET" before availableDate, "CLOSED" after dueDate (or untilDate,
// if earlier), else "AVAILABLE".
export function availability(quiz, now = new Date()) {
  if (quiz.availableDate && now < new Date(quiz.availableDate))
    return "NOT_YET";
  if (quiz.dueDate && now > new Date(quiz.dueDate)) return "CLOSED";
  if (quiz.untilDate && now > new Date(quiz.untilDate)) return "CLOSED";
  return "AVAILABLE";
}

export const attemptsAllowed = (quiz) =>
  quiz.multipleAttempts ? Math.max(1, Number(quiz.howManyAttempts) || 1) : 1;

// May this student see the correct answers right now?
export function canSeeCorrectAnswers(quiz, now = new Date()) {
  if (quiz.showCorrectAnswers === "NEVER") return false;
  if (quiz.showCorrectAnswers === "AFTER_DUE_DATE") {
    return !!quiz.dueDate && now > new Date(quiz.dueDate);
  }
  return true; // IMMEDIATELY
}

// Student copy of a quiz: no correct answers, no access code.
export function forStudent(quiz, { keepAnswers = false } = {}) {
  const { accessCode, ...rest } = quiz;
  return {
    ...rest,
    hasAccessCode: !!accessCode,
    questions: (quiz.questions ?? []).map((q) =>
      keepAnswers
        ? q
        : {
            _id: q._id,
            type: q.type,
            title: q.title,
            points: q.points,
            question: q.question,
            choices: (q.choices ?? []).map(({ _id, text }) => ({ _id, text })),
          },
    ),
  };
}
