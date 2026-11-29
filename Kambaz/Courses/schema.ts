import mongoose from "mongoose";

// Book fields (name, number, credits, description) plus the ones the
// Dashboard card and editor already use, so updates do not strip them.
const courseSchema = new mongoose.Schema(
  {
    _id: String,
    name: String,
    number: String,
    credits: Number,
    description: String,
    startDate: String,
    endDate: String,
    department: String,
    image: String,
  },
  { collection: "courses" },
);
export default courseSchema;
