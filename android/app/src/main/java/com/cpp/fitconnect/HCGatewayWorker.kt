package com.cpp.fitconnect

import android.content.Context
import android.content.Intent
import androidx.work.Worker
import androidx.work.WorkerParameters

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

        // here we use startForegroundService to start the service in the foreground
        // later if we want to stop the service, we will use the intent action to stop the service
        // after calling startForegroundService, we should call startForeground in the onCreate when the firstime service is created
        context.startForegroundService(service)        

        return Result.success()
    }

}