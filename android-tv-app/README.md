# IBOMax Android TV

Android TV client built with Kotlin and Jetpack Compose for TV.

## Part 1: Splash and device registration

- Generates a persistent Device ID in XX:XX:XX:XX:XX:XX format.
- Generates a persistent six-digit Device Key.
- Stores both values in private app SharedPreferences.
- Registers through POST /api/device/register on the Cloudflare Pages API.
- Loads linked playlists through POST /api/playlists.
- Shows device credentials and portal instructions when no playlist exists.
- Includes a remote-friendly refresh button and a Room playlist cache.

## Canonical Supabase schema

Only these columns are used:
- devices(device_id, device_key, status)
- playlists(device_id, name, m3u_url)

The Android APK does not contain the Supabase service-role key. It calls Cloudflare Pages Functions.

## Build

Requires JDK 17 and Android SDK platform 36.

```bash
cd android-tv-app
gradle :app:assembleDebug
```

GitHub Actions builds app-debug.apk when this directory changes on main.


## CI verification

The build workflow validates this module with JDK 17, Gradle 8.13, and Android SDK 36.
