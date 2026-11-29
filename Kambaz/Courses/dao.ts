import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function CoursesDao() {
  function findAllCourses() {
    return model.find();
  }
  function findCourseById(courseId) {
    return model.findById(courseId);
  }
  function createCourse(course) {
    const { _id, ...rest } = course;
    const newCourse = { ...rest, _id: uuidv4() };
    return model.create(newCourse);
  }
  // Enrollments live in their own collection; the route removes them first.
  function deleteCourse(courseId) {
    return model.deleteOne({ _id: courseId });
  }
  function updateCourse(courseId, courseUpdates) {
    const { _id, __v, ...updates } = courseUpdates;
    return model.updateOne({ _id: courseId }, { $set: updates });
  }
  return {
    findAllCourses,
    findCourseById,
    createCourse,
    deleteCourse,
    updateCourse,
  };
}
