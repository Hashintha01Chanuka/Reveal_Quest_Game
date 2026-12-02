const express = require("express")
const router = express.Router()
const gameController = require("../controllers/gameController")
const { verifyToken } = require("../middlewares/authMiddleware")

router.post("/score", verifyToken, gameController.saveScore)
router.get("/user/profile", verifyToken, gameController.getProfile)
router.get("/words/:category", gameController.getWords)
router.get("/categories", gameController.getCategories)
router.get("/leaderboard", gameController.getLeaderboard)

module.exports = router
