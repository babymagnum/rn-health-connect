package com.cpp.fitconnect

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Bundle
import androidx.core.app.NotificationCompat
import com.facebook.react.bridge.WritableMap
import com.facebook.react.HeadlessJsTaskService
import com.facebook.react.bridge.Arguments
import com.facebook.react.jstasks.HeadlessJsTaskConfig

class HCGatewayEventService : HeadlessJsTaskService() {
    override fun getTaskConfig(intent: Intent?): HeadlessJsTaskConfig? {
        val data: WritableMap = Arguments.createMap()
        data.putString("startService", "true")

        val extras: Bundle? = intent?.extras
        return HeadlessJsTaskConfig(
            "HCGatewayTask",
            extras?.let { Arguments.fromBundle(it) } ?: data,
            5000,
            true
        )
    }

    private fun createNotificationChannel() {
        // Create the NotificationChannel, but only on API 26+ because
        // the NotificationChannel class is new and not in the support library
        val importance = NotificationManager.IMPORTANCE_DEFAULT
        val channel = NotificationChannel(HCGatewayWorker.CHANNEL_ID, HCGatewayWorker.CHANNEL_NAME, importance).apply {
            description = HCGatewayWorker.CHANNEL_DESCRIPTION
        }
        val notificationManager: NotificationManager =
            getSystemService(NotificationManager::class.java)
        notificationManager.createNotificationChannel(channel)
    }

    override fun onCreate() {
        super.onCreate()

        createNotificationChannel()

        val notificationIntent = Intent(this, MainActivity::class.java)
        val contentIntent = PendingIntent.getActivity(
            this,
            0,
            notificationIntent,
            PendingIntent.FLAG_CANCEL_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(this, HCGatewayWorker.CHANNEL_ID)
            .setContentTitle("FitConnect Service")
            .setContentText("Automatic sync running...")
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentIntent(contentIntent)
            .setOngoing(true)
            .build()

        // here we use startForeground to show the notification in the foreground
        // this is mandatory for android level >= 26

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                startForeground(HCGatewayWorker.SERVICE_NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC)
            } else {
                startForeground(HCGatewayWorker.SERVICE_NOTIFICATION_ID, notification)
            }
        } catch (e: Exception) {
            // do something
        }
    }
}
