package com.ibomax.tv
import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.ibomax.tv.data.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class MainUiState(
    val loading: Boolean = true,
    val deviceId: String = "",
    val deviceKey: String = "",
    val status: String = "",
    val playlists: List<PlaylistDto> = emptyList(),
    val error: String? = null,
)

class MainViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = DeviceRepository(application)
    private val credentialsStore = DeviceCredentialsStore(application)
    private val _state = MutableStateFlow(MainUiState())
    val state: StateFlow<MainUiState> = _state.asStateFlow()
    private var credentials: DeviceCredentials? = null

    init {
        val saved = credentialsStore.getOrCreate()
        credentials = saved
        _state.value = MainUiState(deviceId = saved.deviceId, deviceKey = saved.deviceKey)
        register()
    }

    fun refresh() {
        val saved = credentials ?: return
        viewModelScope.launch {
            _state.value = _state.value.copy(loading = true, error = null)
            try {
                val result = repository.refresh(saved)
                _state.value = _state.value.copy(
                    loading = false, status = result.status, playlists = result.playlists, error = null
                )
            } catch (error: Exception) {
                val cached = runCatching { repository.cachedPlaylists(saved.deviceId) }
                    .getOrDefault(_state.value.playlists)
                _state.value = _state.value.copy(
                    loading = false, playlists = cached,
                    error = error.message ?: "تعذر تحديث البيانات. تحقق من الإنترنت."
                )
            }
        }
    }

    private fun register() {
        val saved = credentials ?: return
        viewModelScope.launch {
            try {
                val result = repository.registerAndLoad()
                _state.value = _state.value.copy(
                    loading = false, status = result.status, playlists = result.playlists, error = null
                )
            } catch (error: Exception) {
                val cached = runCatching { repository.cachedPlaylists(saved.deviceId) }.getOrDefault(emptyList())
                _state.value = _state.value.copy(
                    loading = false, playlists = cached,
                    error = error.message ?: "تعذر تسجيل الجهاز. تحقق من اتصال الإنترنت."
                )
            }
        }
    }
}
