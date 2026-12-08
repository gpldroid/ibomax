package com.ibomax.tv.data
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory

object ApiClient {
    private const val BASE_URL = "https://ibomax-web-portal.pages.dev/"
    val api: IboMaxApi by lazy {
        Retrofit.Builder().baseUrl(BASE_URL)
            .addConverterFactory(GsonConverterFactory.create())
            .build().create(IboMaxApi::class.java)
    }
}
