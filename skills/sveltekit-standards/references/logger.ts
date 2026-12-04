// src/lib/server/logger.ts
import type { Level, Logger, LoggerOptions, StreamEntry } from 'pino';
import { AsyncLocalStorage } from 'node:async_hooks';
import { dev } from '$app/env';
import { LOG_LEVEL } from '$app/env/private';
import pino from 'pino';
import { createStream } from 'rotating-file-stream';

export type LogStore = { requestId: string; userId?: string };

/** Per-request log context: `LoggingHook` opens it, `AuthHook` adds `userId`. */
export const LogContext = new AsyncLocalStorage<LogStore>();

// No bare `code`: `*.code` would also hide `err.code` (ECONNREFUSED, Postgres codes).
const REDACT_KEYS = [
	'password',
	'otp',
	'token',
	'accessToken',
	'refreshToken',
	'secret',
	'apiKey',
	'authorization',
	'cookie',
	'["set-cookie"]'
];

// Covers the top level and one level down only; pino's `*` matches a single level.
const nested = (key: string) => (key.startsWith('[') ? `*${key}` : `*.${key}`);

export const logOptions: LoggerOptions = {
	base: null,
	timestamp: pino.stdTimeFunctions.isoTime,
	formatters: { level: (label) => ({ level: label }) },
	serializers: { err: pino.stdSerializers.err },
	redact: { paths: REDACT_KEYS.flatMap((key) => [key, nested(key)]), censor: '[REDACTED]' },
	mixin: () => LogContext.getStore() ?? {}
};

const fileStream = (name: string) =>
	createStream(
		(rotated) =>
			rotated
				? `${name}-${rotated.time.toISOString().slice(0, 10)}-${rotated.index}.log.gz`
				: `${name}.log`,
		{
			path: 'logs',
			interval: '1d',
			intervalBoundary: true,
			intervalUTC: true,
			size: '20M',
			compress: 'gzip',
			maxFiles: 30
		}
	);

const createRoot = async (): Promise<Logger> => {
	if (process.env.VITEST) return pino({ ...logOptions, level: 'silent' });

	const level = (LOG_LEVEL ?? (dev ? 'debug' : 'info')) as Level;
	const streams: StreamEntry[] = [
		{ level, stream: fileStream('app') },
		{ level: 'error', stream: fileStream('error') }
	];
	if (dev) {
		const { default: pretty } = await import('pino-pretty');
		streams.push({ level, stream: pretty({ colorize: true }) });
	}
	return pino({ ...logOptions, level }, pino.multistream(streams));
};

const root = await createRoot();
const loggers = new Map<string, Logger>();

export const createLogger = (name: string) => {
	let logger = loggers.get(name);
	if (!logger) {
		logger = root.child({ logger: name });
		loggers.set(name, logger);
	}
	return logger;
};
