
const LOG_LEVELS = {
  INFO: 'info',
  WARN: 'warning',
  WARNING: 'warning',
  ERROR: 'error',
  FATAL: 'critical',
  CRITICAL: 'critical',
};

export function parseLogLine(line, lineNumber) {
  const trimmedLine = line.trim();

  if (!trimmedLine) {
    return null;
  }

  const levelPattern = /\b(INFO|WARN|WARNING|ERROR|FATAL|CRITICAL)\b/i;
  const match = trimmedLine.match(levelPattern);

  const level = match
    ? LOG_LEVELS[match[1].toUpperCase()]
    : 'unknown';

  return {
    lineNumber,
    level,
    message: trimmedLine,
    isError: level === 'error' || level === 'critical',
  };
}

export function parseLogContent(content) {
  if (typeof content !== 'string') {
    throw new Error('Log content must be a string');
  }

  const lines = content.split(/\r?\n/);

  return lines
    .map((line, index) => parseLogLine(line, index + 1))
    .filter(Boolean);
}

export function getLogSummary(entries) {
  const summary = {
    totalLines: entries.length,
    info: 0,
    warning: 0,
    error: 0,
    critical: 0,
    unknown: 0,
  };

  for (const entry of entries) {
    if (Object.hasOwn(summary, entry.level)) {
      summary[entry.level]++;
    }
  }

  return summary;
}
