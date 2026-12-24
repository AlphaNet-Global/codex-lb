## Why

Operators can add and test upstream proxies, but rotating a password currently requires creating a new endpoint and reworking its pool memberships.

## What Changes

Allow a security administrator to edit a saved endpoint in place from Advanced settings. Preserve its identity, active state, memberships, default pool and account bindings. Invalidate cached routes after commit.

## Impact

The settings API gains a PUT handler and a password-presence flag. The dashboard reuses the endpoint form. Existing clients, storage and pool management stay compatible.
