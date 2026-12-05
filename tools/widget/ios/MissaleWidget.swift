// Widget « Missale Fidelium » : fête du jour et couleur liturgique (données données par l'app, voir LISEZ-MOI.md)
import WidgetKit
import SwiftUI

let GROUPE = "group.app.missalefidelium"   // même App Group que l'app

struct Jour: Codable { let d: String; let t: String; let c: String; let hex: String; let cl: String; let nom: String }
struct Donnees: Codable { let v: Int; let jours: [Jour] }

struct Entree: TimelineEntry { let date: Date; let jour: Jour? }

func lireJours() -> [Jour] {
  guard let s = UserDefaults(suiteName: GROUPE)?.string(forKey: "jours"), let data = s.data(using: .utf8),
        let d = try? JSONDecoder().decode(Donnees.self, from: data) else { return [] }
  return d.jours
}
func cle(_ d: Date) -> String { let f = DateFormatter(); f.dateFormat = "yyyy-MM-dd"; f.locale = Locale(identifier: "en_US_POSIX"); return f.string(from: d) }

struct Fournisseur: TimelineProvider {
  func placeholder(in context: Context) -> Entree { Entree(date: Date(), jour: Jour(d: "", t: "Fête du jour", c: "blanc", hex: "#efe4c8", cl: "", nom: "Blanc")) }
  func getSnapshot(in context: Context, completion: @escaping (Entree) -> Void) { completion(Entree(date: Date(), jour: lireJours().first { $0.d == cle(Date()) })) }
  func getTimeline(in context: Context, completion: @escaping (Timeline<Entree>) -> Void) {
    // une entrée par jour, à minuit, pour les jours connus
    let cal = Calendar.current, jours = lireJours(); var e: [Entree] = []
    for k in 0..<14 { let date = cal.startOfDay(for: cal.date(byAdding: .day, value: k, to: Date())!)
      if let j = jours.first(where: { $0.d == cle(date) }) { e.append(Entree(date: k == 0 ? Date() : date, jour: j)) } }
    if e.isEmpty { e = [Entree(date: Date(), jour: nil)] }
    completion(Timeline(entries: e, policy: .atEnd))
  }
}

extension Color { init(hex: String) { var v: UInt64 = 0; Scanner(string: hex.replacingOccurrences(of: "#", with: "")).scanHexInt64(&v)
  self.init(red: Double((v >> 16) & 255) / 255, green: Double((v >> 8) & 255) / 255, blue: Double(v & 255) / 255) } }

struct Vue: View {
  let e: Entree
  var body: some View {
    HStack(spacing: 10) {
      RoundedRectangle(cornerRadius: 3).fill(Color(hex: e.jour?.hex ?? "#7a6a4a")).frame(width: 6)
      VStack(alignment: .leading, spacing: 4) {
        Text(e.date, format: .dateTime.weekday(.wide).day().month(.wide)).font(.caption).foregroundStyle(.secondary)
        Text(e.jour?.t ?? "Ouvrez Missale Fidelium").font(.system(.headline, design: .serif)).lineLimit(3)
        if let j = e.jour { Text(j.nom + (j.cl.isEmpty ? "" : " · " + j.cl)).font(.caption2).foregroundStyle(.secondary) }
      }
      Spacer(minLength: 0)
    }.padding(2)
  }
}

@main
struct MissaleWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "MissaleWidget", provider: Fournisseur()) { e in
      if #available(iOS 17.0, *) { Vue(e: e).containerBackground(.background, for: .widget) } else { Vue(e: e).padding() }
    }
    .configurationDisplayName("Fête du jour")
    .description("La fête du jour et sa couleur liturgique.")
    .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
  }
}
