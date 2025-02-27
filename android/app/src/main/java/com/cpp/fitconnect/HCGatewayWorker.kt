package com.cpp.fitconnect

import android.content.Context
import android.content.Intent
import androidx.work.*
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.pm.ServiceInfo
import android.os.Build
import androidx.core.app.NotificationCompat

class HCGatewayWorker(
    val context: Context, workerParams: WorkerParameters,
) : Worker(context, workerParams) {

    companion object {
        const val CHANNEL_ID = "HCGateway_ID"
        const val CHANNEL_NAME = "HCGateway_NAME"
        const val CHANNEL_DESCRIPTION = "HCGateway_DESCRIPTION"
        const val SERVICE_NOTIFICATION_ID = 2
        const val ACTION_CLICK = "com.cpp.fitconnect.ACTION_CLICK"
    }

    override fun doWork(): Result {
        try {
            setForegroundAsync(foregroundInfo)
        } catch (_: Exception) {
            // do something
        }

        val service = Intent(context, HCGatewayWorkerService::class.java)

        // here we use startForegroundService to start the service in the foreground
        // later if we want to stop the service, we will use the intent action to stop the service
        // after calling startForegroundService, we should call startForeground in the onCreate when the firstime service is created
        context.startForegroundService(service)        

        return Result.success()
    }

    override fun getForegroundInfo(): ForegroundInfo {
        return createForegroundInfo()
    }

    private fun createNotificationChannel() {
        // Create the NotificationChannel, but only on API 26+ because
        // the NotificationChannel class is new and not in the support library
        val importance = NotificationManager.IMPORTANCE_DEFAULT
        val channel = NotificationChannel(CHANNEL_ID, CHANNEL_NAME, importance).apply {
            description = CHANNEL_DESCRIPTION
        }
        val notificationManager: NotificationManager =
            context.getSystemService(NotificationManager::class.java)
        notificationManager.createNotificationChannel(channel)
    }

    private fun createForegroundInfo(): ForegroundInfo {
        val notificationManager = context.getSystemService(NotificationManager::class.java)

        // Check if the notification is already displayed
        val activeNotifications = notificationManager.activeNotifications
        val isNotificationAlreadyPresent = activeNotifications.any {
            it.id == SERVICE_NOTIFICATION_ID
        }

        if (isNotificationAlreadyPresent) {
            // If the notification is already present, return without creating a new one

            return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ForegroundInfo(SERVICE_NOTIFICATION_ID, activeNotifications.first { it.id == SERVICE_NOTIFICATION_ID }.notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
            } else {
                ForegroundInfo(SERVICE_NOTIFICATION_ID, activeNotifications.first { it.id == SERVICE_NOTIFICATION_ID }.notification)
            }
        }

        createNotificationChannel()

        val clickIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            action = ACTION_CLICK
        }

        val pendingIntent = PendingIntent.getActivity(
            context,
            0,
            clickIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setContentTitle("FitConnect Service")
            .setContentText("Automatic sync running...")
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .build()

        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ForegroundInfo(SERVICE_NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
        } else {
            ForegroundInfo(SERVICE_NOTIFICATION_ID, notification)
        }
    }

}