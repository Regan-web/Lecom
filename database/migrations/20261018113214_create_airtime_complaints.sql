-- migrate:up
CREATE TABLE airtime_complaints(
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
category VARCHAR(100) NOT NULL DEFAULT 'Airtime' CHECK (category IN ('Airtime')),
type VARCHAR(100) NOT NULL,
phone VARCHAR(13) NOT NULL,
details TEXT NOT NULL,
status VARCHAR NOT NULL DEFAULT 'Pending'
CHECK( status IN('Pending','Solved')),
created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- migrate:down
DROP TABLE airtime_complaints;
