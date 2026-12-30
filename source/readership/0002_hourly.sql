CREATE TABLE IF NOT EXISTS readership_hourly (
  day TEXT NOT NULL,
  hour INTEGER NOT NULL CHECK(hour BETWEEN 0 AND 23),
  dimension TEXT NOT NULL CHECK(dimension IN ('eligible','suspected_bot','confirmed_bot','exposure','click','read')),
  label TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY(day,hour,dimension,label)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS readership_hourly_browsers (
  day TEXT NOT NULL,
  hour INTEGER NOT NULL CHECK(hour BETWEEN 0 AND 23),
  browser TEXT NOT NULL,
  PRIMARY KEY(day,hour,browser)
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS readership_receipts (
  day TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('view','exposure','click','read')),
  event TEXT NOT NULL,
  writer TEXT NOT NULL,
  PRIMARY KEY(day,kind,event),
  UNIQUE(kind,event)
) WITHOUT ROWID;
