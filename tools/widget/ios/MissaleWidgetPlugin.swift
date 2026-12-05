// Extension Capacitor « MissaleWidget » (côté app) : reçoit les 14 jours de l'app et recharge le widget.
import Capacitor
import WidgetKit

@objc(MissaleWidgetPlugin)
public class MissaleWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
  public let identifier = "MissaleWidgetPlugin"
  public let jsName = "MissaleWidget"
  public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise)]
  @objc func set(_ call: CAPPluginCall) {
    UserDefaults(suiteName: "group.app.missalefidelium")?.set(call.getString("json") ?? "", forKey: "jours")
    WidgetCenter.shared.reloadAllTimelines()
    call.resolve()
  }
}
