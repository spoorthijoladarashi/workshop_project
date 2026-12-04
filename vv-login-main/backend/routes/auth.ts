// ------------------------------------------------------------
// routes/auth.ts
// Contains the account API routes:
//   POST /api/signup  -> create a new user
//   POST /api/login   -> check name, email, and password
//   POST /api/update-profile -> update profile details
//   POST /api/delete-account -> delete a user account
// ------------------------------------------------------------

import mongoose from "mongoose";
import { Router, type Request, type Response } from "express";
import User from "../models/User";
import { departments, semesters } from "../../shared/departments";
import type {
  ApiResponse,
  DeleteAccountBody,
  LoginBody,
  SignupBody,
  UpdateProfileBody,
} from "../../shared/types";

const router = Router();
const departmentIds = new Set<string>(departments.map(({ id }) => id));
const semesterIds = new Set<string>(semesters);

// Request<{}, ApiResponse, SignupBody> means:
//   {}          -> no URL params
//   ApiResponse -> the type of data we send back
//   SignupBody  -> the type of data in req.body
// Now TypeScript knows req.body.name exists, and checks what we send in res.json()

// ===================== SIGNUP =====================
router.post(
  "/signup",
  async (req: Request<{}, ApiResponse, Partial<SignupBody>>, res: Response<ApiResponse>) => {
    try {
      // Partial<> = fields might be missing, because the browser could send anything
      const { name, email, dept, semester, password } = req.body;

      // 1. Check that all fields are filled
      if (!name?.trim() || !email?.trim() || !dept?.trim() || !semester?.trim() || !password) {
        res.status(400).json({ message: "Please fill in all fields." });
        return;
      }
      const normalizedDept = dept.trim().toUpperCase();
      const normalizedSemester = semester.trim();
      if (!departmentIds.has(normalizedDept)) {
        res.status(400).json({ message: "Please select a valid department." });
        return;
      }
      if (!semesterIds.has(normalizedSemester)) {
        res.status(400).json({ message: "Please select a valid semester." });
        return;
      }
      if (password.length < 6) {
        res.status(400).json({ message: "Password must be at least 6 characters." });
        return;
      }

      // 2. Check if the email is already registered
      const normalizedEmail = email.trim().toLowerCase();
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
        res.status(400).json({ message: "This email is already registered. Please login." });
        return;
      }

      // 3. Hash (scramble) the password before saving it
      //    Bun.password is built into Bun - it uses the strong "argon2" algorithm
      const hashedPassword = await Bun.password.hash(password);

      // 4. Save the new user in MongoDB
      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        dept: normalizedDept,
        semester: normalizedSemester,
        password: hashedPassword,
      });

      // 5. Send a success reply (never send the password back!)
      res.status(201).json({
        message: "Signup successful! You can now login.",
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          dept: user.dept,
          semester: user.semester,
        },
      });
    } catch (err) {
      console.error("Signup error:", err);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

// ===================== LOGIN =====================
router.post(
  "/login",
  async (req: Request<{}, ApiResponse, Partial<LoginBody>>, res: Response<ApiResponse>) => {
    try {
      const { name, email, password } = req.body;

      // 1. Check that all fields are filled
      if (!name?.trim() || !email?.trim() || !password) {
        res.status(400).json({ message: "Please enter your name, email and password." });
        return;
      }

      // 2. Find the user by email
      const user = await User.findOne({ email: email.trim().toLowerCase() });
      if (!user) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      // 3. Verify the submitted full name and password
      const normalizeName = (value: string): string =>
        value.trim().replace(/\s+/g, " ").toLowerCase();
      const nameMatches = normalizeName(name) === normalizeName(user.name);
      const passwordMatches = await Bun.password.verify(password, user.password);
      if (!nameMatches || !passwordMatches) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      // 4. Success!
      res.json({
        message: `Welcome back, ${user.name}!`,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          dept: user.dept,
          semester: user.semester,
        },
      });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

// ===================== UPDATE PROFILE =====================
router.post(
  "/update-profile",
  async (
    req: Request<{}, ApiResponse, Partial<UpdateProfileBody>>,
    res: Response<ApiResponse>
  ) => {
    try {
      const { userId, name, email, dept, currentPassword, newPassword } = req.body;

      if (
        !userId ||
        !name?.trim() ||
        !email?.trim() ||
        !dept?.trim() ||
        !currentPassword
      ) {
        res.status(400).json({ message: "Please fill in all required fields." });
        return;
      }
      if (!mongoose.isValidObjectId(userId)) {
        res.status(400).json({ message: "Invalid account." });
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        res.status(400).json({ message: "Please enter a valid email address." });
        return;
      }
      if (newPassword && newPassword.length < 6) {
        res.status(400).json({ message: "New password must be at least 6 characters." });
        return;
      }

      const user = await User.findById(userId);
      if (!user || !(await Bun.password.verify(currentPassword, user.password))) {
        res.status(401).json({ message: "Current password is incorrect." });
        return;
      }

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });
      if (existingUser) {
        res.status(409).json({ message: "That email is already registered." });
        return;
      }

      user.name = name.trim();
      user.email = normalizedEmail;
      user.dept = dept.trim();
      if (newPassword) {
        user.password = await Bun.password.hash(newPassword);
      }
      await user.save();

      res.json({
        message: "Profile updated successfully.",
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          dept: user.dept,
          semester: user.semester,
        },
      });
    } catch (err) {
      console.error("Update profile error:", err);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

// ===================== DELETE ACCOUNT =====================
router.post(
  "/delete-account",
  async (
    req: Request<{}, ApiResponse, Partial<DeleteAccountBody>>,
    res: Response<ApiResponse>
  ) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ message: "Please enter email and password." });
        return;
      }

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user || !(await Bun.password.verify(password, user.password))) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      const deletedUser = await User.findByIdAndDelete(user._id);
      if (!deletedUser) {
        res.status(409).json({ message: "Account was not found or was already deleted. Please refresh and try again." });
        return;
      }

      console.log(`✅ Deleted account from ${User.db.host}/${User.db.name}.${User.collection.name}`);
      res.json({ message: "Account deleted successfully." });
    } catch (err) {
      console.error("Delete account error:", err);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

export default router;
