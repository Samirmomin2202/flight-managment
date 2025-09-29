import express from "express";
import User from "../../models/user.model.js";
const router = express.Router();

router.post("/create", async (req, res) => {
  try {
    console.log("POST /user/create body:", req.body);
    const { username, surname, email, password } = req.body;
    if (!username || !surname || !email || !password)
      return res.status(400).json({ success:false, message:"All fields required" });

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ success:false, message:"Email exists" });

    const newUser = new User({ username, surname, email, password });
    await newUser.save();
    console.log("Saved user:", newUser);
    res.status(201).json({ success: true, data: newUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success:false, message: err.message });
  }
});

export default router;
