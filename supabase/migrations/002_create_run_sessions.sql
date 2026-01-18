-- Run Sessions Table
-- Stores all running activity data for users
-- Run this in Supabase Dashboard > SQL Editor

CREATE TABLE IF NOT EXISTS run_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ,
    duration_seconds INTEGER,
    distance_km NUMERIC(10,3),
    avg_pace_min_per_km NUMERIC(5,2),
    calories_burned INTEGER,
    route_coordinates JSONB, -- Array of {lat, lng, timestamp}
    status TEXT CHECK (status IN ('active', 'paused', 'completed')) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE run_sessions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only read/write their own run sessions
CREATE POLICY "Users can view own run sessions" ON run_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own run sessions" ON run_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own run sessions" ON run_sessions
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own run sessions" ON run_sessions
    FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_run_sessions_user_id ON run_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_run_sessions_start_time ON run_sessions(start_time DESC);
CREATE INDEX IF NOT EXISTS idx_run_sessions_status ON run_sessions(status);
CREATE INDEX IF NOT EXISTS idx_run_sessions_user_start ON run_sessions(user_id, start_time DESC);

-- Trigger to update updated_at on row update
CREATE TRIGGER update_run_sessions_updated_at
    BEFORE UPDATE ON run_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to get user's streak (consecutive days with runs)
CREATE OR REPLACE FUNCTION get_user_streak(p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
    streak_count INTEGER := 0;
    check_date DATE := CURRENT_DATE;
    has_run BOOLEAN;
BEGIN
    LOOP
        SELECT EXISTS(
            SELECT 1 FROM run_sessions
            WHERE user_id = p_user_id
            AND status = 'completed'
            AND DATE(start_time) = check_date
        ) INTO has_run;
        
        IF NOT has_run THEN
            EXIT;
        END IF;
        
        streak_count := streak_count + 1;
        check_date := check_date - INTERVAL '1 day';
    END LOOP;
    
    RETURN streak_count;
END;
$$ LANGUAGE plpgsql;
