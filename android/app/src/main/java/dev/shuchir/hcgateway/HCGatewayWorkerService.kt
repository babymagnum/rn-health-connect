package dev.shuchir.hcgateway

import android.app.*
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Handler
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.facebook.react.HeadlessJsTaskService

class HCGatewayWorkerService : Service() {    
    
    private fun createNotificationChannel() {
        // Create the NotificationChannel, but only on API 26+ because
        // the NotificationChannel class is new and not in the support library
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val importance = NotificationManager.IMPORTANCE_DEFAULT
            val channel = NotificationChannel(HCGatewayWorker.CHANNEL_ID, "HEARTBEAT", importance).apply {
                description = "CHANNEL DESCRIPTION"
            }
            val notificationManager: NotificationManager =
                getSystemService(NotificationManager::class.java)
            notificationManager.createNotificationChannel(channel)
        }
    }

    override fun onBind(intent: Intent?): IBinder? {
        return null
    }

    override fun onCreate() {
        super.onCreate()
    }

    override fun onDestroy() {
        super.onDestroy()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {           
        if (intent?.action == "STOP_FOREGROUND_SERVICE") {
            // Stop the foreground service and dismiss the notification
            stopForeground(true)
            stopSelf()
            return START_NOT_STICKY
        }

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

        startForeground(HCGatewayWorker.SERVICE_NOTIFICATION_ID, notification)

        val serviceIntent = Intent(applicationContext, HCGatewayEventService::class.java)
        applicationContext.startService(serviceIntent)
        HeadlessJsTaskService.acquireWakeLockNow(applicationContext)

        return START_STICKY
    }
}
