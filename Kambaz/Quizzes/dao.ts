import model from "./model";
import { v4 as uuidv4 } from "uuid";

const sumPoints = (questions = []) =>
  questions.reduce((total, q) => total + (Number(q.points) || 0), 0);

export default function QuizzesDao() {
  function findQuizzesForCourse(courseId) {
    return model.find({ course: courseId }).lean();
  }
  function findPublishedQuizzesForCourse(courseId) {
    return model.find({ course: courseId, published: true }).lean();
  }
  function findQuizById(quizId) {
    return model.findById(quizId).lean();
  }
  function createQuiz(quiz) {
    const { _id, ...rest } = quiz;
    const questions = rest.questions ?? [];
    return model.create({
      ...rest,
      questions,
      points: sumPoints(questions),
      _id: uuidv4(),
    });
  }
  function updateQuiz(quizId, quizUpdates) {
    const { _id, __v, course, ...updates } = quizUpdates;
    // Points are derived, never typed in: recompute whenever questions change.
    if (updates.questions) updates.points = sumPoints(updates.questions);
    else delete updates.points;
    return model.updateOne({ _id: quizId }, { $set: updates });
  }
  function deleteQuiz(quizId) {
    return model.deleteOne({ _id: quizId });
  }
  function deleteQuizzesForCourse(courseId) {
    return model.deleteMany({ course: courseId });
  }
  return {
    deleteQuizzesForCourse,
    findQuizzesForCourse,
    findPublishedQuizzesForCourse,
    findQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
  };
}
