const express = require("express");
const Car = require("../models/Car");
const User = require("../models/User");
const Rental = require("../models/Rental");
const auth = require("../middleware/auth");

const router = express.Router();

const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const BLOCKING = ["pending", "confirmed", "active"];

const NEXT = {
  agency: { pending: ["confirmed", "rejected"], confirmed: ["active"], active: ["returned"] },
  client: { pending: ["cancelled"], confirmed: ["cancelled"] },
};

router.post("/rentals", auth("client"), async (req, res) => {
  const { carId, start, end } = req.body;
  const car = await Car.findById(carId);
  const days = start && end ? daysBetween(start, end) : 0;

  if (!car || !(car.pricePerDay > 0))
    return res.status(404).json({ error: "Voiture introuvable" });
  if (!(days > 0)) return res.status(400).json({ error: "Dates invalides" });

  const busy = await Rental.findOne({
    carId: car._id,
    status: { $in: BLOCKING },
    start: { $lt: end },
    end: { $gt: start },
  });
  if (busy) return res.status(409).json({ error: "Voiture indisponible à ces dates" });

  const client = await User.findById(req.user.id);
  const rental = await Rental.create({
    carId: car._id,
    agencyId: car.agencyId,
    clientId: client._id,
    carName: `${car.brand} ${car.model}`,
    clientName: client.name,
    phone: client.phone,
    start,
    end,
    days,
    pricePerDay: car.pricePerDay,
    total: days * car.pricePerDay, // calculé par le serveur
  });
  res.json(rental);
});

router.get("/rentals/mine", auth("client"), async (req, res) => {
  res.json(await Rental.find({ clientId: req.user.id }));
});

router.get("/rentals/agency", auth("agency"), async (req, res) => {
  res.json(await Rental.find({ agencyId: req.user.id }));
});

router.patch("/rentals/:id/status", auth(), async (req, res) => {
  const r = await Rental.findById(req.params.id);
  const owner = req.user.role === "agency" ? r?.agencyId : r?.clientId;

  if (!r || String(owner) !== req.user.id)
    return res.status(404).json({ error: "Location introuvable" });

  const allowed = NEXT[req.user.role][r.status] || [];
  if (!allowed.includes(req.body.status))
    return res.status(400).json({ error: "Changement de statut interdit" });

  r.status = req.body.status;
  await r.save();
  res.json(r);
});

module.exports = router;