import express from "express";
import { 
  createTask, 
  deleteAllTasks, 
  deleteTask, 
  getAllTasks, 
  getCurrentUserTasks, 
  updateTask 
} from "../controllers/taskControllers.js";

const router = express.Router();

router.get('/all', getAllTasks);

router.get('/my-tasks', getCurrentUserTasks);

router.post("/", createTask);

router.put("/:taskId", updateTask);

router.delete('/delete-all', deleteAllTasks);

router.delete('/:taskId', deleteTask);

export default router;