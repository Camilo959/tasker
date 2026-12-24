import app from "./app";
import { prisma } from "./config/db.config";
import { env } from "./config/env.config";

const server = app.listen(env.port, () => {
  console.log(`🚀 Servidor corriendo en puerto ${env.port}`);
  console.log(`🌍 Entorno: ${env.nodeEnv}`);
});

// Manejo de cierre graceful
const gracefulShutdown = async () => {
  console.log("\n⚠️  Señal de cierre recibida. Cerrando servidor...");
  
  server.close(async () => {
    console.log("✅ Servidor HTTP cerrado");
    
    try {
      await prisma.$disconnect();
      console.log("✅ Conexión a base de datos cerrada");
      process.exit(0);
    } catch (error) {
      console.error("❌ Error al cerrar conexión a DB:", error);
      process.exit(1);
    }
  });

  // Forzar cierre después de 10 segundos
  setTimeout(() => {
    console.error("⚠️  Cierre forzado después de timeout");
    process.exit(1);
  }, 10000);
};

process.on("SIGTERM", gracefulShutdown);
process.on("SIGINT", gracefulShutdown);