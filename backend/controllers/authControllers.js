import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { createError } from '../utils/error.js';

export const login = async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(
      createError({
        message: 'Email and password are required',
        statusCode: 400,
      }),
    );
  }

  try {
    const user = await User.findOne({ email }).select('name email password');
    if (!user) {
      return next(
        createError({ statusCode: 404, message: 'User not found with the email' }),
      );
    }
    const isPasswordCorrect = await bcryptjs.compare(password, user.password);
    if (!isPasswordCorrect) {
      return next(
        createError({ statusCode: 400, message: 'Password is incorrect' }),
      );
    }
    const payload = {
      id: user._id,
      name: user.name,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '1d',
    });
    return res
      .cookie('access_token', token, {
        httpOnly: true,
        sameSite: 'none',
        secure: process.env.NODE_ENV === 'production',
      })
      .status(200)
      .json({ name: user.name, email: user.email, message: 'Login successful' });
  } catch (err) {
    return next(err);
  }
};

export const register = async (req, res, next) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return next(
      createError({
        message: 'Name, email, and password are required',
        statusCode: 400,
      }),
    );
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(
        createError({ statusCode: 409, message: 'Email already in use' }),
      );
    }

    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(password, salt);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
    });

    await newUser.save();
    return res.status(201).json({ message: 'New user created' });
  } catch (err) {
    return next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    res.clearCookie('access_token', {
      httpOnly: true,
      sameSite: 'none',
      secure: process.env.NODE_ENV === 'production',
    });
    res.status(200).json({ message: 'Logout successful' });
  } catch (err) {
    return next(err);
  }
};

export const isLoggedIn = async (req, res, next) => {
  const token = req.cookies.access_token;
  if (!token) {
    return res.status(401).json({ loggedIn: false, message: 'No token provided' });
  }
  jwt.verify(token, process.env.JWT_SECRET, (err) => {
    if (err) {
      return res.status(401).json({ loggedIn: false, message: 'Invalid token' });
    }
    return res.status(200).json({ loggedIn: true });
  });
};