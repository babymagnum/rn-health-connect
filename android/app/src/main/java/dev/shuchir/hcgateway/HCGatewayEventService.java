package dev.shuchir.hcgateway;

import android.content.Intent;
import android.os.Bundle;
import androidx.annotation.Nullable;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.HeadlessJsTaskService;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.jstasks.HeadlessJsTaskConfig;

public class HCGatewayEventService extends HeadlessJsTaskService {
    @Nullable
    protected HeadlessJsTaskConfig getTaskConfig(Intent intent) {
        WritableMap data = Arguments.createMap();

        data.putString("startService", "true");

        Bundle extras = intent.getExtras();
        return new HeadlessJsTaskConfig(
                "HCGatewayTask",
                extras != null ? Arguments.fromBundle(extras) : data,
                5000,
                true);
    }
}