package com.ibomax.tv.data
import retrofit2.http.Body
import retrofit2.http.POST

interface IboMaxApi {
    @POST("api/device/register")
    suspend fun registerDevice(@Body request: DeviceRegistrationRequest): DeviceBootstrapResponse
    @POST("api/playlists")
    suspend fun getPlaylists(@Body request: DeviceRegistrationRequest): PlaylistListResponse
}
