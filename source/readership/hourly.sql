WITH RECURSIVE hours(hour) AS (VALUES (0) UNION ALL SELECT hour+1 FROM hours WHERE hour<23)
SELECT hours.hour,
  COALESCE((SELECT SUM(n) FROM readership_hourly
    WHERE day=?1 AND hour=hours.hour AND dimension='eligible'),0) AS pv,
  (SELECT COUNT(*) FROM readership_hourly_browsers
    WHERE day=?1 AND hour=hours.hour) AS uv,
  COALESCE((SELECT SUM(n) FROM readership_hourly
    WHERE day=?1 AND hour=hours.hour AND dimension='suspected_bot'),0) AS suspected,
  COALESCE((SELECT SUM(n) FROM readership_hourly
    WHERE day=?1 AND hour=hours.hour AND dimension='confirmed_bot'),0) AS confirmed
FROM hours WHERE hour<CAST(?2 AS INTEGER) ORDER BY hours.hour;
