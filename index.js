import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import downloadRoutes from "./src/routes/download.js";

const fastify = Fastify({ logger: false });

// Middlewares
fastify.register(cors, { origin: "*" });
fastify.register(rateLimit, {
  max: 10,
  timeWindow: "5m",
});

// --- ROTA RAIZ ---
fastify.get("/", async (request, reply) => {
  return {
    message: "Working",
  };
});

// --- ROTA DE SAÚDE ---
fastify.get("/health", async (request, reply) => {
  return { status: "ok" };
});

// --- REGISTRO DE ROTAS EXTERNAS ---
fastify.register(downloadRoutes, { prefix: "/api/download" });

const start = async () => {
  try {
    const port = process.env.PORT || 3000;
    const address = await fastify.listen({ port: port, host: "0.0.0.0" });

    console.log(`🚀 Servidor rodando com sucesso!`);
    console.log(`🌍 Rede: ${address}`);
    console.log(`🔗 Local: http://localhost:${port}`);

  } catch (error) {
    fastify.log.error(error);
    process.exit(1);
  }
};

start();
