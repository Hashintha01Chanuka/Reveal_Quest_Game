# 🎮 Reveal Quest

A full-stack word guessing game built for **CIS046-3 Software for Enterprise** (University of Bedfordshire).

Guess the hidden word using clues and letter reveals. If you get stuck, solve a **Banana API** math puzzle to reveal a random letter.

---

## 📖 How to Play

- Log in with an email and password, with Google, or click **"Play as Guest"**.
- Select a category to start a 5-round quest.
- In each round, guess the hidden word. You start with 1–3 free letters and a clue.
- You have **45 seconds per round** and **5 lives**. Wrong guesses or wrong math answers cost a life.
- If you can't guess the word, click **"Solve Puzzle"** to fetch a dynamic math puzzle from the Banana API. A correct math answer reveals a random letter.
- Guessing the word correctly triggers the **Free Dictionary API** to show the definition and awards points.
- **Authorization:** Guests can play the game, but their scores are not saved to the database and premium categories are locked. Registered players have full access, and their scores are saved to the Leaderboard.

---

## ✨ Features

- 5 rounds of increasing difficulty with dynamic words fetched from MySQL.
- Login with email/password, Google OAuth 2.0, or Guest mode (Role-Based Access Control).
- Forgot Password with a secure, time-limited UUID reset link sent by email via Nodemailer.
- Dynamic Leaderboard using SQL `MAX()` aggregation to show personal best scores.
- Custom React Modals for all game events (Win, Loss, Wrong Guess).
- Event-driven audio using Howler.js (click, correct, wrong, win, game over).
- Profile page with dynamic stats (total words solved, accuracy, fastest win time).

---

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React (Vite), Tailwind CSS, React Router, Howler.js (Audio), jwt-decode |
| **Backend** | Node.js, Express |
| **Database** | MySQL |
| **External services** | Banana API (Math Puzzles), Free Dictionary API (Definitions), Google OAuth 2.0 (Identity), Gmail SMTP (Password Reset emails) |

---

## 📁 Project Structure

```text
Reveal_Quest/
├── backend/     # Express API (MVC pattern: config/, controllers/, middlewares/, routes/)
├── frontend/    # React app (pages in src/pages, services in src/services)
└── README.md
```

---

## 🚀 How to Run It

**Prerequisites:** Node.js 18 or newer and MySQL.

### 1. Get the code

```bash
git clone https://github.com/Hashintha01Chanuka/Reveal_Quest_Game.git
cd Reveal_Quest_Game
```

### 2. Create the database

