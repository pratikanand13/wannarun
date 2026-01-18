/**
 * Location Tracking Hook
 * Manages GPS tracking for running sessions
 */

import { useState, useEffect, useRef } from 'react';
import * as Location from 'expo-location';
import { calculateTotalDistance, calculateDistanceBetweenPoints, Coordinate } from '@/utils/runCalculations';

interface LocationTrackingState {
    location: Location.LocationObject | null;
    distance: number; // in kilometers
    routeCoordinates: Coordinate[];
    tracking: boolean;
    permissionGranted: boolean;
    error: string | null;
    currentPace: number; // Current pace in min/km
    averagePace: number; // Average pace in min/km
}

interface UseLocationTrackingReturn extends LocationTrackingState {
    /**
     * Starts tracking. Returns true when tracking is active, false otherwise.
     */
    startTracking: () => Promise<boolean>;
    stopTracking: () => void;
    resetTracking: () => void;
}

export function useLocationTracking(): UseLocationTrackingReturn {
    const [state, setState] = useState<LocationTrackingState>({
        location: null,
        distance: 0,
        routeCoordinates: [],
        tracking: false,
        permissionGranted: false,
        error: null,
        currentPace: 0,
        averagePace: 0,
    });

    const locationSubscription = useRef<Location.LocationSubscription | null>(null);
    const paceHistory = useRef<number[]>([]); // Store last 30 seconds of pace values

    // Request location permissions
    const requestPermissions = async (): Promise<boolean> => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            
            if (status !== 'granted') {
                setState(prev => ({
                    ...prev,
                    error: 'Location permission not granted',
                    permissionGranted: false,
                }));
                return false;
            }

            setState(prev => ({ ...prev, permissionGranted: true, error: null }));
            return true;
        } catch (error) {
            console.error('Error requesting location permissions:', error);
            setState(prev => ({
                ...prev,
                error: 'Failed to request location permissions',
                permissionGranted: false,
            }));
            return false;
        }
    };

    // Start tracking location
    const startTracking = async (): Promise<boolean> => {
        const hasPermission = await requestPermissions();
        
        if (!hasPermission) {
            return false;
        }

        try {
            // Get initial location
            const initialLocation = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            const initialCoordinate: Coordinate = {
                latitude: initialLocation.coords.latitude,
                longitude: initialLocation.coords.longitude,
                timestamp: initialLocation.timestamp,
                speed: initialLocation.coords.speed || 0,
                pace: 0, // No pace for first point
            };

            setState(prev => ({
                ...prev,
                location: initialLocation,
                routeCoordinates: [initialCoordinate],
                tracking: true,
                error: null,
                currentPace: 0,
                averagePace: 0,
            }));
            
            // Reset pace history
            paceHistory.current = [];

            // Watch position with high accuracy
            locationSubscription.current = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.High,
                    timeInterval: 5000, // Update every 5 seconds
                    distanceInterval: 10, // Or when moved 10 meters
                },
                (newLocation) => {
                    setState(prev => {
                        if (prev.routeCoordinates.length === 0) return prev;
                        
                        const lastCoord = prev.routeCoordinates[prev.routeCoordinates.length - 1];
                        
                        // Calculate distance and time between points
                        const distanceMeters = calculateDistanceBetweenPoints(
                            lastCoord.latitude,
                            lastCoord.longitude,
                            newLocation.coords.latitude,
                            newLocation.coords.longitude
                        ) * 1000; // Convert to meters
                        
                        const timeDiffSeconds = (newLocation.timestamp - lastCoord.timestamp) / 1000;
                        
                        // Calculate speed in m/s
                        const speed = timeDiffSeconds > 0 ? distanceMeters / timeDiffSeconds : 0;
                        
                        // Calculate instantaneous pace (min/km)
                        // pace = time / distance, converted to min/km
                        let instantPace = 0;
                        if (distanceMeters > 0 && timeDiffSeconds > 0) {
                            const distanceKm = distanceMeters / 1000;
                            const timeMinutes = timeDiffSeconds / 60;
                            instantPace = timeMinutes / distanceKm;
                        }
                        
                        // Only consider valid pace values (between 3 and 20 min/km for running)
                        if (instantPace > 3 && instantPace < 20) {
                            paceHistory.current.push(instantPace);
                            // Keep only last 6 values (approximately 30 seconds of data)
                            if (paceHistory.current.length > 6) {
                                paceHistory.current.shift();
                            }
                        }
                        
                        // Calculate current pace as average of recent pace values
                        const currentPace = paceHistory.current.length > 0
                            ? paceHistory.current.reduce((sum, p) => sum + p, 0) / paceHistory.current.length
                            : 0;
                        
                        // Skip stationary points (speed < 0.5 m/s or ~1.8 km/h)
                        const shouldStore = speed >= 0.5;
                        
                        const newCoordinate: Coordinate = {
                            latitude: newLocation.coords.latitude,
                            longitude: newLocation.coords.longitude,
                            timestamp: newLocation.timestamp,
                            speed,
                            pace: instantPace > 0 ? instantPace : undefined,
                        };
                        
                        // Update coordinates array
                        const updatedCoordinates = shouldStore 
                            ? [...prev.routeCoordinates, newCoordinate]
                            : [...prev.routeCoordinates]; // Don't add if stationary
                        
                        // Calculate total distance and average pace
                        const totalDistance = calculateTotalDistance(updatedCoordinates);
                        const totalTimeSeconds = updatedCoordinates.length > 0
                            ? (newLocation.timestamp - updatedCoordinates[0].timestamp) / 1000
                            : 0;
                        
                        const averagePace = totalDistance > 0 && totalTimeSeconds > 0
                            ? (totalTimeSeconds / 60) / totalDistance
                            : 0;

                        return {
                            ...prev,
                            location: newLocation,
                            routeCoordinates: updatedCoordinates,
                            distance: totalDistance,
                            currentPace,
                            averagePace,
                        };
                    });
                }
            );
            return true;
        } catch (error) {
            console.error('Error starting location tracking:', error);
            setState(prev => ({
                ...prev,
                error: 'Failed to start location tracking',
                tracking: false,
            }));
            return false;
        }
    };

    // Stop tracking location
    const stopTracking = () => {
        if (locationSubscription.current) {
            locationSubscription.current.remove();
            locationSubscription.current = null;
        }

        setState(prev => ({
            ...prev,
            tracking: false,
        }));
    };

    // Reset tracking (clear all data)
    const resetTracking = () => {
        stopTracking();
        paceHistory.current = [];
        setState({
            location: null,
            distance: 0,
            routeCoordinates: [],
            tracking: false,
            permissionGranted: state.permissionGranted,
            error: null,
            currentPace: 0,
            averagePace: 0,
        });
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (locationSubscription.current) {
                locationSubscription.current.remove();
            }
        };
    }, []);

    return {
        ...state,
        startTracking,
        stopTracking,
        resetTracking,
    };
}
