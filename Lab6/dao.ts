import model from "./model";
import { v4 as uuidv4 } from "uuid";

// Lab 6 practice: every CRUD letter on a small todos collection (§6.2.5).
export default function TodosDao() {
  const findAllTodos = () => model.find();
  const findTodosByCompleted = (completed) => model.find({ completed });
  const findTodoById = (todoId) => model.findById(todoId);
  const createTodo = (todo) => {
    const { _id, ...rest } = todo;
    return model.create({ ...rest, _id: uuidv4() });
  };
  const updateTodo = (todoId, todo) => {
    const { _id, __v, ...updates } = todo;
    return model.updateOne({ _id: todoId }, { $set: updates });
  };
  const deleteTodo = (todoId) => model.deleteOne({ _id: todoId });
  return {
    findAllTodos,
    findTodosByCompleted,
    findTodoById,
    createTodo,
    updateTodo,
    deleteTodo,
  };
}
