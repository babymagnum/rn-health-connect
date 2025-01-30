package com.cpp.fitconnect

import android.annotation.SuppressLint
import android.app.job.JobParameters
import android.app.job.JobService
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Intent
import androidx.core.app.NotificationCompat
import com.facebook.react.HeadlessJsTaskService

@SuppressLint("SpecifyJobSchedulerIdRange")
class HCGatewayWorkerService : JobService() {

    override fun onStartJob(params: JobParameters?): Boolean {
        createNotificationChannel()
        startForegroundNotification()

        val serviceIntent = Intent(applicationContext, HCGatewayEventService::class.java)
        applicationContext.startService(serviceIntent)
        HeadlessJsTaskService.acquireWakeLockNow(applicationContext)

        return false  // Job finished immediately, no need to reschedule
    }

    override fun onStopJob(params: JobParameters?): Boolean {
        return true  // Reschedule the job if it's stopped
    }

    private fun createNotificationChannel() {
        val importance = NotificationManager.IMPORTANCE_DEFAULT
        val channel = NotificationChannel(
            HCGatewayWorker.CHANNEL_ID,
            "HEARTBEAT",
            importance
        ).apply {
            description = "CHANNEL DESCRIPTION"
        }
        val notificationManager: NotificationManager = getSystemService(NotificationManager::class.java)
        notificationManager.createNotificationChannel(channel)
    }

    private fun startForegroundNotification() {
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

        val notificationManager = getSystemService(NotificationManager::class.java)
        notificationManager.notify(12345, notification)
    }
}
