package com.cpp.fitconnect

import android.content.Intent
import android.os.Bundle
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
}
