// backend/src/index.js
import express from "express";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./db.js";
import leadsRouter from "./routes/leads.js";
import { startFollowUpJob } from "./jobs/followUpJob.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN?.split(",") ?? "*"
  })
);
app.use(morgan("dev"));

app.get("/", (req, res) => res.json({ ok: true, service: "CRM Backend" }));
app.use("/api/leads", leadsRouter);

const PORT = process.env.PORT || 4000;

const start = async () => {
  await connectDB(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/crm_sim");
  app.listen(PORT, () => console.log(`🚀 API running on http://localhost:${PORT}`));
  startFollowUpJob();
};

start();
