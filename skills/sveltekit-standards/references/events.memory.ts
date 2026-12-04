// src/lib/server/events.ts (MySQL / SQLite): in-process only, so live updates reach a single app instance.
import { EventEmitter, on } from 'node:events';

export type AppEvents = {
	'post.changed': { id: string };
};

type Topic = keyof AppEvents;

// One listener per open live query, so no listener cap.
const emitter = new EventEmitter().setMaxListeners(0);

export const Events = {
	emit: <T extends Topic>(topic: T, payload: AppEvents[T]) => {
		emitter.emit(topic, payload);
	},
	// The listener is attached on this call, so subscribe before the first read.
	subscribe: <T extends Topic>(topic: T) => on(emitter, topic) as AsyncIterableIterator<[AppEvents[T]]>
};
