import express from "express";
import { isLoggedIn, login, logout, register } from "../controllers/authControllers.js";

const router = express.Router();

router.post("/login", login);

router.post("/register", register);

router.post("/logout", logout);

router.get("/is-logged-in", isLoggedIn);

export default router;