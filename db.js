const mongoose = require("mongoose");
const { MONGO_URL } = require("./config");

// _id devient id, et le mot de passe n'est jamais renvoyé
mongoose.set("toJSON", {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.password;
  },
});

module.exports = function connectDB() {
  return mongoose
    .connect(MONGO_URL)
    .then(() => console.log("MongoDB connecté"))
    .catch((e) => console.error("Erreur MongoDB :", e.message));
};