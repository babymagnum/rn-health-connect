package com.cpp.fitconnect

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.job.JobInfo
import android.app.job.JobScheduler
import android.content.ComponentName
import android.content.Context
import androidx.work.Worker
import androidx.work.WorkerParameters

class HCGatewayWorker(
    val context: Context, workerParams: WorkerParameters
) : Worker(context, workerParams) {

    companion object {
        const val CHANNEL_ID = "HCGateway_ID"
        const val CHANNEL_NAME = "HCGateway_NAME"
        const val CHANNEL_DESCRIPTION = "HCGateway_DESCRIPTION"
        const val SERVICE_JOB_ID = 25000
    }

    override fun doWork(): Result {
        scheduleJobService()
        return Result.success()
    }

    private fun scheduleJobService() {
        val jobScheduler = context.getSystemService(Context.JOB_SCHEDULER_SERVICE) as JobScheduler
        val componentName = ComponentName(context, HCGatewayWorkerService::class.java)
        val jobInfo = JobInfo.Builder(SERVICE_JOB_ID, componentName)
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setPersisted(true)
            .build()
        jobScheduler.schedule(jobInfo)
    }
}
