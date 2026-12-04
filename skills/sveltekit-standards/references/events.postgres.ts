// src/lib/server/events.ts (PostgreSQL): LISTEN/NOTIFY, so every app instance sees each event.
import { EventEmitter, on } from 'node:events';
import { db } from '#db';
import { createLogger } from '#lib/server/logger.ts';

export type AppEvents = {
	'post.changed': { id: string };
};

type Topic = keyof AppEvents;

const Log = createLogger('events');
const CHANNEL = 'app_events';

// One listener per open live query, so no listener cap.
const emitter = new EventEmitter().setMaxListeners(0);
let listening: Promise<unknown> | undefined;

export const Events = {
	// NOTIFY reaches every instance, this one included. Its payload limit is 8000 bytes.
	emit: <T extends Topic>(topic: T, payload: AppEvents[T]) => {
		db.$client
			.notify(CHANNEL, JSON.stringify({ topic, payload }))
			.catch((error) => Log.error({ topic, err: error }, 'Error while emitting event'));
	},
	// The listener is attached on this call, so subscribe before the first read.
	subscribe: <T extends Topic>(topic: T) => {
		listening ??= db.$client
			.listen(CHANNEL, (raw) => {
				const event = JSON.parse(raw) as { topic: Topic; payload: unknown };
				emitter.emit(event.topic, event.payload);
			})
			.catch((error) => {
				listening = undefined;
				Log.error({ err: error }, 'Error while listening for events');
			});
		return on(emitter, topic) as AsyncIterableIterator<[AppEvents[T]]>;
	}
};
