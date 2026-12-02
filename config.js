require("dotenv").config();


module.exports = {
  SECRET: process.env.SECRET || "dstp-secret-a-changer",
  MONGO_URL: process.env.MONGO_URL || "mongodb://127.0.0.1:27017/carmanager",
  PORT: process.env.PORT || 3001,
};