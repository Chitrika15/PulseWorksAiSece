import "dotenv/config";
import express from "express";
import morgan from "morgan";
import { createServer } from "http";
import { Server } from "socket.io";
import tasksRouter from "./routes/tasks.js";
import cors from "cors";
import mongoose from "mongoose";
import authRouter from "./routes/auth.js";
import analyzeRouter from "./routes/analyze.js";
import workspaceRouter from "./routes/workspace.js";
import adminRouter from "./routes/admin.js";
import requireAuth from "../middleware/auth.js";
import limiter from "./middleware/rate-limit.js";
import { setupSocketHandlers } from "./socket/socketHandler.js";
import logger from "./config/logger.js";


const app = express();
const httpServer = createServer(app);
const allowedOrigins = (
    process.env.FRONTEND_URL ||
    "http://localhost:5173,http://127.0.0.1:5173"
)
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);

const corsOptions = {
    origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, curl, Postman)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS: origin '${origin}' not allowed`));
        }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
};

const io = new Server(httpServer, {
    cors: {
        origin: allowedOrigins,
        methods: ["GET", "POST"],
        credentials: true,
    }
});

app.set("io", io);

app.use(morgan("dev"));
app.use(express.json());
app.use(cors(corsOptions));
app.options(/.*/, cors());
app.use(limiter);

app.get("/api/health", (req, res) => {
    res.json({
        application: "PulseWorks AI",
        status: "running"
    });
});

app.get("/", (req, res) => {
    res.json({
        application: "Welcome"
    });
});

app.use("/api/tasks", requireAuth, tasksRouter);
app.use("/api/auth", authRouter);
app.use("/api", requireAuth, analyzeRouter);
app.use("/api/workspaces", requireAuth, workspaceRouter);
app.use("/api/admin", requireAuth, adminRouter);

setupSocketHandlers(io);

mongoose.connect(process.env.MONGO_URL || "mongodb://localhost:27017/pulseworksAI")
.then(() => {
    console.log("Connected to MongoDB");
    const port = process.env.PORT || 3000;
    httpServer.listen(port, () => {
        console.log(`API is running on port ${port}`);
    });
}).catch((err) => {
    console.error("Failed to connect to MongoDB", err);
    process.exit(1);
});