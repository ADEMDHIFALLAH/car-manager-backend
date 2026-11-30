const mongoose = require("mongoose");

const maintenanceSchema = new mongoose.Schema({
  type: String,
  date: String,
  mileage: Number,
  nextMileage: Number,
  cost: { type: Number, default: 0 },
  notes: String,
});

module.exports = mongoose.model(
  "Car",
  new mongoose.Schema({
    agencyId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    brand: String,
    model: String,
    year: Number,
    plate: String,
    mileage: { type: Number, default: 0 },
    pricePerDay: { type: Number, default: 0 },
    fuel: String,
    gearbox: String,
    insurance: String,
    inspection: String,
    tax: String,
    maintenances: [maintenanceSchema],
  })
);