import cors from "cors";
import express from "express";
import mongoose from "mongoose";
import authRoutes from "./routes/auth";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const allowedOrigins = (process.env.FRONTEND_ORIGIN ?? "http://vvworkshop.duckdns.org:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use("/api", authRoutes);

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error("MONGODB_URI is missing. Set it in the project root .env file.");
  process.exit(1);
}

try {
  await mongoose.connect(mongoUri);
  console.log(`Connected to MongoDB Atlas at ${mongoose.connection.host}/${mongoose.connection.name}`);
  app.listen(PORT, () => {
    console.log(`VV Login API is running at http://vvworkshop.duckdns.org:${PORT}`);
  });
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error("Could not connect to MongoDB:", message);
  process.exit(1);
}
