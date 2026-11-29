import EnrollmentsDao from "./dao";

// Enroll / unenroll and course rosters live in Courses/routes.ts (book §6.4.3).
export default function EnrollmentRoutes(app) {
  const dao = EnrollmentsDao();
  const findEnrollmentsForUser = async (req, res) => {
    let { userId } = req.params;
    if (userId === "current") {
      const currentUser = req.session["currentUser"];
      if (!currentUser) {
        res.sendStatus(401);
        return;
      }
      userId = currentUser._id;
    }
    const enrollments = await dao.findEnrollmentsForUser(userId);
    res.json(enrollments);
  };
  app.get("/api/users/:userId/enrollments", findEnrollmentsForUser);
}
