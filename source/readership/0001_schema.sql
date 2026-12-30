CREATE TABLE IF NOT EXISTS readership (
  day TEXT NOT NULL,
  dimension TEXT NOT NULL CHECK (dimension IN ('browser','country','language','page','source')),
  label TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day,dimension,label)
) WITHOUT ROWID;
