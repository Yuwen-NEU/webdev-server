import mongoose from "mongoose";

// Questions live inside their quiz (one-to-few, always loaded together).
// Each type uses only its own answer field:
//   MULTIPLE_CHOICE -> choices[] (exactly one has correct: true)
//   TRUE_FALSE      -> correctBoolean
//   FILL_IN_BLANK   -> answers[] (any match counts, case-insensitive)
const questionSchema = new mongoose.Schema(
  {
    _id: String,
    type: {
      type: String,
      enum: ["MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_IN_BLANK"],
      default: "MULTIPLE_CHOICE",
    },
    title: { type: String, default: "New Question" },
    points: { type: Number, default: 1 },
    question: { type: String, default: "" }, // HTML from the rich-text editor
    choices: [{ _id: String, text: String, correct: Boolean }],
    correctBoolean: { type: Boolean, default: true },
    answers: [String],
  },
  { _id: false },
);

// Dates are ISO strings (UTC) so the server and every browser agree on
// "available", "closed", and "due" regardless of time zone.
const quizSchema = new mongoose.Schema(
  {
    _id: String,
    course: { type: String, required: true },
    title: { type: String, default: "Unnamed Quiz" },
    description: { type: String, default: "" },
    quizType: {
      type: String,
      enum: [
        "GRADED_QUIZ",
        "PRACTICE_QUIZ",
        "GRADED_SURVEY",
        "UNGRADED_SURVEY",
      ],
      default: "GRADED_QUIZ",
    },
    points: { type: Number, default: 0 }, // always the sum of question points
    assignmentGroup: {
      type: String,
      enum: ["QUIZZES", "EXAMS", "ASSIGNMENTS", "PROJECT"],
      default: "QUIZZES",
    },
    shuffleAnswers: { type: Boolean, default: true },
    hasTimeLimit: { type: Boolean, default: true },
    timeLimit: { type: Number, default: 20 }, // minutes
    multipleAttempts: { type: Boolean, default: false },
    howManyAttempts: { type: Number, default: 1 },
    showCorrectAnswers: {
      type: String,
      enum: ["IMMEDIATELY", "AFTER_DUE_DATE", "NEVER"],
      default: "IMMEDIATELY",
    },
    accessCode: { type: String, default: "" },
    oneQuestionAtATime: { type: Boolean, default: true },
    webcamRequired: { type: Boolean, default: false },
    lockQuestionsAfterAnswering: { type: Boolean, default: false },
    dueDate: { type: String, default: "" },
    availableDate: { type: String, default: "" },
    untilDate: { type: String, default: "" },
    published: { type: Boolean, default: false },
    questions: [questionSchema],
  },
  { collection: "quizzes" },
);
export default quizSchema;
