package com.ibomax.tv.data
import android.content.Context

class DeviceRepository(context: Context) {
    private val credentialsStore = DeviceCredentialsStore(context)
    private val database = IboMaxDatabase.get(context)
    private val api = ApiClient.api

    suspend fun registerAndLoad(): RegistrationResult {
        val credentials = credentialsStore.getOrCreate()
        val request = DeviceRegistrationRequest(credentials.deviceId, credentials.deviceKey)
        val bootstrap = api.registerDevice(request)
        cache(credentials.deviceId, bootstrap.playlists)
        return RegistrationResult(credentials, bootstrap.device.status, bootstrap.playlists)
    }
    suspend fun refresh(credentials: DeviceCredentials): RegistrationResult {
        val request = DeviceRegistrationRequest(credentials.deviceId, credentials.deviceKey)
        val result = api.getPlaylists(request)
        cache(credentials.deviceId, result.playlists)
        return RegistrationResult(credentials, result.device.status, result.playlists)
    }
    suspend fun cachedPlaylists(deviceId: String): List<PlaylistDto> =
        database.playlistDao().getForDevice(deviceId).map { PlaylistDto(it.deviceId, it.name, it.m3uUrl) }

    private suspend fun cache(deviceId: String, playlists: List<PlaylistDto>) {
        val dao = database.playlistDao()
        dao.clearForDevice(deviceId)
        dao.insertAll(playlists.map { PlaylistCache(it.deviceId, it.name, it.m3uUrl) })
    }
}
data class RegistrationResult(
    val credentials: DeviceCredentials, val status: String, val playlists: List<PlaylistDto>
)
