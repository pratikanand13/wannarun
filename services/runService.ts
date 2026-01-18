/**
 * Run Service
 * Handles all run-related database operations
 */

import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { calculatePoints, Coordinate } from '@/utils/runCalculations';

export interface SaveRunData {
  userId: string;
  duration: number;
  distance: number;
  pace: number;
  calories: number;
  routeCoordinates: Coordinate[];
}

export interface SaveRunResult {
  success: boolean;
  error?: string;
}

/**
 * Save a completed run session and update user profile
 */
export const saveRun = async (data: SaveRunData): Promise<SaveRunResult> => {
  if (!isSupabaseConfigured) {
    console.log('Skipping save - database not configured');
    return { success: false, error: 'Database not configured' };
  }

  try {
    const points = calculatePoints(data.distance);

    // Save run session
    const { error: sessionError } = await supabase
      .from('run_sessions')
      .insert({
        user_id: data.userId,
        start_time: new Date(Date.now() - data.duration * 1000).toISOString(),
        end_time: new Date().toISOString(),
        duration_seconds: data.duration,
        distance_km: data.distance,
        avg_pace_min_per_km: data.pace,
        calories_burned: data.calories,
        route_coordinates: data.routeCoordinates,
        status: 'completed',
      });

    if (sessionError) {
      console.log('Error saving run session:', sessionError.message);
      return { success: false, error: sessionError.message };
    }

    // Update user profile
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('total_runs, total_distance_km, total_points')
      .eq('user_id', data.userId)
      .single();

    if (!profileError && profile) {
      const { error: updateError } = await supabase
        .from('user_profiles')
        .update({
          total_runs: (profile.total_runs || 0) + 1,
          total_distance_km: (profile.total_distance_km || 0) + data.distance,
          total_points: (profile.total_points || 0) + points,
        })
        .eq('user_id', data.userId);

      if (updateError) {
        console.log('Error updating profile:', updateError.message);
        return { success: false, error: updateError.message };
      }
    }

    return { success: true };
  } catch (error: any) {
    console.log('Error saving run:', error?.message || 'Unknown error');
    return { success: false, error: error?.message || 'Unknown error' };
  }
};

/**
 * Load user profile statistics
 */
export const loadUserProfile = async (userId: string) => {
  if (!isSupabaseConfigured) {
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('total_runs, total_distance_km, total_points')
      .eq('user_id', userId)
      .single();

    if (error) {
      console.error('Error loading profile:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error loading profile:', error);
    return null;
  }
};

/**
 * Load recent run sessions for a user
 */
export const loadRunSessions = async (userId: string, limit = 20) => {
  if (!isSupabaseConfigured) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('run_sessions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .order('start_time', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error loading run sessions:', error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error('Error loading run sessions:', error);
    return [];
  }
};
