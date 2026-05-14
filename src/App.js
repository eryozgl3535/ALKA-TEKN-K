import { useState, useEffect } from "react";
const FIRMA = { ad: "ALKA TEKNİK", sahip: "Volkan Gülcemal", telefon: "0553 371 39 35", adres: "Çeşme / İzmir" };
const boslukVeri = { musteriler: [], gorevler: [] };
const bugun = () => new Date().toISOString().split("T")[0];
const tarihFormat = (t) => t ? new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) : "—";
const paraFormat = (n) => `₺${Number(n || 0).toLocaleString("tr-TR")}`;
const SEKTOR = { tesisat: { label: "🔧 Tesisat", renk: "#3b9eff" }, havuz: { label: "🏊 Havuz", renk: "#00d4a0" }, mekanik: { label: "🔩 Mekanik", renk: "#f59e0b" } };
const IS_DURUM = { "bekliyor": { label: "Bekliyor", renk: "#f59e0b" }, "devam ediyor": { label: "Devam Ediyor", renk: "#3b9eff" }, "tamamlandı": { label: "Tamamlandı", renk: "#00d4a0" }, "iptal": { label: "İptal", renk: "#ef4444" } };
const ODEME = { "bekliyor": { label: "Ödeme Bekliyor", renk: "#f59e0b" }, "kısmi": { label: "Kısmi Ödeme", renk: "#3b9eff" }, "alındı": { label: "Ödeme Alındı", renk: "#00d4a0" } };

const pdfAc = (html) => { const w = window.open("","_blank"); w.document.write(html); w.document.close(); setTimeout(() => w.print(), 600); };

