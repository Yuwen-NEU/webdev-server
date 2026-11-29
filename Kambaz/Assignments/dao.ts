import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function AssignmentsDao() {
  function findAssignmentsForCourse(courseId) {
    return model.find({ course: courseId });
  }
  function findAssignmentById(assignmentId) {
    return model.findById(assignmentId);
  }
  function createAssignment(assignment) {
    // The editor's draft carries _id "new"; the server assigns the real one.
    const { _id, ...rest } = assignment;
    const newAssignment = { ...rest, _id: uuidv4() };
    return model.create(newAssignment);
  }
  function updateAssignment(assignmentId, assignmentUpdates) {
    const { _id, __v, ...updates } = assignmentUpdates;
    return model.updateOne({ _id: assignmentId }, { $set: updates });
  }
  function deleteAssignment(assignmentId) {
    return model.deleteOne({ _id: assignmentId });
  }
  return {
    findAssignmentsForCourse,
    findAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  };
}
