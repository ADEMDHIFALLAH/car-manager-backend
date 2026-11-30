const jwt = require("jsonwebtoken");
const { SECRET } = require("../config");

exports.sign = (u) => ({
  token: jwt.sign({ id: u.id, role: u.role }, SECRET, { expiresIn: "7d" }),
  user: u.toJSON(),
});