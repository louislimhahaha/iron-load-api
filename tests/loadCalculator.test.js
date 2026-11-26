import test from "node:test";
import assert from "node:assert/strict";
import {
  computeSessionMetrics,
  estimateEpley1RM,
  ValidationError,
} from "../src/services/loadCalculator.js";
import { createApp } from "../src/app.js";

test("estimateEpley1RM returns exact weight for 1RM and scaled estimate for multi-rep", () => {
  assert.equal(estimateEpley1RM(140, 1), 140);
  assert.equal(estimateEpley1RM(100, 6), 120);
});

test("computeSessionMetrics validates inputs and handles Muay Thai bodyweight load", () => {
  const squat = computeSessionMetrics({
    exercise: "Back Squat",
    discipline: "strength",
    weightKg: 120,
    reps: 5,
    sets: 4,
    rpe: 8.5,
  });
  assert.equal(squat.tonnageKg, 2400);
  assert.equal(squat.estimated1RM, 140);

  const pads = computeSessionMetrics({
    exercise: "Pad Work 5x3min",
    discipline: "muay_thai",
    weightKg: 0,
    reps: 1,
    sets: 5,
    rpe: 9,
  });
  assert.equal(pads.tonnageKg, 0);
  assert.equal(pads.internalLoadAu, 540);
});

test("computeSessionMetrics rejects invalid boundary inputs", () => {
  assert.throws(() => estimateEpley1RM(-10, 5), ValidationError);
  assert.throws(() => estimateEpley1RM(100, 0), ValidationError);
  assert.throws(() => computeSessionMetrics({ exercise: "  " }), ValidationError);
});

test("HTTP endpoints support create and list workflow", async () => {
  const server = createApp();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  try {
    const createRes = await fetch(`http://127.0.0.1:${port}/api/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exercise: "Romanian Deadlift",
        discipline: "strength",
        weightKg: 110,
        reps: 8,
        sets: 3,
        rpe: 8,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.tonnageKg, 2640);

    const listRes = await fetch(`http://127.0.0.1:${port}/api/sessions`);
    assert.equal(listRes.status, 200);
    const listed = await listRes.json();
    assert.equal(listed.count, 1);
    assert.equal(listed.totalTonnageKg, 2640);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
