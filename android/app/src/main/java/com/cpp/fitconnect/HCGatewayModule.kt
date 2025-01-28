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

        // Send a broadcast to stop the foreground service
        val stopServiceIntent = Intent(reactApplicationContext, HCGatewayWorkerService::class.java)
        stopServiceIntent.action = "STOP_FOREGROUND_SERVICE"
        reactApplicationContext.startService(stopServiceIntent)
    }
    
    @ReactMethod    
    fun isHealthConnectAppInstalled(): Boolean {
        return try {
            val packageInfo = reactApplicationContext.packageManager.getPackageInfo("com.google.android.apps.healthdata", 0)
            packageInfo != null
        } catch (e: PackageManager.NameNotFoundException) {
            false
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
