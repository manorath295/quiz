// src/services/timer.service.ts

/**
 * Calculate points earned based on time spent and question settings
 * Formula: points = basePoints * (1 - (timeSpent / (timeLimit * 2)))
 * - Answer in 0 seconds: 100% of points
 * - Answer at timeLimit: 50% of points
 * - Answer at 2x timeLimit: 0% of points
 */
export function calculatePoints(
    basePoints: number,
    timeLimit: number,
    timeSpent: number
): number {
    if (timeSpent <= 0) return basePoints;
    if (timeSpent >= timeLimit * 2) return 0;

    const ratio = timeSpent / (timeLimit * 2);
    const points = Math.round(basePoints * (1 - ratio));

    return Math.max(0, points);
}

/**
 * Check if answer was submitted within time limit
 */
export function isWithinTimeLimit(timeSpent: number, timeLimit: number): boolean {
    return timeSpent <= timeLimit;
}

/**
 * Get time remaining for a question
 */
export function getTimeRemaining(
    questionStartTime: number,
    timeLimit: number
): number {
    const elapsed = Math.floor((Date.now() - questionStartTime) / 1000);
    return Math.max(0, timeLimit - elapsed);
}