const teklifHTML = (musteri, is) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Teklif</title>
<style>body{font-family:Arial,sans-serif;padding:40px;color:#222;max-width:800px;margin:0 auto}
.header{display:flex;justify-content:space-between;padding-bottom:20px;border-bottom:3px solid #1a3a5c;margin-bottom:30px}
.firma-ad{font-size:26px;font-weight:800;color:#1a3a5c;letter-spacing:2px}
.baslik{font-size:22px;font-weight:700;color:#1a3a5c;text-align:right}
.bilgi{background:#f8f9fa;padding:16px;border-radius:8px;margin-bottom:24px}
table{width:100%;border-collapse:collapse;margin:16px 0}
th{background:#1a3a5c;color:white;padding:10px 14px;text-align:left;font-size:13px}
td{padding:10px 14px;border-bottom:1px solid #eee;font-size:13px}
.toplam{background:#e8f4fd;font-weight:700;font-size:15px}
.footer{margin-top:40px;padding-top:16px;border-top:1px solid #ddd;color:#888;font-size:11px;text-align:center}
@media print{body{padding:20px}}</style></head><body>
<div class="header">
  <div><div class="firma-ad">ALKA TEKNİK</div><div style="color:#666;margin-top:4px">Volkan Gülcemal</div><div style="color:#666">0553 371 39 35</div><div style="color:#666">Çeşme / İzmir</div></div>
  <div style="text-align:right"><div class="baslik">TEKLİF</div><div style="color:#666;margin-top:6px">No: ALK-${String(Date.now()).slice(-5)}</div><div style="color:#666">Tarih: ${new Date().toLocaleDateString("tr-TR")}</div><div style="color:#666">Geçerlilik: 30 gün</div></div>
</div>
<div class="bilgi"><div style="font-size:11px;color:#888;margin-bottom:6px;font-weight:600">MÜŞTERİ</div>
<div style="font-size:17px;font-weight:700">${musteri.ad}</div>
<div style="color:#666;margin-top:2px">${musteri.telefon || ""}</div>
<div style="color:#666">${musteri.adres || ""}</div></div>
<div style="font-size:15px;font-weight:700;margin-bottom:12px">📋 ${is.baslik}</div>
${is.notlar ? `<div style="background:#fff3cd;padding:10px 14px;border-radius:6px;margin-bottom:16px;font-size:13px;color:#856404">📝 ${is.notlar}</div>` : ""}
<table><thead><tr><th>Açıklama</th><th style="text-align:right">Tutar</th></tr></thead>
<tbody><tr><td>${is.baslik}</td><td style="text-align:right;font-weight:600">${paraFormat(is.toplam)}</td></tr>
<tr class="toplam"><td style="text-align:right;padding:12px 14px">GENEL TOPLAM</td><td style="text-align:right;padding:12px 14px;font-size:18px;color:#1a3a5c">${paraFormat(is.toplam)}</td></tr>
</tbody></table>
<div style="margin-top:20px;padding:12px 16px;background:#f0f7ff;border-radius:8px;font-size:13px;color:#1a3a5c">
  <strong>Ödeme Bilgileri:</strong> Teklif kabul edildiğinde tarafımızla iletişime geçiniz.<br>Tel: 0553 371 39 35
</div>
<div class="footer">Bu teklif ${new Date().toLocaleDateString("tr-TR")} tarihinde hazırlanmış olup 30 gün geçerlidir.<br>ALKA TEKNİK — Volkan Gülcemal — 0553 371 39 35 — Çeşme / İzmir</div>
</body></html>`;

const faturaHTML = (musteri, is) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Fatura</title>
<style>body{font-family:Arial,sans-serif;padding:40px;color:#222;max-width:800px;margin:0 auto}
.header{display:flex;justify-content:space-between;padding-bottom:20px;border-bottom:3px solid #00b894;margin-bottom:30px}
.firma-ad{font-size:26px;font-weight:800;color:#1a3a5c;letter-spacing:2px}
.baslik{font-size:22px;font-weight:700;color:#00b894;text-align:right}
.bilgi{background:#f8f9fa;padding:16px;border-radius:8px;margin-bottom:24px}
table{width:100%;border-collapse:collapse;margin:16px 0}
th{background:#1a3a5c;color:white;padding:10px 14px;text-align:left;font-size:13px}
td{padding:10px 14px;border-bottom:1px solid #eee;font-size:13px}
.toplam{background:#d4edda;font-weight:700;font-size:15px}
.odendi{display:inline-block;background:#d4edda;color:#155724;padding:6px 16px;border-radius:20px;font-weight:700;font-size:13px;margin-top:12px}
.footer{margin-top:40px;padding-top:16px;border-top:1px solid #ddd;color:#888;font-size:11px;text-align:center}
@media print{body{padding:20px}}</style></head><body>
<div class="header">
  <div><div class="firma-ad">ALKA TEKNİK</div><div style="color:#666;margin-top:4px">Volkan Gülcemal</div><div style="color:#666">0553 371 39 35</div><div style="color:#666">Çeşme / İzmir</div></div>
  <div style="text-align:right"><div class="baslik">FATURA</div><div style="color:#666;margin-top:6px">No: FAT-${String(Date.now()).slice(-5)}</div><div style="color:#666">Tarih: ${new Date().toLocaleDateString("tr-TR")}</div></div>
</div>
<div class="bilgi"><div style="font-size:11px;color:#888;margin-bottom:6px;font-weight:600">MÜŞTERİ</div>
<div style="font-size:17px;font-weight:700">${musteri.ad}</div>
<div style="color:#666;margin-top:2px">${musteri.telefon || ""}</div>
<div style="color:#666">${musteri.adres || ""}</div></div>
<div style="font-size:15px;font-weight:700;margin-bottom:12px">🔧 ${is.baslik}</div>
<table><thead><tr><th>Hizmet / İş Tanımı</th><th style="text-align:right">Tutar</th></tr></thead>
<tbody><tr><td>${is.baslik}${is.notlar ? `<br><span style="font-size:12px;color:#888">${is.notlar}</span>` : ""}</td><td style="text-align:right;font-weight:600">${paraFormat(is.toplam)}</td></tr>
<tr class="toplam"><td style="text-align:right;padding:12px 14px">TOPLAM TUTAR</td><td style="text-align:right;padding:12px 14px;font-size:18px;color:#00b894">${paraFormat(is.toplam)}</td></tr>
</tbody></table>
<div><span class="odendi">✅ ÖDEME ALINDI</span></div>
<div style="margin-top:20px;padding:12px 16px;background:#d4edda;border-radius:8px;font-size:13px;color:#155724">
  Hizmetimizi tercih ettiğiniz için teşekkür ederiz. İyi günler dileriz.<br><strong>ALKA TEKNİK — Volkan Gülcemal</strong>
</div>
<div class="footer">ALKA TEKNİK — Volkan Gülcemal — 0553 371 39 35 — Çeşme / İzmir</div>
</body></html>`;

export default function App() {
  const [veri, setVeri] = useState(() => { try { const s = localStorage.getItem("alkateknik"); return s ? JSON.parse(s) : boslukVeri; } catch { return boslukVeri; } });
  const [ekran, setEkran] = useState("dashboard");
  const [seciliMusteri, setSeciliMusteri] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [arama, setArama] = useState("");
  useEffect(() => { localStorage.setItem("alkateknik", JSON.stringify(veri)); }, [veri]);
  const kaydet = (y) => setVeri(y);
  const stats = {
    aktifMusteri: veri.musteriler.filter(m => m.durum === "aktif").length,
    devamEdenIs: veri.musteriler.flatMap(m => m.isler).filter(i => i.durum === "devam ediyor").length,
    toplamGelir: veri.musteriler.flatMap(m => m.isler).filter(i => i.odeme === "alındı").reduce((a, b) => a + Number(b.toplam || 0), 0),
    bekleyenOdeme: veri.musteriler.flatMap(m => m.isler).filter(i => i.odeme === "bekliyor" && i.durum === "tamamlandı").reduce((a, b) => a + Number(b.toplam || 0), 0),
    bekleyenGorev: veri.gorevler.filter(g => g.durum === "bekliyor").length,
  };
  const musteriEkle = () => { if (!form.ad) return; kaydet({ ...veri, musteriler: [...veri.musteriler, { id: Date.now(), ad: form.ad, telefon: form.telefon || "", adres: form.adres || "", sektor: form.sektor || "tesisat", durum: "aktif", notlar: form.notlar || "", isler: [] }] }); setModal(null); setForm({}); };
  const musteriSil = (id) => { if (!window.confirm("Müşteriyi silmek istiyor musunuz?")) return; kaydet({ ...veri, musteriler: veri.musteriler.filter(m => m.id !== id) }); if (seciliMusteri?.id === id) setSeciliMusteri(null); };
  const isEkle = () => { if (!form.baslik) return; const y = { id: Date.now(), baslik: form.baslik, baslangic: form.baslangic || bugun(), bitis: form.bitis || "", durum: "bekliyor", toplam: Number(form.toplam) || 0, odeme: "bekliyor", notlar: form.notlar || "" }; const g = veri.musteriler.map(m => m.id === seciliMusteri.id ? { ...m, isler: [...m.isler, y] } : m); kaydet({ ...veri, musteriler: g }); setSeciliMusteri({ ...seciliMusteri, isler: [...seciliMusteri.isler, y] }); setModal(null); setForm({}); };
  const isSil = (mid, iid) => { if (!window.confirm("İşi silmek istiyor musunuz?")) return; const g = veri.musteriler.map(m => m.id === mid ? { ...m, isler: m.isler.filter(i => i.id !== iid) } : m); kaydet({ ...veri, musteriler: g }); setSeciliMusteri({ ...seciliMusteri, isler: seciliMusteri.isler.filter(i => i.id !== iid) }); };
  const gorevEkle = () => { if (!form.metin) return; kaydet({ ...veri, gorevler: [...veri.gorevler, { id: Date.now(), metin: form.metin, musteri: form.musteri || "", tarih: form.tarih || bugun(), durum: "bekliyor", oncelik: form.oncelik || "normal" }] }); setModal(null); setForm({}); };
  const gorevTamamla = (id) => kaydet({ ...veri, gorevler: veri.gorevler.map(g => g.id === id ? { ...g, durum: "tamamlandı" } : g) });
  const gorevSil = (id) => { if (!window.confirm("Görevi silmek istiyor musunuz?")) return; kaydet({ ...veri, gorevler: veri.gorevler.filter(g => g.id !== id) }); };
  const isDurumGuncelle = (mid, iid, alan, deger) => { const g = veri.musteriler.map(m => m.id === mid ? { ...m, isler: m.isler.map(i => i.id === iid ? { ...i, [alan]: deger } : i) } : m); kaydet({ ...veri, musteriler: g }); if (seciliMusteri?.id === mid) setSeciliMusteri({ ...seciliMusteri, isler: seciliMusteri.isler.map(i => i.id === iid ? { ...i, [alan]: deger } : i) }); };
  const filtreliMusteriler = veri.musteriler.filter(m => m.ad.toLowerCase().includes(arama.toLowerCase()) || m.telefon?.includes(arama));
  const s = {
    app: { fontFamily: "'Outfit','Segoe UI',sans-serif", background: "#f4f6fa", minHeight: "100vh", color: "#1a2540" },
    sidebar: { width: 220, background: "#0f1e35", color: "white", display: "flex", flexDirection: "column", minHeight: "100vh", position: "fixed", left: 0, top: 0 },
    main: { marginLeft: 220, padding: "28px 32px" },
    card: { background: "white", borderRadius: 14, padding: "20px 24px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
    btn: { background: "#1a3a5c", color: "white", border: "none", padding: "9px 18px", borderRadius: 9, cursor: "pointer", fontFamily: "inherit", fontWeight: 600, fontSize: 13 },
    btnG: { background: "#00b894", color: "white", border: "none", padding: "9px 18px", borderRadius: 9, cursor: "pointer", fontFamily: "inherit", fontWeight: 600, fontSize: 13 },
    btnR: { background: "#ef4444", color: "white", border: "none", padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontWeight: 600, fontSize: 12 },
    btnO: { background: "#f59e0b", color: "white", border: "none", padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontWeight: 600, fontSize: 12 },
    btnX: { background: "transparent", border: "1.5px solid #dde3ef", color: "#4a5a7a", padding: "8px 16px", borderRadius: 9, cursor: "pointer", fontFamily: "inherit", fontSize: 13 },
    input: { width: "100%", border: "1.5px solid #dde3ef", borderRadius: 9, padding: "10px 13px", fontFamily: "inherit", fontSize: 14, color: "#1a2540", outline: "none", boxSizing: "border-box" },
    label: { fontSize: 12, color: "#6677aa", fontWeight: 600, marginBottom: 5, display: "block" },
    tag: { display: "inline-block", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700 },
    overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" },
    modal: { background: "white", borderRadius: 16, padding: "28px", width: 460, maxWidth: "90vw", maxHeight: "85vh", overflowY: "auto" },
  };
  const Nav = ({ id, icon, label }) => <div onClick={() => { setEkran(id); setSeciliMusteri(null); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 18px", cursor: "pointer", borderRadius: 10, margin: "2px 10px", fontSize: 14, fontWeight: 500, color: ekran === id ? "#3b9eff" : "#8899bb", background: ekran === id ? "rgba(59,158,255,0.15)" : "transparent" }}><span>{icon}</span><span>{label}</span></div>;
  return (
    <div style={s.app}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap');*{box-sizing:border-box;margin:0;padding:0}input:focus,select:focus,textarea:focus{border-color:#1a3a5c!important}.mrow:hover{background:#f0f5ff!important}`}</style>
      <div style={s.sidebar}>
        <div style={{ padding: "24px 18px 16px" }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: "white", letterSpacing: 1 }}>ALKA TEKNİK</div>
          <div style={{ fontSize: 11, color: "#4a6a8a", marginTop: 2 }}>{FIRMA.sahip}</div>
        </div>
        <Nav id="dashboard" icon="📊" label="Dashboard" />
        <Nav id="musteriler" icon="👥" label="Müşteriler" />
        <Nav id="isler" icon="🔧" label="İşler" />
        <Nav id="gorevler" icon={`📋${stats.bekleyenGorev > 0 ? ` (${stats.bekleyenGorev})` : ""}`} label="Görevler" />
        <Nav id="odemeler" icon="💰" label="Ödemeler" />
        <div style={{ flex: 1 }} />
        <div style={{ padding: "14px 18px", borderTop: "1px solid #1a2d47", fontSize: 11, color: "#4a6a8a" }}>
          <div>{FIRMA.telefon}</div><div>{FIRMA.adres}</div>
        </div>
      </div>
      <div style={s.main}>
        {ekran === "dashboard" && (
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Dashboard</h1>
            <p style={{ color: "#6677aa", marginBottom: 24, fontSize: 13 }}>Hoş geldiniz, {FIRMA.sahip} 👋</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 14, marginBottom: 24 }}>
              {[{ l: "Aktif Müşteri", v: stats.aktifMusteri, i: "👥", c: "#3b9eff" }, { l: "Devam Eden İş", v: stats.devamEdenIs, i: "⚙️", c: "#f59e0b" }, { l: "Toplam Gelir", v: paraFormat(stats.toplamGelir), i: "💰", c: "#00b894" }, { l: "Bekleyen Ödeme", v: paraFormat(stats.bekleyenOdeme), i: "⏳", c: "#ef4444" }, { l: "Bekleyen Görev", v: stats.bekleyenGorev, i: "📋", c: "#8b5cf6" }].map(st => (
                <div key={st.l} style={{ ...s.card, borderLeft: `4px solid ${st.c}` }}>
                  <div style={{ fontSize: 20 }}>{st.i}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: st.c, margin: "4px 0 2px" }}>{st.v}</div>
                  <div style={{ fontSize: 11, color: "#8899bb" }}>{st.l}</div>
                </div>
              ))}
            </div>
            <div style={s.card}>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>📋 Devam Eden İşler</h3>
              {veri.musteriler.flatMap(m => m.isler.filter(i => i.durum === "devam ediyor").map(i => ({ ...i, musteriAd: m.ad }))).map(i => (
                <div key={i.id} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid #f4f6fa" }}>
                  <div><div style={{ fontWeight: 600 }}>{i.baslik}</div><div style={{ fontSize: 12, color: "#8899bb" }}>{i.musteriAd} • {tarihFormat(i.bitis)}</div></div>
                  <span style={{ ...s.tag, background: "#d1fae5", color: "#065f46" }}>{paraFormat(i.toplam)}</span>
                </div>
              ))}
              {veri.musteriler.flatMap(m => m.isler.filter(i => i.durum === "devam ediyor")).length === 0 && <div style={{ color: "#8899bb", fontSize: 13 }}>Devam eden iş yok</div>}
            </div>
          </div>
        )}
        {ekran === "musteriler" && !seciliMusteri && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h1 style={{ fontSize: 22, fontWeight: 800 }}>Müşteriler</h1>
              <button style={s.btn} onClick={() => { setForm({}); setModal("musteri"); }}>+ Müşteri Ekle</button>
            </div>
            <input style={{ ...s.input, marginBottom: 14 }} placeholder="🔍 Müşteri ara..." value={arama} onChange={e => setArama(e.target.value)} />
            <div style={s.card}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead><tr style={{ borderBottom: "2px solid #f0f3fa" }}>{["Müşteri", "Telefon", "Adres", "Sektör", "İşlemler"].map(h => <th key={h} style={{ padding: "9px 13px", textAlign: "left", fontSize: 12, color: "#8899bb", fontWeight: 600 }}>{h}</th>)}</tr></thead>
                <tbody>{filtreliMusteriler.map(m => (
                  <tr key={m.id} className="mrow" style={{ borderBottom: "1px solid #f4f6fa", cursor: "pointer" }}>
                    <td style={{ padding: "11px 13px", fontWeight: 600 }} onClick={() => setSeciliMusteri(m)}>{m.ad}</td>
                    <td style={{ padding: "11px 13px", color: "#6677aa", fontSize: 13 }} onClick={() => setSeciliMusteri(m)}>{m.telefon}</td>
                    <td style={{ padding: "11px 13px", color: "#6677aa", fontSize: 13 }} onClick={() => setSeciliMusteri(m)}>{m.adres}</td>
                    <td style={{ padding: "11px 13px" }} onClick={() => setSeciliMusteri(m)}><span style={{ ...s.tag, background: `${SEKTOR[m.sektor]?.renk}22`, color: SEKTOR[m.sektor]?.renk }}>{SEKTOR[m.sektor]?.label}</span></td>
                    <td style={{ padding: "11px 13px", display: "flex", gap: 6 }}>
                      <button style={{ ...s.btn, fontSize: 12, padding: "6px 12px" }} onClick={() => setSeciliMusteri(m)}>Detay →</button>
                      <button style={s.btnR} onClick={() => musteriSil(m.id)}>Sil</button>
                    </td>
                  </tr>
                ))}</tbody>
              </table>
              {filtreliMusteriler.length === 0 && <div style={{ color: "#8899bb", textAlign: "center", padding: 30, fontSize: 13 }}>Müşteri bulunamadı</div>}
            </div>
          </div>
        )}
        {ekran === "musteriler" && seciliMusteri && (
          <div>
            <button style={{ ...s.btnX, marginBottom: 18 }} onClick={() => setSeciliMusteri(null)}>← Müşteri Listesi</button>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 800 }}>{seciliMusteri.ad}</h1>
                <div style={{ color: "#6677aa", fontSize: 13, marginTop: 3 }}>📞 {seciliMusteri.telefon} • 📍 {seciliMusteri.adres}</div>
                {seciliMusteri.notlar && <div style={{ marginTop: 8, fontSize: 13, color: "#8899bb", background: "#f4f6fa", padding: "7px 12px", borderRadius: 8 }}>📝 {seciliMusteri.notlar}</div>}
              </div>
              <button style={s.btn} onClick={() => { setForm({}); setModal("is"); }}>+ Yeni İş Ekle</button>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {seciliMusteri.isler.map(is => (
                <div key={is.id} style={s.card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15, fontWeight: 700 }}>{is.baslik}</div>
                      <div style={{ fontSize: 12, color: "#8899bb", marginTop: 3 }}>📅 {tarihFormat(is.baslangic)} → {tarihFormat(is.bitis)}</div>
                      {is.notlar && <div style={{ fontSize: 12, color: "#8899bb", marginTop: 3 }}>📝 {is.notlar}</div>}
                      <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                        <select style={{ ...s.input, width: "auto", fontSize: 12, padding: "4px 8px" }} value={is.durum} onChange={e => isDurumGuncelle(seciliMusteri.id, is.id, "durum", e.target.value)}>
                          {Object.entries(IS_DURUM).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                        </select>
                        <select style={{ ...s.input, width: "auto", fontSize: 12, padding: "4px 8px" }} value={is.odeme} onChange={e => isDurumGuncelle(seciliMusteri.id, is.id, "odeme", e.target.value)}>
                          {Object.entries(ODEME).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                        </select>
                      </div>
                    </div>
                    <div style={{ textAlign: "right", marginLeft: 16 }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: "#00b894" }}>{paraFormat(is.toplam)}</div>
                      <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
                        <button style={s.btnO} onClick={() => pdfAc(teklifHTML(seciliMusteri, is))}>📄 Teklif</button>
                        <button style={s.btnG} onClick={() => pdfAc(faturaHTML(seciliMusteri, is))}>🧾 Fatura</button>
                        <button style={s.btnR} onClick={() => isSil(seciliMusteri.id, is.id)}>Sil</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {seciliMusteri.isler.length === 0 && <div style={{ ...s.card, color: "#8899bb", textAlign: "center", padding: 40 }}>Henüz iş kaydı yok</div>}
            </div>
          </div>
        )}
        {ekran === "isler" && (
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 20 }}>Tüm İşler</h1>
            <div style={s.card}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead><tr style={{ borderBottom: "2px solid #f0f3fa" }}>{["Müşteri", "İş", "Başlangıç", "Bitiş", "Durum", "Ödeme", "Tutar"].map(h => <th key={h} style={{ padding: "9px 13px", textAlign: "left", fontSize: 12, color: "#8899bb" }}>{h}</th>)}</tr></thead>
                <tbody>{veri.musteriler.flatMap(m => m.isler.map(i => ({ ...i, musteriAd: m.ad }))).map(i => {
                  const dr = IS_DURUM[i.durum] || IS_DURUM["bekliyor"];
                  const od = ODEME[i.odeme] || ODEME["bekliyor"];
                  return <tr key={i.id} style={{ borderBottom: "1px solid #f4f6fa" }}>
                    <td style={{ padding: "10px 13px", fontWeight: 600 }}>{i.musteriAd}</td>
                    <td style={{ padding: "10px 13px" }}>{i.baslik}</td>
                    <td style={{ padding: "10px 13px", fontSize: 13, color: "#8899bb" }}>{tarihFormat(i.baslangic)}</td>
                    <td style={{ padding: "10px 13px", fontSize: 13, color: "#8899bb" }}>{tarihFormat(i.bitis)}</td>
                    <td style={{ padding: "10px 13px" }}><span style={{ ...s.tag, background: `${dr.renk}22`, color: dr.renk }}>{dr.label}</span></td>
                    <td style={{ padding: "10px 13px" }}><span style={{ ...s.tag, background: `${od.renk}22`, color: od.renk }}>{od.label}</span></td>
                    <td style={{ padding: "10px 13px", fontWeight: 700, color: "#00b894" }}>{paraFormat(i.toplam)}</td>
                  </tr>;
                })}</tbody>
              </table>
            </div>
          </div>
        )}
        {ekran === "gorevler" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h1 style={{ fontSize: 22, fontWeight: 800 }}>Görevler & Hatırlatmalar</h1>
              <button style={s.btn} onClick={() => { setForm({}); setModal("gorev"); }}>+ Görev Ekle</button>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              {veri.gorevler.filter(g => g.durum === "bekliyor").map(g => (
                <div key={g.id} style={{ ...s.card, borderLeft: `4px solid ${g.oncelik === "yüksek" ? "#ef4444" : "#3b9eff"}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{g.metin}</div>
                    <div style={{ fontSize: 12, color: "#8899bb", marginTop: 3 }}>👤 {g.musteri || "—"} • 📅 {tarihFormat(g.tarih)}{g.tarih < bugun() ? <span style={{ color: "#ef4444", marginLeft: 8, fontWeight: 700 }}> ⚠️ Gecikmiş!</span> : null}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button style={s.btnG} onClick={() => gorevTamamla(g.id)}>✓</button>
                    <button style={s.btnR} onClick={() => gorevSil(g.id)}>Sil</button>
                  </div>
                </div>
              ))}
              {veri.gorevler.filter(g => g.durum === "bekliyor").length === 0 && <div style={{ ...s.card, color: "#8899bb", textAlign: "center", padding: 40 }}>Bekleyen görev yok 🎉</div>}
              {veri.gorevler.filter(g => g.durum === "tamamlandı").length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <div style={{ fontSize: 12, color: "#8899bb", fontWeight: 600, marginBottom: 8 }}>TAMAMLANANLAR</div>
                  {veri.gorevler.filter(g => g.durum === "tamamlandı").map(g => (
                    <div key={g.id} style={{ ...s.card, opacity: 0.5, marginBottom: 8 }}>
                      <div style={{ textDecoration: "line-through", color: "#8899bb" }}>{g.metin}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        {ekran === "odemeler" && (
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 20 }}>Ödemeler</h1>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
              {[{ l: "Toplam Gelir", v: paraFormat(stats.toplamGelir), c: "#00b894", i: "✅" }, { l: "Bekleyen Ödeme", v: paraFormat(stats.bekleyenOdeme), c: "#ef4444", i: "⏳" }].map(st => (
                <div key={st.l} style={{ ...s.card, borderLeft: `4px solid ${st.c}` }}>
                  <div style={{ fontSize: 26 }}>{st.i}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: st.c, margin: "4px 0" }}>{st.v}</div>
                  <div style={{ color: "#8899bb" }}>{st.l}</div>
                </div>
              ))}
            </div>
            <div style={s.card}>
              <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 14 }}>⏳ Ödeme Bekleyen İşler</h3>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead><tr style={{ background: "#f4f6fa" }}>{["Müşteri", "İş", "Tutar", "İşlem"].map(h => <th key={h} style={{ padding: "8px 13px", textAlign: "left", fontSize: 12, color: "#8899bb" }}>{h}</th>)}</tr></thead>
                <tbody>{veri.musteriler.flatMap(m => m.isler.filter(i => i.odeme !== "alındı").map(i => ({ ...i, musteriAd: m.ad, musteriId: m.id }))).map(i => (
                  <tr key={i.id} style={{ borderBottom: "1px solid #f4f6fa" }}>
                    <td style={{ padding: "10px 13px", fontWeight: 600 }}>{i.musteriAd}</td>
                    <td style={{ padding: "10px 13px" }}>{i.baslik}</td>
                    <td style={{ padding: "10px 13px", fontWeight: 700, color: "#ef4444" }}>{paraFormat(i.toplam)}</td>
                    <td style={{ padding: "10px 13px" }}><button style={s.btnG} onClick={() => isDurumGuncelle(i.musteriId, i.id, "odeme", "alındı")}>✓ Ödeme Alındı</button></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      {modal && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div style={s.modal}>
            {modal === "musteri" && <>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18 }}>➕ Yeni Müşteri</h3>
              <div style={{ display: "grid", gap: 12 }}>
                {[["Ad Soyad *", "ad", "text"], ["Telefon", "telefon", "tel"], ["Adres", "adres", "text"]].map(([l, k, t]) => <div key={k}><label style={s.label}>{l}</label><input style={s.input} type={t} value={form[k] || ""} onChange={e => setForm({ ...form, [k]: e.target.value })} /></div>)}
                <div><label style={s.label}>Sektör</label><select style={s.input} value={form.sektor || "tesisat"} onChange={e => setForm({ ...form, sektor: e.target.value })}>{Object.entries(SEKTOR).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></div>
                <div><label style={s.label}>Notlar</label><textarea style={{ ...s.input, height: 70, resize: "none" }} value={form.notlar || ""} onChange={e => setForm({ ...form, notlar: e.target.value })} /></div>
                <div style={{ display: "flex", gap: 10 }}><button style={{ ...s.btnX, flex: 1 }} onClick={() => setModal(null)}>İptal</button><button style={{ ...s.btn, flex: 2 }} onClick={musteriEkle}>Kaydet</button></div>
              </div>
            </>}
            {modal === "is" && <>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18 }}>🔧 Yeni İş — {seciliMusteri?.ad}</h3>
              <div style={{ display: "grid", gap: 12 }}>
                <div><label style={s.label}>İş Başlığı *</label><input style={s.input} value={form.baslik || ""} onChange={e => setForm({ ...form, baslik: e.target.value })} placeholder="Örn: Banyo tesisatı yenileme" /></div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div><label style={s.label}>Başlangıç Tarihi</label><input style={s.input} type="date" value={form.baslangic || bugun()} onChange={e => setForm({ ...form, baslangic: e.target.value })} /></div>
                  <div><label style={s.label}>Bitiş Tarihi</label><input style={s.input} type="date" value={form.bitis || ""} onChange={e => setForm({ ...form, bitis: e.target.value })} /></div>
                </div>
                <div><label style={s.label}>Toplam Tutar (₺)</label><input style={s.input} type="number" value={form.toplam || ""} onChange={e => setForm({ ...form, toplam: e.target.value })} placeholder="Örn: 2500" /></div>
                <div><label style={s.label}>Notlar / İş Detayı</label><textarea style={{ ...s.input, height: 70, resize: "none" }} value={form.notlar || ""} onChange={e => setForm({ ...form, notlar: e.target.value })} placeholder="İş detayları, kullanılacak malzemeler..." /></div>
                <div style={{ display: "flex", gap: 10 }}><button style={{ ...s.btnX, flex: 1 }} onClick={() => setModal(null)}>İptal</button><button style={{ ...s.btn, flex: 2 }} onClick={isEkle}>Kaydet</button></div>
              </div>
            </>}
            {modal === "gorev" && <>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 18 }}>📋 Yeni Görev / Hatırlatma</h3>
              <div style={{ display: "grid", gap: 12 }}>
                <div><label style={s.label}>Görev *</label><input style={s.input} value={form.metin || ""} onChange={e => setForm({ ...form, metin: e.target.value })} placeholder="Örn: Pietro boya seçimi" /></div>
                <div><label style={s.label}>Müşteri / Kişi</label><input style={s.input} value={form.musteri || ""} onChange={e => setForm({ ...form, musteri: e.target.value })} /></div>
                <div><label style={s.label}>Hatırlatma Tarihi</label><input style={s.input} type="date" value={form.tarih || bugun()} onChange={e => setForm({ ...form, tarih: e.target.value })} /></div>
                <div><label style={s.label}>Öncelik</label><select style={s.input} value={form.oncelik || "normal"} onChange={e => setForm({ ...form, oncelik: e.target.value })}><option value="normal">Normal</option><option value="yüksek">Yüksek</option></select></div>
                <div style={{ display: "flex", gap: 10 }}><button style={{ ...s.btnX, flex: 1 }} onClick={() => setModal(null)}>İptal</button><button style={{ ...s.btn, flex: 2 }} onClick={gorevEkle}>Kaydet</button></div>
              </div>
            </>}
          </div>
        </div>
      )}
    </div>
  );
}
