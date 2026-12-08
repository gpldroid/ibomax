# IBOMax

IBOMax is an IPTV product with a web portal and an Android TV client.

## Repository structure

- `web-portal/` — React + Vite device dashboard and Cloudflare Pages Functions API.
- `android-tv-app/` — Kotlin Android TV application built with Jetpack Compose for TV.
- `.github/workflows/ibomax-android.yml` — automated Android debug APK build.

## Backend and canonical database schema

Supabase project: `wnxpipceyxuefthyxhqy`

The schema is intentionally limited to these columns:

- `devices(device_id, device_key, status)`
- `playlists(device_id, name, m3u_url)`

The public clients call Cloudflare Pages Functions. The Supabase service-role key must remain a Cloudflare secret and must never be placed in Android or browser code.

## Android TV foundation

The first Android phase implements persistent device identity, first-run registration, playlist retrieval, a local Room cache, and the welcome screen for devices without playlists. Media3 dependencies are included for the playback phase.

See `android-tv-app/README.md` for build and implementation details.
