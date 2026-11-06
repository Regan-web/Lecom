-- migrate:up

CREATE TABLE users(
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
name VARCHAR(50) NOT NULL,
email VARCHAR(100) UNIQUE NOT NULL,
password TEXT NOT NULL,
role VARCHAR(10) DEFAULT 'Agent'
);
-- migrate:down

