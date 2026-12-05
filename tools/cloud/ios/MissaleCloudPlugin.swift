// Extension Capacitor « MissaleCloud » (iOS) : sauvegarde automatique dans l'iCloud DE L'UTILISATEUR
// (stockage clé-valeur iCloud, NSUbiquitousKeyValueStore : 1 Mo au plus). L'éditeur n'y a jamais accès.
import Capacitor
import Foundation

@objc(MissaleCloudPlugin)
public class MissaleCloudPlugin: CAPPlugin, CAPBridgedPlugin {
  public let identifier = "MissaleCloudPlugin"
  public let jsName = "MissaleCloud"
  public let pluginMethods: [CAPPluginMethod] = [
    CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise),
    CAPPluginMethod(name: "load", returnType: CAPPluginReturnPromise),
    CAPPluginMethod(name: "clear", returnType: CAPPluginReturnPromise),
  ]
  private let kv = NSUbiquitousKeyValueStore.default
  private let key = "sauvegarde"

  // { json: "…" } → { ok: true, where: "iCloud" } ; refus si plus de 1 Mo (l'app retire alors les plus gros éléments)
  @objc func save(_ call: CAPPluginCall) {
    let json = call.getString("json") ?? ""
    if json.utf8.count > 1_000_000 { call.reject("trop gros"); return }
    kv.set(json, forKey: key)
    kv.synchronize()
    call.resolve(["ok": true, "where": "iCloud"])
  }
  // → { json: "…" } (vide s'il n'y a rien dans iCloud)
  @objc func load(_ call: CAPPluginCall) {
    kv.synchronize()
    call.resolve(["json": kv.string(forKey: key) ?? "", "where": "iCloud"])
  }
  @objc func clear(_ call: CAPPluginCall) {
    kv.removeObject(forKey: key)
    kv.synchronize()
    call.resolve()
  }
}
