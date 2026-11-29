import mongoose from "mongoose";

// One-to-many with courses, like modules: own collection + course foreign key.
const assignmentSchema = new mongoose.Schema(
  {
    _id: String,
    title: String,
    course: String,
    description: String,
    points: Number,
    due: String,
    available: String,
    until: String,
  },
  { collection: "assignments" },
);
export default assignmentSchema;
