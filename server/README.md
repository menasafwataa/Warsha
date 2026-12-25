# Warsha sync server

The app works offline without this server. The branch uses a one-time device pairing code instead of email. Both public route settings are off by default. Do not deploy or enable one during local testing. No R2 binding is required for device pairing or document sync.

Run `node tests/device-pairing.mjs` (Node with `node:sqlite`) for local first-owner, expiry, single-use, second-phone, and revocation tests. The test uses an in-memory SQLite database, not a live service. Generate the standalone Worker with `node server/scripts/build-bundle.mjs`.

For an approved staging setup, create or select an existing workshop in the staging database. Run `node server/scripts/first-owner.mjs NEW_PRIVATE_DIRECTORY EXISTING_WORKSHOP_ID` on the operator's machine. It produces a private `stage-local.sql` containing only a fingerprint and expiry, plus `pairing-code` containing the secret. The SQL stages one code only if there is no active owner device or unexpired owner invite. Apply it only to the approved database and verify it inserted one row. Enter the code directly on the owner's device; do not paste it into a message or log. Delete the files afterward. A paired owner can generate a separate ten-minute code in the app to link another device. Revoking a device does not remove its local data. Treat loss of the last owner device as an operator-verified recovery, not public signup.

The password-encrypted file backup is a separate app feature and does not need this server.
