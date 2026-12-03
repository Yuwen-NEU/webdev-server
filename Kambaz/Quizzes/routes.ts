import QuizzesDao from "./dao";
import AttemptsDao from "../Attempts/dao";
import CoursesDao from "../Courses/dao";
import {
  currentUserOf,
  isEditor,
  requireEditor,
  requireSignedIn,
} from "../auth";
import {
  attemptsAllowed,
  availability,
  canSeeCorrectAnswers,
  forStudent,
  gradeQuiz,
} from "./grading";

export default function QuizRoutes(app) {
  const dao = QuizzesDao();
  const attemptsDao = AttemptsDao();
  const coursesDao = CoursesDao();

  // Faculty get every quiz with answers; students get published quizzes,
  // without answers, plus their own attempt count and last score.
  const findQuizzesForCourse = async (req, res) => {
    const { cid } = req.params;
    const me = currentUserOf(req);
    if (isEditor(me)) {
      res.json(await dao.findQuizzesForCourse(cid));
      return;
    }
    const quizzes = await dao.findPublishedQuizzesForCourse(cid);
    const attempts = await attemptsDao.findAttemptsForUserInCourse(cid, me._id);
    res.json(
      quizzes.map((quiz) => {
        const mine = attempts
          .filter((a) => a.quiz === quiz._id)
          .sort((a, b) => b.attemptNumber - a.attemptNumber);
        return {
          ...forStudent(quiz),
          attemptCount: mine.length,
          lastScore: mine[0]?.score,
        };
      }),
    );
  };

  const createQuizForCourse = async (req, res) => {
    const quiz = await dao.createQuiz({ ...req.body, course: req.params.cid });
    res.json(quiz);
  };

  // Loads a quiz the current user may see, or sends 404 and returns null.
  const loadQuiz = async (req, res) => {
    const quiz = await dao.findQuizById(req.params.qid);
    if (!quiz || (!quiz.published && !isEditor(currentUserOf(req)))) {
      res.sendStatus(404);
      return null;
    }
    return quiz;
  };

  const findQuizById = async (req, res) => {
    const quiz = await loadQuiz(req, res);
    if (!quiz) return;
    const me = currentUserOf(req);
    if (isEditor(me)) {
      res.json(quiz);
      return;
    }
    res.json({
      ...forStudent(quiz),
      attemptCount: await attemptsDao.countAttempts(quiz._id, me._id),
      attemptsAllowed: attemptsAllowed(quiz),
      availability: availability(quiz),
      lastScore: (await attemptsDao.findLatestAttempt(quiz._id, me._id))?.score,
    });
  };

  const updateQuiz = async (req, res) => {
    await dao.updateQuiz(req.params.qid, req.body);
    res.json(await dao.findQuizById(req.params.qid));
  };

  const deleteQuiz = async (req, res) => {
    await attemptsDao.deleteAttemptsForQuiz(req.params.qid);
    res.json(await dao.deleteQuiz(req.params.qid));
  };

  // Why a student may not take the quiz right now, or null when they may.
  const blockedReason = async (quiz, me, accessCode) => {
    const state = availability(quiz);
    if (state === "NOT_YET") return "This quiz is not available yet.";
    if (state === "CLOSED") return "This quiz is closed.";
    const used = await attemptsDao.countAttempts(quiz._id, me._id);
    if (used >= attemptsAllowed(quiz)) return "You have no attempts left.";
    if (quiz.accessCode && accessCode !== quiz.accessCode) {
      return "Incorrect access code.";
    }
    return null;
  };

  // Students call this before the first question appears (access code etc.).
  const startQuiz = async (req, res) => {
    const quiz = await loadQuiz(req, res);
    if (!quiz) return;
    const me = currentUserOf(req);
    if (isEditor(me)) {
      res.json(quiz); // preview: faculty see everything
      return;
    }
    const reason = await blockedReason(quiz, me, req.body?.accessCode);
    if (reason) {
      res.status(403).json({ message: reason });
      return;
    }
    res.json(forStudent(quiz));
  };

  // Grades answers. Faculty previews are graded but never stored.
  const submitAttempt = async (req, res) => {
    const quiz = await loadQuiz(req, res);
    if (!quiz) return;
    const me = currentUserOf(req);
    const { answers = {}, accessCode } = req.body ?? {};
    const result = gradeQuiz(quiz, answers);
    if (isEditor(me)) {
      res.json({ ...result, preview: true, quiz });
      return;
    }
    const reason = await blockedReason(quiz, me, accessCode);
    if (reason) {
      res.status(403).json({ message: reason });
      return;
    }
    const attemptNumber =
      (await attemptsDao.countAttempts(quiz._id, me._id)) + 1;
    const attempt = await attemptsDao.createAttempt({
      ...result,
      quiz: quiz._id,
      course: quiz.course,
      user: me._id,
      attemptNumber,
    });
    res.json(attempt);
  };

  // The current student's last attempt, with correct answers only when the
  // quiz's "Show Correct Answers" setting allows it.
  const findLatestAttempt = async (req, res) => {
    const quiz = await loadQuiz(req, res);
    if (!quiz) return;
    const me = currentUserOf(req);
    const attempt = await attemptsDao.findLatestAttempt(quiz._id, me._id);
    const showAnswers = canSeeCorrectAnswers(quiz);
    res.json({
      attempt,
      attemptCount: await attemptsDao.countAttempts(quiz._id, me._id),
      attemptsAllowed: attemptsAllowed(quiz),
      availability: availability(quiz),
      showCorrectAnswers: showAnswers,
      quiz: forStudent(quiz, { keepAnswers: showAnswers }),
    });
  };

  // Copies a quiz (settings + questions, no attempts) into another course,
  // unpublished. Copying into the same course appends " (Copy)" to the title.
  const copyQuiz = async (req, res) => {
    const quiz = await dao.findQuizById(req.params.qid);
    if (!quiz) {
      res.sendStatus(404);
      return;
    }
    const courseId = req.body?.courseId;
    if (!courseId || !(await coursesDao.findCourseById(courseId))) {
      res.status(400).json({ message: "Choose a course to copy the quiz to." });
      return;
    }
    const { _id, __v, ...rest } = quiz;
    const copy = await dao.createQuiz({
      ...rest,
      course: courseId,
      title: courseId === quiz.course ? `${quiz.title} (Copy)` : quiz.title,
      published: false,
    });
    res.json(copy);
  };

  app.get("/api/courses/:cid/quizzes", requireSignedIn, findQuizzesForCourse);
  app.post("/api/quizzes/:qid/copy", requireEditor, copyQuiz);
  app.post("/api/courses/:cid/quizzes", requireEditor, createQuizForCourse);
  app.get("/api/quizzes/:qid", requireSignedIn, findQuizById);
  app.put("/api/quizzes/:qid", requireEditor, updateQuiz);
  app.delete("/api/quizzes/:qid", requireEditor, deleteQuiz);
  app.post("/api/quizzes/:qid/start", requireSignedIn, startQuiz);
  app.post("/api/quizzes/:qid/attempts", requireSignedIn, submitAttempt);
  app.get(
    "/api/quizzes/:qid/attempts/latest",
    requireSignedIn,
    findLatestAttempt,
  );
}
