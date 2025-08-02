import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../db/config.js";

export const register = async (req, res) => {
  const { email, password, role, name, age, grade } = req.body;

  try {
    // 1. Create profile in students (can vary per role)
    const profile = await pool.query(
      `INSERT INTO students (name, age, grade) VALUES ($1, $2, $3) RETURNING id`,
      [name, age, grade]
    );

    const hashedPassword = await bcrypt.hash(password, 10);

    // 2. Find role_id
    const roleResult = await pool.query(
      `SELECT id FROM roles WHERE name = $1`,
      [role]
    );
    if (roleResult.rows.length === 0)
      return res.status(400).json({ message: "Invalid role" });

    // 3. Create user
    await pool.query(
      `INSERT INTO users (email, password, role_id, profile_id, profile_type)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        email,
        hashedPassword,
        roleResult.rows[0].id,
        profile.rows[0].id,
        "student",
      ]
    );

    res.status(201).json({ message: "Registration successful" });
  } catch (error) {
    res.status(500).json({ message: "Registration failed", error });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const userRes = await pool.query(
      `SELECT u.*, r.name as role FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE email = $1`,
      [email]
    );

    if (userRes.rows.length === 0)
      return res.status(401).json({ message: "Invalid email" });

    const user = userRes.rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Invalid password" });

    const token = jwt.sign(
      { id: user.id, role: user.role, profileType: user.profile_type },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ token, role: user.role });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error });
  }
};
