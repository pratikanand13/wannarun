/**
 * Run Calculations Utility Functions
 * Handles distance, pace, calories, and streak calculations
 */

export interface Coordinate {
    latitude: number;
    longitude: number;
    timestamp: number;
    pace?: number; // min/km at this point
    speed?: number; // m/s
}

export interface RunSession {
    id: string;
    start_time: string;
    status: string;
}

/**
 * Calculate distance between two GPS coordinates using Haversine formula
 * Returns distance in kilometers
 */
export function calculateDistanceBetweenPoints(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance;
}

/**
 * Calculate total distance from array of GPS coordinates
 * Returns distance in kilometers
 */
export function calculateTotalDistance(coordinates: Coordinate[]): number {
    if (coordinates.length < 2) {
        return 0;
    }

    let totalDistance = 0;

    for (let i = 1; i < coordinates.length; i++) {
        const prev = coordinates[i - 1];
        const curr = coordinates[i];

        const distance = calculateDistanceBetweenPoints(
            prev.latitude,
            prev.longitude,
            curr.latitude,
            curr.longitude
        );

        totalDistance += distance;
    }

    return totalDistance;
}

/**
 * Calculate pace in minutes per kilometer
 * @param distance - Distance in kilometers
 * @param durationSeconds - Duration in seconds
 * @returns Pace in minutes per kilometer
 */
export function calculatePace(distance: number, durationSeconds: number): number {
    if (distance === 0 || durationSeconds === 0) {
        return 0;
    }

    const durationMinutes = durationSeconds / 60;
    const pace = durationMinutes / distance;

    return pace;
}

/**
 * Format pace as MM:SS per km
 */
export function formatPace(paceMinPerKm: number): string {
    if (paceMinPerKm === 0) {
        return '0:00';
    }

    const minutes = Math.floor(paceMinPerKm);
    const seconds = Math.round((paceMinPerKm - minutes) * 60);

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Calculate calories burned during run
 * Uses MET (Metabolic Equivalent of Task) formula
 * MET for running is approximately 8.0
 * 
 * Formula: Calories = MET × weight in kg × duration in hours
 * 
 * @param weightKg - User's weight in kilograms
 * @param durationSeconds - Duration in seconds
 * @returns Calories burned (integer)
 */
export function calculateCalories(weightKg: number, durationSeconds: number): number {
    const MET_RUNNING = 8.0; // Average MET value for running
    const durationHours = durationSeconds / 3600;
    const calories = MET_RUNNING * weightKg * durationHours;

    return Math.round(calories);
}

/**
 * Calculate current streak from run sessions
 * Counts consecutive days with at least one completed run
 * 
 * @param runSessions - Array of run sessions sorted by date (newest first)
 * @returns Current streak count
 */
export function calculateStreak(runSessions: RunSession[]): number {
    if (runSessions.length === 0) {
        return 0;
    }

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0); // Reset to start of day

    // Group sessions by date
    const sessionsByDate = new Map<string, boolean>();
    
    runSessions.forEach(session => {
        if (session.status === 'completed') {
            const sessionDate = new Date(session.start_time);
            sessionDate.setHours(0, 0, 0, 0);
            const dateKey = sessionDate.toISOString().split('T')[0];
            sessionsByDate.set(dateKey, true);
        }
    });

    // Count consecutive days
    while (true) {
        const dateKey = currentDate.toISOString().split('T')[0];
        
        if (sessionsByDate.has(dateKey)) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
            // If today has no run, check if yesterday had one (grace period)
            if (streak === 0 && currentDate.toDateString() === new Date().toDateString()) {
                currentDate.setDate(currentDate.getDate() - 1);
                continue;
            }
            break;
        }
    }

    return streak;
}

/**
 * Format duration as HH:MM:SS
 */
export function formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format distance with appropriate precision
 */
export function formatDistance(km: number): string {
    if (km < 1) {
        return `${Math.round(km * 1000)} m`;
    }
    return `${km.toFixed(2)} km`;
}

/**
 * Calculate points earned from a run
 * Simple formula: 1 point per kilometer + bonus for completing weekly goal
 */
export function calculatePoints(distanceKm: number): number {
    return Math.round(distanceKm * 10); // 10 points per km
}

/**
 * Helper function to convert degrees to radians
 */
function toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
}
