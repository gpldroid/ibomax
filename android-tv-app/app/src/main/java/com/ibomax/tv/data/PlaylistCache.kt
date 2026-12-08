package com.ibomax.tv.data
import androidx.room.*

@Entity(tableName = "playlist_cache", primaryKeys = ["deviceId", "name"])
data class PlaylistCache(val deviceId: String, val name: String, val m3uUrl: String)

@Dao
interface PlaylistDao {
    @Query("SELECT * FROM playlist_cache WHERE deviceId = :deviceId ORDER BY name")
    suspend fun getForDevice(deviceId: String): List<PlaylistCache>
    @Query("DELETE FROM playlist_cache WHERE deviceId = :deviceId")
    suspend fun clearForDevice(deviceId: String)
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(items: List<PlaylistCache>)
}

@Database(entities = [PlaylistCache::class], version = 1, exportSchema = false)
abstract class IboMaxDatabase : RoomDatabase() {
    abstract fun playlistDao(): PlaylistDao
    companion object {
        @Volatile private var INSTANCE: IboMaxDatabase? = null
        fun get(context: android.content.Context): IboMaxDatabase =
            INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext, IboMaxDatabase::class.java, "ibomax-local.db"
                ).build().also { INSTANCE = it }
            }
    }
}
