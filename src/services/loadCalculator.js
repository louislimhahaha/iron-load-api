export class ValidationError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = "ValidationError";
    this.statusCode = statusCode;
  }
}

export function estimateEpley1RM(weightKg, reps) {
  if (!Number.isFinite(weightKg) || weightKg < 0) {
    throw new ValidationError("weightKg must be a finite non-negative number", 422);
  }
  if (!Number.isInteger(reps) || reps < 1 || reps > 30) {
    throw new ValidationError("reps must be an integer between 1 and 30", 422);
  }
  if (reps === 1) {
    return Number(weightKg.toFixed(2));
  }
  return Number((weightKg * (1 + reps / 30)).toFixed(2));
}

export function computeSessionMetrics(payload) {
  if (!payload || typeof payload !== "object") {
    throw new ValidationError("Request body must be a JSON object", 400);
  }
  const { exercise, discipline = "strength", weightKg = 0, reps = 1, sets = 1, rpe = 7 } = payload;

  if (typeof exercise !== "string" || exercise.trim().length === 0) {
    throw new ValidationError("exercise must be a non-empty string", 422);
  }
  if (!["strength", "muay_thai"].includes(discipline)) {
    throw new ValidationError("discipline must be 'strength' or 'muay_thai'", 422);
  }
  if (!Number.isInteger(sets) || sets < 1 || sets > 50) {
    throw new ValidationError("sets must be an integer between 1 and 50", 422);
  }
  if (!Number.isFinite(rpe) || rpe < 1 || rpe > 10) {
    throw new ValidationError("rpe must be between 1 and 10", 422);
  }

  const estimated1RM = estimateEpley1RM(weightKg, reps);
  const tonnageKg = Number((weightKg * reps * sets).toFixed(2));
  const internalLoadAu = Number((tonnageKg > 0 ? (tonnageKg * rpe) / 100 : sets * rpe * 12).toFixed(2));

  return {
    exercise: exercise.trim(),
    discipline,
    weightKg,
    reps,
    sets,
    rpe,
    tonnageKg,
    estimated1RM,
    internalLoadAu,
  };
}
