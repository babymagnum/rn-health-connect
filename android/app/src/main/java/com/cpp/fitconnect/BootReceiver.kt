package com.cpp.fitconnect

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.OutOfQuotaPolicy
import androidx.work.PeriodicWorkRequest
import androidx.work.WorkManager
import com.facebook.react.HeadlessJsTaskService
import java.util.concurrent.TimeUnit

class BootReceiver : BroadcastReceiver() {
    companion object {        
        private const val DEFAULT_INTERVAL = 15 // Default to 15 minutes        
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED) {                        
            val sharedPreferences = context.getSharedPreferences(HCGatewayModule.PREF_NAME, Context.MODE_PRIVATE)
            val interval = sharedPreferences.getInt(HCGatewayModule.INTERVAL_KEY, DEFAULT_INTERVAL)

            val workRequest = PeriodicWorkRequest.Builder(HCGatewayWorker::class.java, interval.toLong(), TimeUnit.MINUTES)
                .setExpedited(OutOfQuotaPolicy.RUN_AS_NON_EXPEDITED_WORK_REQUEST)
                .setInitialDelay(8, TimeUnit.MINUTES)
                .build()

            WorkManager.getInstance(context).enqueueUniquePeriodicWork(HCGatewayModule.WORK_NAME, ExistingPeriodicWorkPolicy.KEEP, workRequest)
            
            HeadlessJsTaskService.acquireWakeLockNow(context)
        }
    }
}
