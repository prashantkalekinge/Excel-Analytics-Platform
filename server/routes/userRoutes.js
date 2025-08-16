const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { getProfile, updateProfile, uploadAvatar } = require("../controllers/userController");
const { upload } = require("../middleware/upload");

router.get("/profile", auth, getProfile);
router.put("/profile", auth, updateProfile);
router.post("/avatar", auth, upload.single("avatar"), uploadAvatar);

module.exports = router;