import express from "express";
import cors from "cors";
import { env } from "./config/env.config";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware";
import authRoutes from "./routes/auth.routes";
import usersRoutes from "./routes/users.routes";
import departmentsRoutes from "./routes/departments.routes";
import tasksRoutes from "./routes/tasks.routes";
import reportsRoutes from "./routes/reports.routes";

const app = express();

// Necesario para obtener la IP real del cliente detrás de un proxy
app.set("trust proxy", env.trustProxy);

// Middlewares globales
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configuración CORS
app.use(
  cors({
    origin: env.frontendUrl,
    credentials: true,
  })
);

// Rutas
app.use("/auth", authRoutes);
app.use("/users", usersRoutes);
app.use("/departments", departmentsRoutes);
app.use("/tasks", tasksRoutes);
app.use("/reports", reportsRoutes);

// Ruta de salud
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Manejo de rutas no encontradas
app.use(notFoundHandler);

// Respuesta de todos los errores: debe ser el último
app.use(errorHandler);

export default app;