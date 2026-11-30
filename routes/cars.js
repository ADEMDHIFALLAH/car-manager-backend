const express = require("express");
const Car = require("../models/Car");
const auth = require("../middleware/auth");

const router = express.Router();

// Côté client : toutes les voitures louables (lecture seule)
router.get("/cars", auth(), async (req, res) => {
  const cars = await Car.find({ pricePerDay: { $gt: 0 } }).populate("agencyId", "agencyName");
  res.json(
    cars.map((c) => {
      const obj = c.toJSON();
      obj.agencyName = c.agencyId?.agencyName || "Agence";
      obj.agencyId = c.agencyId?._id.toString();
      return obj;
    })
  );
});

// Côté agence : seulement ses voitures
router.get("/my/cars", auth("agency"), async (req, res) => {
  res.json(await Car.find({ agencyId: req.user.id }));
});

router.post("/cars", auth("agency"), async (req, res) => {
  const { id, _id, agencyId, maintenances, ...data } = req.body;
  const car = await Car.create({ ...data, agencyId: req.user.id });
  res.json(car);
});

// Cherche une voiture qui appartient à l'agence connectée
async function ownCar(req, res) {
  const car = await Car.findOne({ _id: req.params.id, agencyId: req.user.id });
  if (!car) res.status(404).json({ error: "Voiture introuvable" });
  return car;
}

router.put("/cars/:id", auth("agency"), async (req, res) => {
  const car = await ownCar(req, res);
  if (!car) return;
  const { id, _id, agencyId, maintenances, ...data } = req.body;
  car.set(data);
  await car.save();
  res.json(car);
});

router.delete("/cars/:id", auth("agency"), async (req, res) => {
  const car = await ownCar(req, res);
  if (!car) return;
  await car.deleteOne();
  res.json({ ok: true });
});

router.post("/cars/:id/maintenances", auth("agency"), async (req, res) => {
  const car = await ownCar(req, res);
  if (!car) return;
  const { id, _id, ...m } = req.body;
  car.maintenances.push(m);
  car.mileage = Math.max(car.mileage, m.mileage || 0);
  await car.save();
  res.json(car);
});

router.delete("/cars/:id/maintenances/:mid", auth("agency"), async (req, res) => {
  const car = await ownCar(req, res);
  if (!car) return;
  car.maintenances.pull(req.params.mid);
  await car.save();
  res.json(car);
});

module.exports = router;