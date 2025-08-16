const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { saveHistory, getHistory, deleteHistory } = require("../controllers/historyController");

router.post("/save", auth, saveHistory);
router.get("/get", auth, getHistory);
router.delete("/delete/:id", auth, deleteHistory);

module.exports = router;