import CoursesDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";
import QuizzesDao from "../Quizzes/dao";
import AttemptsDao from "../Attempts/dao";
import {
  currentUserOf,
  isEditor,
  requireEditor,
  requireSignedIn,
} from "../auth";

export default function CourseRoutes(app) {
  const dao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();
  const quizzesDao = QuizzesDao();
  const attemptsDao = AttemptsDao();
  const findAllCourses = async (req, res) => {
    const courses = await dao.findAllCourses();
    res.send(courses);
  };
  const findCourseById = async (req, res) => {
    const course = await dao.findCourseById(req.params.courseId);
    res.json(course);
  };
  const findCoursesForEnrolledUser = async (req, res) => {
    let { userId } = req.params;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }
    const courses = await enrollmentsDao.findCoursesForUser(userId);
    res.json(courses);
  };
  const createCourse = async (req, res) => {
    const newCourse = await dao.createCourse(req.body);
    // Enroll the author so the course shows on their Dashboard.
    await enrollmentsDao.enrollUserInCourse(
      currentUserOf(req)._id,
      newCourse._id,
    );
    res.json(newCourse);
  };
  const deleteCourse = async (req, res) => {
    const { courseId } = req.params;
    await enrollmentsDao.unenrollAllUsersFromCourse(courseId);
    await attemptsDao.deleteAttemptsForCourse(courseId);
    await quizzesDao.deleteQuizzesForCourse(courseId);
    const status = await dao.deleteCourse(courseId);
    res.send(status);
  };
  const updateCourse = async (req, res) => {
    const { courseId } = req.params;
    const courseUpdates = req.body;
    await dao.updateCourse(courseId, courseUpdates);
    // Return the saved course so the Dashboard's Zustand cache gets real data.
    const course = await dao.findCourseById(courseId);
    res.json(course);
  };
  const enrollUserInCourse = async (req, res) => {
    let { uid, cid } = req.params;
    if (uid === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      uid = currentUser._id;
    }
    const status = await enrollmentsDao.enrollUserInCourse(uid, cid);
    res.send(status);
  };
  const unenrollUserFromCourse = async (req, res) => {
    let { uid, cid } = req.params;
    if (uid === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      uid = currentUser._id;
    }
    const status = await enrollmentsDao.unenrollUserFromCourse(uid, cid);
    res.send(status);
  };
  // Students may enroll / unenroll only themselves; faculty manage anyone.
  const onlySelfUnlessEditor = (req, res, next) => {
    const me = currentUserOf(req);
    const { uid } = req.params;
    if (!isEditor(me) && uid !== "current" && uid !== me._id) {
      res.sendStatus(403);
      return;
    }
    next();
  };
  const findUsersForCourse = async (req, res) => {
    const { cid } = req.params;
    const users = await enrollmentsDao.findUsersForCourse(cid);
    res.json(users);
  };
  app.get("/api/courses", findAllCourses);
  app.post("/api/courses", requireEditor, createCourse);
  app.get("/api/courses/:courseId", findCourseById);
  app.put("/api/courses/:courseId", requireEditor, updateCourse);
  app.delete("/api/courses/:courseId", requireEditor, deleteCourse);
  app.get("/api/users/:userId/courses", findCoursesForEnrolledUser);
  app.post(
    "/api/users/:uid/courses/:cid",
    requireSignedIn,
    onlySelfUnlessEditor,
    enrollUserInCourse,
  );
  app.delete(
    "/api/users/:uid/courses/:cid",
    requireSignedIn,
    onlySelfUnlessEditor,
    unenrollUserFromCourse,
  );
  app.get("/api/courses/:cid/users", findUsersForCourse);
}
