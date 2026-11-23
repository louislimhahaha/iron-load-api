import { computeSessionMetrics, ValidationError } from "../services/loadCalculator.js";

export function createSessionController(store = []) {
  return {
    list(_req, res) {
      const totalTonnageKg = Number(
        store.reduce((sum, item) => sum + item.tonnageKg, 0).toFixed(2)
      );
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ count: store.length, totalTonnageKg, sessions: store }));
    },

    create(reqBody, res) {
      try {
        const metrics = computeSessionMetrics(reqBody);
        const record = { id: store.length + 1, ...metrics };
        store.push(record);
        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify(record));
      } catch (err) {
        const status = err instanceof ValidationError ? err.statusCode : 500;
        res.writeHead(status, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err.message }));
      }
    },
  };
}
