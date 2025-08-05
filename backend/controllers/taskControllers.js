import Task from '../models/Task.js';
import { createError } from '../utils/error.js';

export const createTask = async (req, res, next) => {
  if (!req.body.title || req.body.title.trim().length === 0) {
    return next(createError({ status: 400, message: 'Title is required' }));
  }
  const newTask = new Task({
    title: req.body.title.trim(),
    user: req.user.id,
    completed: req.body.completed ?? false,
  });
  try {
    const savedTask = await newTask.save();
    res.status(201).json(savedTask);
  } catch (err) {
    next(err);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return next(createError({ status: 404, message: 'Task not found' }));
    if (task.user.toString() !== req.user.id) return next(createError({ status: 401, message: "It's not your todo." }));

    task.title = req.body.title ?? task.title;
    task.completed = req.body.completed ?? task.completed;
    const updatedTask = await task.save();
    return res.status(200).json(updatedTask);
  } catch (err) {
    return next(err);
  }
};

export const getAllTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({});
    res.status(200).json(tasks);
  } catch (err) {
    next(err);
  }
};

export const getCurrentUserTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user.id });
    res.status(200).json(tasks);
  } catch (err) {
    next(err);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return next(createError({ status: 404, message: 'Task not found' }));
    if (task.user.toString() !== req.user.id) {
      return next(createError({ status: 401, message: "It's not your todo." }));
    }
    await Task.findByIdAndDelete(req.params.taskId);
    return res.status(200).json({ message: 'Task Deleted Successfully' });
  } catch (err) {
    return next(err);
  }
};

export const deleteAllTasks = async (req, res, next) => {
  try {
    await Task.deleteMany({ user: req.user.id });
    res.status(200).json({ message: 'All Todos Deleted Successfully' });
  } catch (err) {
    next(err);
  }
};