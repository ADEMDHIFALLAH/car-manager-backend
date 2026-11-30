const jwt = require("jsonwebtoken");
const { SECRET } = require("../config");

module.exports = function auth(role) {
  return (req, res, next) => {
    try {
      const token = (req.headers.authorization || "").replace("Bearer ", "");
      const user = jwt.verify(token, SECRET);
      if (role && user.role !== role)
        return res.status(403).json({ error: "Accès refusé" });
      req.user = user;
      next();
    } catch {
      res.status(401).json({ error: "Non connecté" });
    }
  };
};