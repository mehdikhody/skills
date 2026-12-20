# File Storage and Authenticated Downloads

## Metadata and binary storage are different concerns

Keep file metadata in the application database and file bytes behind a storage interface. Metadata may include file ID, tenant/owner, storage key, original filename, declared MIME type, size, checksum, created time, and lifecycle status.

Generate storage keys on the server. Do not use the original filename as a path. Store bytes outside SvelteKit's public `static/` directory unless the file is intentionally public and immutable.

## Storage adapter

Define the smallest interface the application needs: `put`, `openRead`, `delete`, and perhaps `copy` or `signedUrl`. An implementation may use local disk for a single-node deployment or an object-storage provider for distributed production. Keep provider-specific SDKs inside the adapter.

For local disk:

- resolve every key against a configured root directory;
- reject traversal and absolute-path escape;
- write to a unique temporary file, then rename atomically;
- apply restrictive filesystem permissions;
- clean up temporary files after failures;
- do not expose the path itself to the client.

For object storage, use private buckets by default, short-lived signed URLs only after authorization, and lifecycle policies for abandoned multipart uploads.

## Upload flow

1. Authenticate and authorize the upload operation.
2. Enforce request size and file count limits before buffering large content.
3. Validate extension, MIME type, and—where relevant—actual file signatures. Never trust only the browser's `Content-Type`.
4. Generate the storage key on the server.
5. Store bytes and metadata with cleanup/compensation if one step fails.
6. Scan or quarantine files that may contain malware or active content before making them downloadable.

A database row and file write cannot normally share one atomic transaction. Design explicit compensation and orphan cleanup, or use a staged upload state that becomes visible only after metadata is committed.

## Authenticated download route

A `/files/[fileId]` endpoint should:

1. Resolve the current actor.
2. Load metadata within the actor's tenant and visibility scope.
3. Check the download policy against the fresh record.
4. Open the storage stream using a server-controlled key.
5. Set safe `Content-Type`, `Content-Disposition`, `X-Content-Type-Options: nosniff`, and cache headers.
6. Stream bytes without loading a large file fully into memory.

Sanitize the download filename and use a safe disposition. Never serve private uploads directly from a predictable public URL. Re-authorize every request even when the file ID is hard to guess.

## Retention and deletion

Decide how database metadata, physical objects, backups, and audit records are deleted. For large objects or remote providers, use an asynchronous deletion state and retry failed provider deletions. Ensure tenant deletion and user deletion policies include attached files.
