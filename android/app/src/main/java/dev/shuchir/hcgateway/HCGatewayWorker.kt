package dev.shuchir.hcgateway

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.Context.NOTIFICATION_SERVICE
import android.content.Intent
import android.os.Bundle
import androidx.work.Worker
import androidx.work.WorkerParameters
import android.os.Build;

class HCGatewayWorker(
  val context: Context, workerParams: WorkerParameters,
) : Worker(context, workerParams) {

    companion object {        
        const val CHANNEL_ID = "HCGateway_ID"
        const val CHANNEL_NAME = "HCGateway_NAME"
        const val CHANNEL_DESCRIPTION = "HCGateway_DESCRIPTION"
        const val SERVICE_NOTIFICATION_ID = 12345
    }

    override fun doWork(): Result {    
      val service = Intent(context, HCGatewayWorkerService::class.java)    

      createChannel();

      context.startForegroundService(service)

      return Result.success()
    }

    // create notification to inform user about background task, required for Android 8 and up
    private fun createChannel() {
        // Create the NotificationChannel, but only on API 26+ because
        // the NotificationChannel class is new and not in the support library
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val importance = NotificationManager.IMPORTANCE_DEFAULT
            val channel = NotificationChannel(CHANNEL_ID, CHANNEL_NAME, importance).apply {
                description = CHANNEL_DESCRIPTION
            }
            val notificationManager: NotificationManager =
                applicationContext.getSystemService(NotificationManager::class.java)
            notificationManager.createNotificationChannel(channel)
        }
    }

}