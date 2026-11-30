const express = require("express");
const cors = require("cors");
const { PORT } = require("./config");
const connectDB = require("./db");

connectDB(); // doit être appelé avant les modèles

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api", require("./routes/auth"));
app.use("/api", require("./routes/cars"));
app.use("/api", require("./routes/rentals"));

app.listen(PORT, () => console.log(`Serveur sur http://localhost:${PORT}`));