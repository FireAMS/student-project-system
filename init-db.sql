-- This script runs automatically when PostgreSQL container starts for the first time
-- It creates the 3 databases needed by the microservices

CREATE DATABASE auth_db;
CREATE DATABASE users_db;
CREATE DATABASE submission_db;
