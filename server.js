// Enkel delt backend for KRA-prosjektet
// Kjør med:  node server.js
// Installer først avhengigheter:  npm install express cors

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3001;
const STATE_FILE = path.join(__dirname, "state.json");

// Standard-state hvis state.json ikke finnes ennå
function getDefaultState() {
  return {
    home: {
      title: "Velkommen til Kongsberg Renseanlegg",
      text: "Bruk fanene over for å navigere mellom startside, skapkart og verktøy.",
      image: ""
    },
    zoneRotation: {},
    lockers: {},
    tools: [
      {
        id: "T001",
        name: "Slagborr Hilti",
        category: "Borr",
        status: "available",
        user: "",
        location: "Container 1",
        serial: "HIL-12345",
        dateOut: "",
        dateDue: "",
        note: ""
      },
      {
        id: "T002",
        name: "Laser 360°",
        category: "Laser",
        status: "available",
        user: "",
        location: "Verksted",
        serial: "LAS-9876",
        dateOut: "",
        dateDue: "",
        note: ""
      }
    ]
  };
}

function readState() {
  try {
    if (!fs.existsSync(STATE_FILE)) {
      return getDefaultState();
    }
    const raw = fs.readFileSync(STATE_FILE, "utf8");
    const json = JSON.parse(raw);
    const def = getDefaultState();

    const merged = {
      ...def,
      ...json,
      home: { ...def.home, ...(json.home || {}) }
    };

    if (!merged.zoneRotation) merged.zoneRotation = {};
    if (!merged.lockers) merged.lockers = {};
    if (!Array.isArray(merged.tools) || merged.tools.length === 0) {
      merged.tools = def.tools;
    }

    return merged;
  } catch (e) {
    console.error("Feil ved lesing av state.json:", e);
    return getDefaultState();
  }
}

function writeState(state) {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), "utf8");
    return true;
  } catch (e) {
    console.error("Kunne ikke lagre state:", e);
    return false;
  }
}

// Middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Hent gjeldende state
app.get("/api/state", (req, res) => {
  const state = readState();
  res.json(state);
});

// Lagre state
app.post("/api/state", (req, res) => {
  const newState = req.body || {};
  const ok = writeState(newState);
  if (!ok) {
    return res.status(500).json({ error: "Kunne ikke lagre state" });
  }
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`KRA-backend kjører på port ${PORT}`);
});
