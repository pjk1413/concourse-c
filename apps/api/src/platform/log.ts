/** Structured logging only (lint rule: no console.log). One JSON object per line, Cloud Logging friendly. */
type Level = 'debug' | 'info' | 'warn' | 'error';
export type Logger = (level: Level, msg: string, fields?: Record<string, unknown>) => void;

export const jsonLogger: Logger = (level, msg, fields = {}) => {
  const line = JSON.stringify({ severity: level.toUpperCase(), msg, time: new Date().toISOString(), ...fields });
  if (level === 'error' || level === 'warn') console.error(line);
  else console.info(line);
};

export const silentLogger: Logger = () => {};
