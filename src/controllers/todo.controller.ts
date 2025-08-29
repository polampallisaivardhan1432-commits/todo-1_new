// Handlers for CRUD
import type { Response } from "express";
import { TodoModel } from "../models/todo.model.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";

// Create
export async function createTodo(req: AuthRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: "unauthorized" });
    const { title, completed } = req.body;
    if (!title || typeof title !== "string") {
      return res.status(400).json({ error: "title must be a non-empty string" });
    }
    const todo = await TodoModel.create({ title, completed, user: req.user.id });
    return res.status(201).json(todo);
  } catch (err) {
    return res.status(500).json({ error: "server error", detail: String(err) });
  }
}

// Read all
export async function getTodos(req: AuthRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: "unauthorized" });
    const todos = await TodoModel.find({ user: req.user.id }).sort({ createdAt: -1 });
    return res.json(todos);
  } catch (err) {
    return res.status(500).json({ error: "server error", detail: String(err) });
  }
}

// Read one
export async function getTodoById(req: AuthRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: "unauthorized" });
    const todo = await TodoModel.findOne({ _id: req.params.id, user: req.user.id });
    if (!todo) return res.status(404).json({ error: "todo not found" });
    return res.json(todo);
  } catch {
    return res.status(400).json({ error: "invalid id" });
  }
}

// Update by id
export async function updateTodo(req: AuthRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: "unauthorized" });
    const { title, completed } = req.body;
    const update: Record<string, unknown> = {};
    if (title !== undefined) update.title = title;
    if (completed !== undefined) update.completed = completed;
    const todo = await TodoModel.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: update },
      { new: true, runValidators: true }
    );
    if (!todo) return res.status(404).json({ error: "todo not found" });
    return res.json(todo);
  } catch {
    return res.status(400).json({ error: "invalid data or id" });
  }
}

// Delete by id
export async function deleteTodo(req: AuthRequest, res: Response) {
  try {
    if (!req.user) return res.status(401).json({ error: "unauthorized" });
    const todo = await TodoModel.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!todo) return res.status(404).json({ error: "todo not found" });
    return res.json({ message: "deleted", id: todo._id });
  } catch {
    return res.status(400).json({ error: "invalid id" });
  }
}
