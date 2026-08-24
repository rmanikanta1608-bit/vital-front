require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/auth");
const triageRoutes = require("./routes/triage");

const app = express();
const PORT = process.env.PORT || 3000;

// FRONTEND_URL must be your exact Netlify site URL (no trailing slash),
// e.g. https://vitalis-frontend.netlify.app
// Cross-origin cookies require an exact origin match — "*" will not work
// once credentials are involved.
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// API routes only — this server no longer serves any frontend files.
// The frontend is a separate static site deployed on Netlify.
app.use("/api/auth", authRoutes);
app.use("/api/triage", triageRoutes);

app.get("/", (req, res) => {
  res.json({ ok: true, service: "vitalis-backend" });
});

app.listen(PORT, () => {
  console.log(`VITALIS backend running at http://localhost:${PORT}`);
  console.log(`Accepting requests from: ${FRONTEND_URL}`);
});
