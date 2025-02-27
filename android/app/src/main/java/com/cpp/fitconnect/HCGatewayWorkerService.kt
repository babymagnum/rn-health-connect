package com.cpp.fitconnect

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.facebook.react.HeadlessJsTaskService

class HCGatewayWorkerService : Service() {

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

    override fun onBind(intent: Intent?): IBinder? {
        return null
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

    override fun onDestroy() {
        super.onDestroy()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == "STOP_FOREGROUND_SERVICE") {
            // Stop the foreground service and dismiss the notification
            stopForeground(STOP_FOREGROUND_REMOVE)
            stopSelf()
            return START_NOT_STICKY
        }

        val serviceIntent = Intent(applicationContext, HCGatewayEventService::class.java)
        applicationContext.startService(serviceIntent)
        HeadlessJsTaskService.acquireWakeLockNow(applicationContext)

        return START_STICKY
    }
}