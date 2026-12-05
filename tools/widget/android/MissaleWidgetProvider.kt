// Widget « Missale Fidelium » : fête du jour et couleur liturgique (données données par l'app, voir LISEZ-MOI.md)
package app.missalefidelium

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.widget.RemoteViews
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class MissaleWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(ctx: Context, m: AppWidgetManager, ids: IntArray) = majTous(ctx, m, ids)

    companion object {
        fun majTous(ctx: Context, m: AppWidgetManager, ids: IntArray) {
            val auj = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
            var titre = "Ouvrez Missale Fidelium"; var sous = ""; var hex = "#7a6a4a"
            try {
                val jours = JSONObject(ctx.getSharedPreferences("missale_widget", 0).getString("jours", "{}") ?: "{}").optJSONArray("jours")
                for (i in 0 until (jours?.length() ?: 0)) { val j = jours!!.getJSONObject(i)
                    if (j.getString("d") == auj) { titre = j.getString("t"); hex = j.getString("hex")
                        sous = j.getString("nom") + (if (j.getString("cl").isNotEmpty()) " · " + j.getString("cl") else ""); break } }
            } catch (e: Exception) {}
            val date = SimpleDateFormat("EEEE d MMMM", Locale.FRANCE).format(Date()).replaceFirstChar { it.uppercase() }
            val ouvrir = PendingIntent.getActivity(ctx, 0, ctx.packageManager.getLaunchIntentForPackage(ctx.packageName) ?: Intent(),
                PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
            for (id in ids) {
                val v = RemoteViews(ctx.packageName, R.layout.widget_missale)
                v.setTextViewText(R.id.wg_date, date); v.setTextViewText(R.id.wg_titre, titre); v.setTextViewText(R.id.wg_sous, sous)
                v.setInt(R.id.wg_bande, "setBackgroundColor", Color.parseColor(hex))
                v.setOnClickPendingIntent(R.id.wg_racine, ouvrir)
                m.updateAppWidget(id, v)
            }
        }
    }
}
