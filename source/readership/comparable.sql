-- Inputs: selected Beijing date, prior Beijing date, exclusive hour cutoff.
-- Use completed hours and only compare dates covered by the new collector.
WITH inputs(day, prior, cutoff) AS (VALUES (?1, ?2, CAST(?3 AS INTEGER))),
days(day) AS (SELECT day FROM inputs UNION SELECT prior FROM inputs)
SELECT days.day,
  COALESCE((SELECT SUM(n) FROM readership_hourly
    WHERE day=days.day AND hour<inputs.cutoff AND dimension='eligible'),0) AS pv,
  (SELECT COUNT(DISTINCT browser) FROM readership_hourly_browsers
    WHERE day=days.day AND hour<inputs.cutoff) AS uv,
  COALESCE((SELECT SUM(n) FROM readership_hourly
    WHERE day=days.day AND hour<inputs.cutoff AND dimension='suspected_bot'),0) AS suspected,
  COALESCE((SELECT SUM(n) FROM readership_hourly
    WHERE day=days.day AND hour<inputs.cutoff AND dimension='confirmed_bot'),0) AS confirmed
FROM days CROSS JOIN inputs ORDER BY days.day DESC;
