/**
 * The initial boilerplate in this file were generated
 * with the assistance of Large Language Models (Deepseek and Claude).
 * See the README.md for full references.
 */
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const db = require("../config/db")
const nodemailer = require("nodemailer")
const { v4: uuidv4 } = require("uuid")

exports.register = async (req, res) => {
  const { username, email, password } = req.body
  try {
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)
    const query =
      "INSERT INTO users (username, email, password) VALUES (?, ?, ?)"
    db.query(query, [username, email, hashedPassword], (err, result) => {
      if (err)
        return res
          .status(500)
          .json({ error: "Email or username already exists" })
      res.status(201).json({ message: "User registered successfully" })
    })
  } catch (err) {
    res.status(500).json({ error: "Server error" })
  }
}

exports.login = (req, res) => {
  const { email, password } = req.body
  const query = "SELECT * FROM users WHERE email = ?"
  db.query(query, [email], async (err, results) => {
    if (err) return res.status(500).json({ error: "Server error" })
    if (results.length === 0)
      return res.status(404).json({ error: "User not found" })

    const user = results[0]
    const validPassword = await bcrypt.compare(password, user.password)
    if (!validPassword)
      return res.status(401).json({ error: "Invalid password" })

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    )
    res
      .status(200)
      .json({ token, user: { id: user.id, username: user.username } })
  })
}

exports.googleLogin = (req, res) => {
  const { email, username } = req.body
  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) return res.status(500).json({ error: "Server error" })

      let user
      if (results.length === 0) {
        const randomPassword = Math.random().toString(36).slice(-10)
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(randomPassword, salt)

        db.query(
          "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
          [username, email, hashedPassword],
          (err, result) => {
            if (err)
              return res.status(500).json({ error: "Failed to create user" })
            user = { id: result.insertId, username, email }
            const token = jwt.sign(
              { id: user.id, username: user.username },
              process.env.JWT_SECRET,
              { expiresIn: "1h" },
            )
            return res.status(200).json({ token, user })
          },
        )
      } else {
        user = results[0]
        const token = jwt.sign(
          { id: user.id, username: user.username },
          process.env.JWT_SECRET,
          { expiresIn: "1h" },
        )
        res
          .status(200)
          .json({ token, user: { id: user.id, username: user.username } })
      }
    },
  )
}

exports.forgotPassword = (req, res) => {
  const { email } = req.body
  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, results) => {
      if (err) return res.status(500).json({ error: "Server error" })
      if (results.length === 0)
        return res.status(404).json({ error: "Email not found" })

      const user = results[0]
      const resetToken = uuidv4()
      const expiry = new Date(Date.now() + 3600000) // 1 hour

      db.query(
        "UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?",
        [resetToken, expiry, user.id],
        async (err) => {
          if (err)
            return res.status(500).json({ error: "Failed to generate token" })
          try {
            let transporter = nodemailer.createTransport({
              service: "gmail",
              auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
              },
            })
            const resetLink = `http://localhost:5173/reset-password?token=${resetToken}`
            await transporter.sendMail({
              from: `"Reveal Quest" <${process.env.EMAIL_USER}>`,
              to: user.email,
              subject: "Password Reset Request - Reveal Quest",
              html: `<p>Click <a href="${resetLink}">here</a> to reset your password. Link expires in 1 hour.</p>`,
            })
            res.status(200).json({ message: "Reset link sent to email" })
          } catch (error) {
            res.status(500).json({ error: "Failed to send email." })
          }
        },
      )
    },
  )
}

exports.resetPassword = (req, res) => {
  const { token, newPassword } = req.body
  const query =
    "SELECT * FROM users WHERE reset_token = ? AND reset_token_expiry > NOW()"
  db.query(query, [token], async (err, results) => {
    if (err) return res.status(500).json({ error: "Server error" })
    if (results.length === 0)
      return res.status(400).json({ error: "Invalid or expired token" })

    const user = results[0]
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(newPassword, salt)

    db.query(
      "UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?",
      [hashedPassword, user.id],
      (err) => {
        if (err)
          return res.status(500).json({ error: "Failed to update password" })
        res.status(200).json({ message: "Password successfully reset" })
      },
    )
  })
}
