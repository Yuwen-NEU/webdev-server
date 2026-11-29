import AssignmentsDao from "./dao";
import { requireEditor } from "../auth";

export default function AssignmentRoutes(app) {
  const dao = AssignmentsDao();
  const findAssignmentsForCourse = async (req, res) => {
    const assignments = await dao.findAssignmentsForCourse(req.params.courseId);
    res.json(assignments);
  };
  const createAssignmentForCourse = async (req, res) => {
    const created = await dao.createAssignment({
      ...req.body,
      course: req.params.courseId,
    });
    res.json(created);
  };
  const updateAssignment = async (req, res) => {
    const { assignmentId } = req.params;
    await dao.updateAssignment(assignmentId, req.body);
    // Return the saved assignment so the editor's store gets real data.
    const assignment = await dao.findAssignmentById(assignmentId);
    res.json(assignment);
  };
  const deleteAssignment = async (req, res) => {
    const status = await dao.deleteAssignment(req.params.assignmentId);
    res.send(status);
  };
  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.post(
    "/api/courses/:courseId/assignments",
    requireEditor,
    createAssignmentForCourse,
  );
  app.put("/api/assignments/:assignmentId", requireEditor, updateAssignment);
  app.delete("/api/assignments/:assignmentId", requireEditor, deleteAssignment);
}
