# Service: operations, transactions and providers

A service method is one business operation. It takes a verified actor and parsed input, and returns a named outcome. With no request object or HTTP status inside, a job or a test can call it too.

## Operation

`src/lib/server/services/post.service.ts`

```ts
import type { Viewer } from '#lib/permissions.ts';

import { PostViewSchema } from '#lib/schema/post.schema.ts';
import { PostPolicy } from '#lib/server/policies/post.policy.ts';
import { PostQuery } from '#lib/server/queries/post.query.ts';

export const PostService = {
	async view(user: Viewer, id: string) {
		const post = await PostQuery.findById(id);
		if (!post || !PostPolicy.view(user, post)) return null;

		return PostViewSchema.parse({
			id: post.id,
			title: post.title,
			body: post.body,
			published: post.published,
			canPublish: PostPolicy.publish(user, post)
		});
	},

	async publish(user: Viewer, id: string) {
		if (!user) return 'unauthenticated';
		const post = await PostQuery.findById(id);
		if (!post || !PostPolicy.view(user, post)) return 'missing';
		if (!PostPolicy.publish(user, post)) return 'forbidden';

		const updated = await PostQuery.publishDraft(id, user.id);
		return updated ? 'published' : 'conflict';
	}
};
```

The order matters. Visibility comes before permission, so a stranger gets `missing` for a private draft and learns nothing about it. The guarded write comes last and reports a lost race as `conflict`.

Rules that depend on the actor belong in a [policy](access.md). Rules that hold for everyone, such as "an archived post can't be published", belong here. When two services need each other, move the shared step into one workflow that owns the sequence.

## Transactions

A single guarded `UPDATE` is already atomic. Open a transaction when several writes must succeed together, such as publishing plus an audit record.

Keep the transaction in the query layer, and let the service call it as one operation. Query methods that take part accept an optional executor, as [`publishDraft`](data.md) does. This method joins `PostQuery`, and `AuditQuery` stands for the project's audit query:

```ts
async publishAndRecord(id: string, authorId: string) {
	return db.transaction(async (tx) => {
		const updated = await PostQuery.publishDraft(id, authorId, tx);
		if (!updated) return undefined;
		await AuditQuery.record({ postId: id, actorId: authorId, action: 'publish' }, tx);
		return updated;
	});
}
```

- Every write inside must use `tx`. One that uses `db` commits on its own. To test this, make the second write fail, then confirm through a separate read that the first one rolled back.
- Returning normally commits and throwing rolls back. Return early only before the first successful write.
- Refresh remotes and call providers after the commit.

## External providers

Keep each SDK, its credentials and its errors inside `#lib/server/integrations/<provider>/`, behind a function that speaks the application's terms.

- **Best effort:** call the provider after the commit, and log a failure without failing the operation.
- **Must arrive:** insert an outbox row in the same transaction, and have a worker deliver it. The worker sends the row ID as the idempotency key on every attempt, retries transient failures with bounded backoff, and marks the row done after acknowledgment.

A timeout means the result is unknown. If the provider has no idempotency support, look up what happened before sending a consequential request again.
