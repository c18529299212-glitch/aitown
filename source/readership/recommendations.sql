SELECT label AS pair,
  SUM(CASE WHEN dimension='exposure' THEN n ELSE 0 END) AS exposures,
  SUM(CASE WHEN dimension='click' THEN n ELSE 0 END) AS clicks,
  SUM(CASE WHEN dimension='read' THEN n ELSE 0 END) AS reads
FROM readership_hourly
WHERE day=?1 AND hour<CAST(?2 AS INTEGER) AND dimension IN ('exposure','click','read')
GROUP BY label ORDER BY clicks DESC, exposures DESC, pair;
