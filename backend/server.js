const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, "../frontend")));
app.use(express.json());

let sessions = [];

app.get("/api/sessions", (req, res) => {
  res.json(sessions);
});

app.post("/api/sessions", (req, res) => {
  const newSession = req.body;
  sessions.push(newSession);
  res.json({ message: "Session saved successfully", session: newSession });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
