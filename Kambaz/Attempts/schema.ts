import mongoose from "mongoose";

// One document per submitted student attempt. Each answer keeps whether it
// was correct at grading time, so later quiz edits don't rewrite history.
const attemptSchema = new mongoose.Schema(
  {
    _id: String,
    quiz: { type: String, ref: "QuizModel", required: true },
    course: String,
    user: { type: String, ref: "UserModel", required: true },
    attemptNumber: Number,
    answers: [
      {
        _id: false,
        question: String,
        answer: String, // choice id, "true"/"false", or the typed text
        correct: Boolean,
        points: Number, // points earned on this question
      },
    ],
    score: Number,
    totalPoints: Number,
    submittedAt: { type: Date, default: Date.now },
  },
  { collection: "attempts" },
);
export default attemptSchema;
