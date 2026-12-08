package com.ibomax.tv.data
import com.google.gson.annotations.SerializedName

data class DeviceRegistrationRequest(
    @SerializedName("device_id") val deviceId: String,
    @SerializedName("device_key") val deviceKey: String,
)
data class DeviceDto(@SerializedName("device_id") val deviceId: String, val status: String)
data class PlaylistDto(
    @SerializedName("device_id") val deviceId: String,
    val name: String,
    @SerializedName("m3u_url") val m3uUrl: String,
)
data class DeviceBootstrapResponse(val device: DeviceDto, val playlists: List<PlaylistDto> = emptyList())
data class PlaylistListResponse(val device: DeviceDto, val playlists: List<PlaylistDto> = emptyList())
