import dotenv from "dotenv";
import express from "express";
import { handleRequest } from "./src/routes/router.js";
import { initDatabase } from "./src/db/database.js";

console.log("testing.. Starting server...");
dotenv.config();

const app = express();
const PORT = 3005;

app.use(express.json());
app.use(express.static("screensfront"));

app.use((req, res) => {
    console.log("Test... Request received:", req.method, req.url);
    handleRequest(req, res);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  initDatabase();
});

/*
const server = http.createServer((req, res) => {
    handleRequest(req, res);
});
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});*/