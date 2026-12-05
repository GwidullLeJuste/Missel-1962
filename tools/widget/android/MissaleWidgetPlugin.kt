// Extension Capacitor « MissaleWidget » (côté app) : garde les 14 jours et met à jour le widget.
package app.missalefidelium

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

@CapacitorPlugin(name = "MissaleWidget")
class MissaleWidgetPlugin : Plugin() {
    @PluginMethod
    fun set(call: PluginCall) {
        val ctx = context
        ctx.getSharedPreferences("missale_widget", 0).edit().putString("jours", call.getString("json") ?: "").apply()
        val m = AppWidgetManager.getInstance(ctx)
        val ids = m.getAppWidgetIds(ComponentName(ctx, MissaleWidgetProvider::class.java))
        MissaleWidgetProvider.majTous(ctx, m, ids)
        call.resolve()
    }
}
