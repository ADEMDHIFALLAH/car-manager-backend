const mongoose = require("mongoose");

module.exports = mongoose.model(
  "Rental",
  new mongoose.Schema({
    carId: { type: mongoose.Schema.Types.ObjectId, ref: "Car" },
    agencyId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    carName: String,
    clientName: String,
    phone: String,
    start: String,
    end: String,
    days: Number,
    pricePerDay: Number,
    total: Number,
    status: { type: String, default: "pending" },
  })
);