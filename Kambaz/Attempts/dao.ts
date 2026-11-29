import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function AttemptsDao() {
  function countAttempts(quizId, userId) {
    return model.countDocuments({ quiz: quizId, user: userId });
  }
  function findLatestAttempt(quizId, userId) {
    return model
      .findOne({ quiz: quizId, user: userId })
      .sort({ attemptNumber: -1 })
      .lean();
  }
  function findAttemptsForUserInCourse(courseId, userId) {
    return model.find({ course: courseId, user: userId }).lean();
  }
  function createAttempt(attempt) {
    return model.create({ ...attempt, _id: uuidv4() });
  }
  function deleteAttemptsForQuiz(quizId) {
    return model.deleteMany({ quiz: quizId });
  }
  function deleteAttemptsForCourse(courseId) {
    return model.deleteMany({ course: courseId });
  }
  return {
    deleteAttemptsForCourse,
    countAttempts,
    findLatestAttempt,
    findAttemptsForUserInCourse,
    createAttempt,
    deleteAttemptsForQuiz,
  };
}