Open MySQL Workbench and run the SQL commands in the [Database Setup](#-database-setup-mysql) section below.

### 3. Start the backend

```bash
cd backend
npm install
npm run dev
```

Create a `.env` file in `backend/` (see [Settings](#-settings-env-file)) and fill in the values.

### 4. Start the frontend (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

### 5. Open the app

Go to **http://localhost:5173**

---

## 🗄️ Database Setup (MySQL)

```sql
CREATE DATABASE reveal_quest;
USE reveal_quest;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  reset_token VARCHAR(255) DEFAULT NULL,
  reset_token_expiry DATETIME DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE words (
  id INT AUTO_INCREMENT PRIMARY KEY,
  word VARCHAR(50) NOT NULL,
  category VARCHAR(50) NOT NULL,
  clue TEXT NOT NULL,
  difficulty INT NOT NULL
);

CREATE TABLE scores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  score INT NOT NULL,
  words_solved INT DEFAULT 0,
  is_win BOOLEAN DEFAULT FALSE,
  time_taken INT DEFAULT 0,
  played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- (Seed the words table with your data here)
```

---

## ⚙️ Settings (`.env` file)

Create a `.env` file inside `backend/`. **Never push it to GitHub.**

| Name | Needed for |
|------|-----------|
| `PORT` | The server port (e.g., `5000`) |
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | The MySQL connection |
| `JWT_SECRET` | Signing the login token (any long random text) |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail address and Google App Password for password resets |

Example:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=reveal_quest
JWT_SECRET=replace_with_a_long_random_string
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_google_app_password
```

---

## 🧩 The Four Themes in My Code

| Theme | Where to find it |
|-------|------------------|
| **Version control** | Git and GitHub: `main`, `develop` and feature branches merged by pull requests, with semantic tags `v1.0-frontend`, `v2.0-auth`, `v2.1-leaderboard`, `v2.2-apis-and-authorization`, `v3.0-final-submission`. |
| **Event-driven programming** | `frontend/src/pages/Game.jsx` (timer `useEffect`, `handleGuessWord`, custom React Modals), `frontend/src/services/audio.js` (Howler.js event sounds). |
| **Interoperability** | `frontend/src/services/bananaApi.js` (REST + Vite Proxy for CORS), `frontend/src/services/dictionaryApi.js` (REST), `frontend/src/pages/Login.jsx` (Google OAuth). |
| **Virtual identity** | `backend/controllers/authController.js` (bcrypt, JWT generation), `backend/middlewares/authMiddleware.js` (`verifyToken`), `frontend/src/components/ProtectedRoute.jsx` (RBAC for Guests). |

---

## 🔌 Server API

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/register`, `/api/login`, `/api/google-login` | POST | Account creation and authentication |
| `/api/forgot-password`, `/api/reset-password` | POST | Password reset via email |
| `/api/user/profile` | GET | Get logged-in user stats (protected by JWT) |
| `/api/score` | POST | Save game score (protected by JWT) |
| `/api/leaderboard` | GET | Top 10 personal best scores |
| `/api/categories`, `/api/words/:category` | GET | Dynamic word fetching for gameplay |

---

## 🧪 Testing

| # | What I tested | Expected result | Result |
|---|---------------|-----------------|--------|
| 1 | Register with a new email | Account created, redirected to login | ✅ Pass |
| 2 | Login with a wrong password | "Invalid password" error shown | ✅ Pass |
| 3 | Continue with Google | Logged in, account created in MySQL | ✅ Pass |
| 4 | Play as Guest (click Start Play) | Plays game, but score is not saved to DB | ✅ Pass |
| 5 | Guest opens premium category | "Login Required" modal pops up, game blocked | ✅ Pass |
| 6 | Solve Banana Puzzle correctly | +10 points, letter revealed, success sound plays | ✅ Pass |
| 7 | Guess the whole word correctly | Dictionary modal pops up with API definition | ✅ Pass |
| 8 | Timer reaches 0 | Game Over modal triggered, sound plays | ✅ Pass |
| 9 | Check Leaderboard | Shows personal best scores, ordered highest first | ✅ Pass |
| 10 | Forgot password flow | Real email sent via Gmail, link resets password | ✅ Pass |

---

## 🙏 External Services, Credits and References

- **Banana API** by Marc Conrad, University of Bedfordshire: <https://marcconrad.com/uob/banana/doc.php>
- **Free Dictionary API:** <https://dictionaryapi.dev/>
- **Google Identity Services** (OAuth 2.0 sign-in)
- **Sound effects:** Mixkit — <https://mixkit.co/>
- **Libraries:** React, Vite, Tailwind CSS, React Router, Howler.js, `@react-oauth/google`, Express, bcryptjs, jsonwebtoken, mysql2, nodemailer.

---

## 🤖 Use of AI

Parts of this code were written with the help of AI assistants (Deepseek and Claude). The initial UI boilerplate, structural refactoring (MVC pattern), and database queries were generated with AI assistance. All code was reviewed, tested, and adapted by me, and I can explain every file and architectural decision in the project.

---

## ⚠️ Known Limitations

- The frontend sends the final score, so a malicious user could modify the POST request. The server checks that the score is numerically sensible, but does not validate the gameplay in real time.
- No rate limiting on login attempts or password reset requests.
- JWT tokens expire after 1 hour, requiring the user to log in again.
