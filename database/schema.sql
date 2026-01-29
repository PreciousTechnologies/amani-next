-- Amani Area Church Services Management System Database Schema
-- PostgreSQL Database: amani

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('ADMIN', 'EVENT_ORGANIZER', 'YOUTH_LEADER', 'EVANGELIST', 'MEMBER')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Kusanyiko registrations table
CREATE TABLE kusanyiko_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    registration_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_first_time BOOLEAN DEFAULT false,
    qr_code_scanned BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Youth events table
CREATE TABLE youth_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_date TIMESTAMP WITH TIME ZONE NOT NULL,
    location VARCHAR(255) NOT NULL,
    capacity INTEGER,
    organizer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Youth event registrations table
CREATE TABLE youth_event_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID REFERENCES youth_events(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    registration_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    attended BOOLEAN DEFAULT false,
    confirmation_sent BOOLEAN DEFAULT false,
    UNIQUE(event_id, user_id)
);

-- Amani census table
CREATE TABLE amani_census (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(255) NOT NULL,
    gender VARCHAR(10) NOT NULL CHECK (gender IN ('MALE', 'FEMALE')),
    age INTEGER NOT NULL CHECK (age > 0 AND age < 150),
    marital_status VARCHAR(20) NOT NULL CHECK (marital_status IN ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED')),
    occupation VARCHAR(255),
    ministry_role VARCHAR(255),
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    location VARCHAR(255) NOT NULL,
    spiritual_activities TEXT[], -- PostgreSQL array for multiple activities
    photo_url VARCHAR(500),
    id_card_url VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Evangelism records table
CREATE TABLE evangelism_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    new_believer_name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    evangelist_id UUID REFERENCES users(id) ON DELETE SET NULL,
    follow_up_person_id UUID REFERENCES users(id) ON DELETE SET NULL,
    date_witnessed TIMESTAMP WITH TIME ZONE NOT NULL,
    notes TEXT,
    follow_up_status VARCHAR(20) DEFAULT 'PENDING' CHECK (follow_up_status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'DISCONTINUED')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Follow-ups table
CREATE TABLE follow_ups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    evangelism_record_id UUID REFERENCES evangelism_records(id) ON DELETE CASCADE,
    follow_up_date TIMESTAMP WITH TIME ZONE NOT NULL,
    notes TEXT NOT NULL,
    next_follow_up_date TIMESTAMP WITH TIME ZONE,
    follow_up_type VARCHAR(20) NOT NULL CHECK (follow_up_type IN ('PHONE_CALL', 'HOME_VISIT', 'CHURCH_VISIT', 'PRAYER_MEETING', 'COUNSELING')),
    created_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Reports table
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('KUSANYIKO_ATTENDANCE', 'YOUTH_EVENTS', 'CENSUS_STATISTICS', 'EVANGELISM_SUMMARY', 'FOLLOW_UP_STATUS')),
    generated_by_id UUID REFERENCES users(id) ON DELETE SET NULL,
    date_range_from TIMESTAMP WITH TIME ZONE,
    date_range_to TIMESTAMP WITH TIME ZONE,
    data JSONB, -- Store report data as JSON
    format VARCHAR(10) NOT NULL CHECK (format IN ('PDF', 'EXCEL', 'CSV')),
    file_url VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_kusanyiko_registrations_user_id ON kusanyiko_registrations(user_id);
CREATE INDEX idx_kusanyiko_registrations_date ON kusanyiko_registrations(registration_date);
CREATE INDEX idx_youth_events_date ON youth_events(event_date);
CREATE INDEX idx_youth_event_registrations_event_id ON youth_event_registrations(event_id);
CREATE INDEX idx_youth_event_registrations_user_id ON youth_event_registrations(user_id);
CREATE INDEX idx_amani_census_name ON amani_census(full_name);
CREATE INDEX idx_amani_census_location ON amani_census(location);
CREATE INDEX idx_evangelism_records_evangelist_id ON evangelism_records(evangelist_id);
CREATE INDEX idx_evangelism_records_date ON evangelism_records(date_witnessed);
CREATE INDEX idx_follow_ups_evangelism_record_id ON follow_ups(evangelism_record_id);
CREATE INDEX idx_follow_ups_date ON follow_ups(follow_up_date);
CREATE INDEX idx_reports_type ON reports(type);
CREATE INDEX idx_reports_generated_by ON reports(generated_by_id);

-- Insert default admin user (password should be hashed in real application)
INSERT INTO users (email, name, phone, password_hash, role) VALUES 
('admin@amanichurch.com', 'System Administrator', '+255123456789', '$2b$10$hashedpassword', 'ADMIN');

-- Insert sample data for demonstration
INSERT INTO users (email, name, phone, password_hash, role) VALUES 
('evangelist@amanichurch.com', 'John Evangelist', '+255123456790', '$2b$10$hashedpassword', 'EVANGELIST'),
('youth@amanichurch.com', 'Mary Youth Leader', '+255123456791', '$2b$10$hashedpassword', 'YOUTH_LEADER'),
('member@amanichurch.com', 'David Member', '+255123456792', '$2b$10$hashedpassword', 'MEMBER');

-- Insert sample youth event
INSERT INTO youth_events (title, description, event_date, location, capacity, organizer_id) VALUES 
('Youth Worship Night', 'Monthly youth worship and fellowship night', '2025-08-15 18:00:00+03', 'Main Church Hall', 100, (SELECT id FROM users WHERE role = 'YOUTH_LEADER' LIMIT 1));

-- Insert sample census records
INSERT INTO amani_census (full_name, gender, age, marital_status, occupation, phone, location, spiritual_activities) VALUES 
('Grace Mwamba', 'FEMALE', 28, 'MARRIED', 'Teacher', '+255123456793', 'Amani Area Block A', ARRAY['Leading cell group', 'Choir member']),
('Peter Mwangi', 'MALE', 35, 'MARRIED', 'Engineer', '+255123456794', 'Amani Area Block B', ARRAY['Usher ministry', 'Men fellowship leader']);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_youth_events_updated_at BEFORE UPDATE ON youth_events FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_amani_census_updated_at BEFORE UPDATE ON amani_census FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_evangelism_records_updated_at BEFORE UPDATE ON evangelism_records FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
