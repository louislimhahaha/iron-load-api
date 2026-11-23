import http from "node:http";
import { createSessionController } from "./controllers/sessionController.js";

export function createApp() {
  const controller = createSessionController([]);

  return http.createServer((req, res) => {
    const url = req.url ?? "/";
    if (req.method === "GET" && url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok" }));
      return;
    }
    if (req.method === "GET" && url === "/api/sessions") {
      controller.list(req, res);
      return;
    }
    if (req.method === "POST" && url === "/api/sessions") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
      });
      req.on("end", () => {
        try {
          const parsed = body.length > 0 ? JSON.parse(body) : null;
          controller.create(parsed, res);
        } catch {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Malformed JSON payload" }));
        }
      });
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Route not found" }));
  });
}
