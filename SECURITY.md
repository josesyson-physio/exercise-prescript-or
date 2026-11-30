# Security review: Exercise Prescriptor by MotionPlus Physio

## Architecture
Client-side only. No server, accounts, analytics, tracking, third-party fonts, scripts or APIs. Client data never leaves the device. The app makes zero network requests after loading (verified with a headless browser on every page).

## Controls
- Optional passcode vault: all client records, custom exercises and favourites stored as one AES-GCM 256 encrypted blob; key from PBKDF2-SHA-256, 310,000 iterations, 16-byte random salt, 12-byte random IV per write. The key is never stored. Minimum 8-character passcode.
- Lock screen on load, Lock now, and auto-lock after 1, 5 or 15 minutes of inactivity; decrypted data is cleared from memory on lock.
- Escalating lock-out after 5 wrong passcodes (30 s doubling, capped at 5 min).
- All user and imported text is escaped before rendering; nothing user-supplied is executed. No inline scripts, so `script-src 'self'` can be enforced.
- Import: JSON only, whitelisted fields, length limits, 200-item cap, 18 evidence checks per item.
- Data minimisation (initials or clinic ID), recorded consent before saving, retention purge and erase-all.
- No dependencies, no build step.

## Distribution: one GitHub link only
Published only through GitHub Pages (HTTPS). No other website, server or HTTP address.
1. Keep "Enforce HTTPS" on in the repository's Pages settings.
2. Content-Security-Policy is set in `index.html` (GitHub Pages cannot send custom headers). `_headers` is kept for any future host that supports headers.
3. The app refuses to run inside another site's frame (clickjacking protection on GitHub Pages).
4. Two-factor authentication for every maintainer; protect the main branch.
5. Passcode vault on every shared or clinic device; device screen locks.
6. Staff training on consent, initials-only references and locking devices.
7. Grievance and security contact: josh@findphysio.org.
8. Re-review after every change and at least yearly.

## Residual risks
- GitHub Pages cannot send HSTS or frame-ancestors headers; HTTPS is enforced by GitHub and framing is blocked in the app instead.
- A weak passcode can be brute-forced offline from a copied device; the 8-character minimum and slow key derivation reduce but do not remove this.
- Data on an unencrypted device is readable by anyone with access to that browser profile.
- Malware or a compromised browser extension on the device can read data while the app is unlocked.
- Clipboard contents can be read by other apps after Copy.
- Device-only storage means data is lost if the browser storage is cleared; there is no backup by design.
