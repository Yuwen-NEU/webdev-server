import mongoose from "mongoose";
import TodosDao from "./dao";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];

export default function Lab6(app) {
  const dao = TodosDao();
  // §6.2.2 ConnectionStatus demo: is Express talking to MongoDB?
  app.get("/lab6/status", (req, res) => {
    const { readyState, name } = mongoose.connection;
    res.json({
      connected: readyState === 1,
      readyState,
      state: STATES[readyState] ?? "unknown",
      database: name,
    });
  });
  app.get("/lab6/todos", async (req, res) => {
    const { completed } = req.query;
    const todos =
      completed === undefined
        ? await dao.findAllTodos()
        : await dao.findTodosByCompleted(completed === "true");
    res.json(todos);
  });
  app.get("/lab6/todos/:todoId", async (req, res) => {
    const todo = await dao.findTodoById(req.params.todoId);
    res.json(todo);
  });
  app.post("/lab6/todos", async (req, res) => {
    const todo = await dao.createTodo(req.body);
    res.json(todo);
  });
  app.put("/lab6/todos/:todoId", async (req, res) => {
    const status = await dao.updateTodo(req.params.todoId, req.body);
    res.json(status);
  });
  app.delete("/lab6/todos/:todoId", async (req, res) => {
    const status = await dao.deleteTodo(req.params.todoId);
    res.json(status);
  });
}
