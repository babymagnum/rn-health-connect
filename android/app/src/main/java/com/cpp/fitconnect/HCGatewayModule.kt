package com.cpp.fitconnect

import android.content.Intent
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequest
import androidx.work.WorkManager
import java.util.concurrent.TimeUnit
import android.content.SharedPreferences
import android.content.Context
import android.content.pm.PackageManager
import com.facebook.react.bridge.Promise

class HCGatewayModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        const val REACT_CLASS = "HCGateway"
        const val WORK_NAME = "HCGatewayWork"

        const val PREF_NAME = "HCGatewayPreferences"
        const val INTERVAL_KEY = "WORK_INTERVAL"
    }

    override fun getName(): String {
        return REACT_CLASS
    }

    @ReactMethod
    fun startPeriodicBackgroundWorker(periode: Int) {
        saveInterval(periode)

        val workRequest = PeriodicWorkRequest.Builder(HCGatewayWorker::class.java, periode.toLong(), TimeUnit.MINUTES).build()

        WorkManager.getInstance(reactApplicationContext).enqueueUniquePeriodicWork(WORK_NAME, ExistingPeriodicWorkPolicy.KEEP, workRequest)
    }

    @ReactMethod
    fun cancelPeriodicBackgroundWorker() {
        WorkManager.getInstance(reactApplicationContext).cancelUniqueWork(WORK_NAME)

        // start service with intent data to notify the service to stop
        val stopServiceIntent = Intent(reactApplicationContext, HCGatewayWorkerService::class.java)
        stopServiceIntent.action = "STOP_FOREGROUND_SERVICE"

        // here because the service is started in the background, we can use startService
        // when startService is called, it will trigger the onStartCommand method of the service
        // there we will check for the intent action and if it is STOP_FOREGROUND_SERVICE, we will stop the service
        reactApplicationContext.startService(stopServiceIntent)
    }

    @ReactMethod
    fun isAppInstalled(packageName: String, promise: Promise) {
        try {
            val packageManager = reactApplicationContext.packageManager
            packageManager.getPackageInfo(packageName, 0)
            promise.resolve(true)
        } catch (e: PackageManager.NameNotFoundException) {
            promise.resolve(false)
        } catch (e: Exception) {
            promise.reject("ERROR", "Failed to check app installation: ${e.message}")
        }
    }


    private fun saveInterval(interval: Int) {
        val sharedPreferences: SharedPreferences = reactApplicationContext.getSharedPreferences(
            PREF_NAME,
            Context.MODE_PRIVATE
        )

        sharedPreferences.edit().putInt(INTERVAL_KEY, interval).apply()
    }
}