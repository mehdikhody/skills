# Authentication, Sessions, and Abuse Protection

## Identity is a server concern

Use the authentication library to establish identity from trusted request credentials. Keep auth configuration, adapters, secret material, and server API calls inside server-only modules. Do not let browser components or client-side state become the authority for whether a user is signed in.

## Better Auth with SvelteKit

When the application uses Better Auth:

- Configure its Drizzle adapter with explicit application-owned user, account, session, and verification tables.
- Keep table schema changes under application migration control. Compare any generated auth schema with the real app schema before applying changes.
- Use the official SvelteKit integration for cookie propagation when required by the installed version. Register it in the order specified by the library because cookie propagation is part of the authentication boundary.
- Derive TypeScript session/user types from the configured auth instance where possible.
- Reduce the authenticated user to a small client-safe actor projection before sending it to the browser.

For sign-in, sign-up, password reset, and verification, call the auth server API from a server-side service or transport handler. Pass request headers only from the trusted server request context. Avoid requiring a browser auth client for a flow the server is responsible for.

Map known credential failures to a generic response. A wrong email and wrong password should not produce distinguishable messages. Rethrow unexpected errors so they remain observable as infrastructure failures.

If a server-owned endpoint replaces one of the auth library's public endpoints, disable only that exact endpoint to avoid a second weaker path. Keep OAuth callbacks, verification links, and other protocol-required routes available. Revisit this list whenever an auth provider or plugin is added.

## Session resolution and revocation

Resolve the session on the server for each request that needs identity. Store the verified user/session in `event.locals` only for the lifetime of that request. Do not serialize the entire session into the page; send only the client-safe actor fields required by the UI.

Long-lived live queries, event streams, sockets, and background operations need a clear session policy. Revalidate session status and permissions during the lifetime of a stream where revocation matters. A session that was valid at page render may expire before the next update.

## Rate limiting

Use `rate-limiter-flexible` for all application rate limiting. Define separate policies for sign-in, sign-up, password reset, invitation, recovery-code verification, and expensive operations. Consume counters before credential verification or expensive work. Use a shared store in multi-instance production deployments and treat store failures as an explicit operational decision.

See [Rate Limiting](rate-limiting.md) for the required implementation pattern, Redis example, account/IP dimensions, and 429 mapping.

## Trusted client IP behind proxies

Configure the adapter's trusted address header and proxy depth to match the actual network topology. Never trust arbitrary client-supplied `X-Forwarded-For`. A wrong proxy configuration can make all visitors appear to share one address or let attackers spoof their IP.

## Keep secrets out of telemetry and output

Never serialize passwords, session cookies, API tokens, recovery codes, or provider credentials. Redact auth headers and cookie headers from logs, errors, traces, and test artifacts. Use generic auth errors where revealing account existence would create an enumeration risk.
