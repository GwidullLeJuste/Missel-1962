// Extension Capacitor « MissaleCloud » (Android) : la sauvegarde est écrite dans un fichier de l'app,
// que la sauvegarde automatique d'Android (Auto Backup) envoie dans le Google Drive DE L'UTILISATEUR
// et remet en place quand il réinstalle l'app sur un nouveau téléphone. L'éditeur n'y a jamais accès.
package app.missalefidelium

import android.app.backup.BackupManager
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.io.File

@CapacitorPlugin(name = "MissaleCloud")
class MissaleCloudPlugin : Plugin() {
    private fun f() = File(context.filesDir, "missale-sauvegarde.json")

    @PluginMethod
    fun save(call: PluginCall) {
        val json = call.getString("json") ?: ""
        f().writeText(json)
        BackupManager(context).dataChanged() // demande à Android de sauvegarder bientôt
        call.resolve(JSObject().put("ok", true).put("where", "Google"))
    }

    @PluginMethod
    fun load(call: PluginCall) {
        val x = f()
        call.resolve(JSObject().put("json", if (x.exists()) x.readText() else "").put("where", "Google"))
    }

    @PluginMethod
    fun clear(call: PluginCall) {
        f().delete()
        BackupManager(context).dataChanged()
        call.resolve()
    }
}
