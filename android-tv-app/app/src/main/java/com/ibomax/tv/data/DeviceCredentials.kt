package com.ibomax.tv.data
import android.content.Context
import android.content.SharedPreferences
import java.security.SecureRandom
import java.util.Locale

data class DeviceCredentials(val deviceId: String, val deviceKey: String)

class DeviceCredentialsStore(context: Context) {
    private val prefs: SharedPreferences =
        context.getSharedPreferences("ibomax_device", Context.MODE_PRIVATE)

    @Synchronized
    fun getOrCreate(): DeviceCredentials {
        val savedId = prefs.getString("device_id", null)
        val savedKey = prefs.getString("device_key", null)
        if (!savedId.isNullOrBlank() && !savedKey.isNullOrBlank()) {
            return DeviceCredentials(savedId, savedKey)
        }
        val random = SecureRandom()
        val bytes = ByteArray(6).also(random::nextBytes)
        val id = bytes.joinToString(":") {
            String.format(Locale.US, "%02X", it.toInt() and 0xFF)
        }
        val key = (random.nextInt(900_000) + 100_000).toString()
        prefs.edit().putString("device_id", id).putString("device_key", key).commit()
        return DeviceCredentials(id, key)
    }
}
