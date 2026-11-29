import mongoose from "mongoose";

// Modules keep their own collection with a course foreign key (§6.4.2).
// Lessons stay inline, as in the book's lessons variant.
const schema = new mongoose.Schema(
  {
    _id: String,
    name: String,
    description: String,
    course: String,
    lessons: [
      { _id: String, name: String, description: String, module: String },
    ],
  },
  { collection: "modules" },
);
export default schema;
