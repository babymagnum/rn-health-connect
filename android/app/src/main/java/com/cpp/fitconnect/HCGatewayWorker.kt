package com.cpp.fitconnect

import android.content.Context
import android.content.Intent
import androidx.work.Worker
import androidx.work.WorkerParameters
import com.facebook.react.HeadlessJsTaskService

class HCGatewayWorker(
    val context: Context, workerParams: WorkerParameters,
) : Worker(context, workerParams) {

    companion object {
        const val CHANNEL_ID = "HCGateway_ID"
        const val CHANNEL_NAME = "HCGateway_NAME"
        const val CHANNEL_DESCRIPTION = "HCGateway_DESCRIPTION"
        const val SERVICE_NOTIFICATION_ID = 2
    }

    override fun doWork(): Result {
        val service = Intent(context, HCGatewayWorkerService::class.java)

        context.startForegroundService(service)
        HeadlessJsTaskService.acquireWakeLockNow(context)

        return Result.success()
    }

}