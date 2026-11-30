const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { sign } = require("../utils/token");

const router = express.Router();

router.post("/register", async (req, res) => {
  const { name, phone, password, role, agencyName } = req.body;
  if (!name || !phone || !password || !["agency", "client"].includes(role))
    return res.status(400).json({ error: "Champs manquants" });

  if (await User.findOne({ phone }))
    return res.status(409).json({ error: "Ce téléphone est déjà utilisé" });

  const user = await User.create({
    name,
    phone,
    role,
    agencyName: role === "agency" ? agencyName || name : undefined,
    password: await bcrypt.hash(password, 10),
  });
  res.json(sign(user));
});

router.post("/login", async (req, res) => {
  const { phone, password } = req.body;
  const user = await User.findOne({ phone });
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ error: "Téléphone ou mot de passe incorrect" });
  res.json(sign(user));
});

module.exports = router;