import { createServer } from "vite";

async function start() {
  const server = await createServer({
    configFile: "./vite.config.ts",
    server: { port: 3002, host: "0.0.0.0" },
  });
  await server.listen();
  server.printUrls();
  // Keep event loop active
  setInterval(() => {}, 60000);
}

start().catch((err) => {
  console.error("Failed to start admin server:", err);
  process.exit(1);
});
