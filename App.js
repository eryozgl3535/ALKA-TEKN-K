import { useState, useEffect } from "react";

// ─── FİRMA BİLGİLERİ ───────────────────────────────────────────────────────
const FIRMA = {
  ad: "ALKA TEKNİK",
  sahip: "Volkan Gülcemal",
  telefon: "0553 371 39 35",
  adres: "Çeşme / İzmir",
};

// ─── BAŞLANGIÇ VERİSİ ───────────────────────────────────────────────────────
const boslukVeri = {
  musteriler: [
    {
      id: 1, ad: "Ahmet Abi", telefon: "0532 111 22 33", adres: "Çeşme",
      sektor: "tesisat", durum: "aktif", notlar: "Mermer tamiratlari + süpürgelik sökülecek",
      isler: [
        { id: 1, baslik: "Mermer tamiratlari", baslangic: "2026-05-01", bitis: "2026-05-20", durum: "devam ediyor", malzemeler: [], toplam: 0, odeme: "bekliyor", notlar: "" },
      ],
    },
    {
      id: 2, ad: "Dalyan Mehmet Bey", telefon: "0544 333 44 55", adres: "Dalyan",
      sektor: "tesisat", durum: "aktif", notlar: "Seramik ve beton işleri",
      isler: [
        { id: 1, baslik: "Seramik ve beton", baslangic: "2026-05-05", bitis: "2026-05-25", durum: "bekliyor", malzemeler: [], toplam: 0, odeme: "bekliyor", notlar: "" },
      ],
    },
    {
      id: 3, ad: "Erol Bey", telefon: "0555 777 88 99", adres: "İzmir",
      sektor: "havuz", durum: "aktif", notlar: "Havuz ücreti verilecek ✓",
      isler: [
        { id: 1, baslik: "Havuz bakımı", baslangic: "2026-04-15", bitis: "2026-04-20", durum: "tamamlandı", malzemeler: [], toplam: 2500, odeme: "alındı", notlar: "" },
      ],
    },
  ],
  gorevler: [
    { id: 1, metin: "Pietro - Anahtar artı eklenler", musteri: "Pietro", tarih: "2026-05-15", durum: "bekliyor", oncelik: "yüksek" },
    { id: 2, metin: "Pietro - Boya seçimi", musteri: "Pietro", tarih: "2026-05-16", durum: "bekliyor", oncelik: "normal" },
    { id: 3, metin: "Veysel Abi - Yük söküleceek", musteri: "Veysel Abi", tarih: "2026-05-17", durum: "bekliyor", oncelik: "normal" },
    { id: 4, metin: "Ali Var - Gider ve lavabolar eksik", musteri: "Ali Var", tarih: "2026-05-18", durum: "bekliyor", oncelik: "yüksek" },
    { id: 5, metin: "Elektrik eksikleri - Pietro, Avni, Veysel", musteri: "Çeşitli", tarih: "2026-05-19", durum: "bekliyor", oncelik: "yüksek" },
  ],
};

// ─── YARDIMCI FONKSİYONLAR ──────────────────────────────────────────────────
const bugun = () => new Date().toISOString().split("T")[0];
const tarihFormat = (t) => t ? new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }) : "—";
const paraFormat = (n) => `₺${Number(n || 0).toLocaleString("tr-TR")}`;

const SEKTOR = { tesisat: { label: "🔧 Tesisat", renk: "#3b9eff" }, havuz: { label: "🏊 Havuz", renk: "#00d4a0" }, mekanik: { label: "🔩 Mekanik", renk: "#f59e0b" } };
const IS_DURUM = { "bekliyor": { label: "Bekliyor", renk: "#f59e0b" }, "devam ediyor": { label: "Devam Ediyor", renk: "#3b9eff" }, "tamamlandı": { label: "Tamamlandı", renk: "#00d4a0" }, "iptal": { label: "İptal", renk: "#ef4444" } };
const ODEME = { "bekliyor": { label: "Ödeme Bekliyor", renk: "#f59e0b" }, "kısmi": { label: "Kısmi Ödeme", renk: "#3b9eff" }, "alındı": { label: "Ödeme Alındı", renk: "#00d4a0" } };

// ─── PDF TEKLİF ─────────────────────────────────────────────────────────────
const teklifPDF = (musteri, is) => {
  const no = `${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  const satirlar = (is.malzemeler || []).map((m, i) => `
    <tr style="border-bottom:1px solid #eee">
      <td style="padding:8px 12px">${i + 1}</td>
      <td style="padding:8px 12px">${m.ad}</td>
      <td style="padding:8px 12px;text-align:center">${m.miktar} ${m.birim || "adet"}</td>
      <td style="padding:8px 12px;text-align:right">₺${Number(m.birimFiyat || 0).toLocaleString("tr-TR")}</td>
      <td style="padding:8px 12px;text-align:right;font-weight:600">₺${(Number(m.miktar || 0) * Number(m.birimFiyat || 0)).toLocaleString("tr-TR")}</td>
    </tr>`).join("");

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
  <title>Teklif - ${musteri.ad}</title>
  <style>body{font-family:Arial,sans-serif;margin:0;padding:40px;color:#222}
  .header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:40px;padding-bottom:20px;border-bottom:3px solid #1a3a5c}
  .firma-ad{font-size:28px;font-weight:800;color:#1a3a5c;letter-spacing:2px}
  .teklif-no{text-align:right;color:#666}
  table{width:100%;border-collapse:collapse;margin:20px 0}
  th{background:#1a3a5c;color:white;padding:10px 12px;text-align:left}
  .toplam-row{background:#f0f7ff;font-weight:700;font-size:16px}
  .footer{margin-top:40px;padding-top:20px;border-top:1px solid #ddd;color:#888;font-size:12px}
  @media print{body{padding:20px}}</style></head><body>
  <div class="header">
    <div>
      <div class="firma-ad">${FIRMA.ad}</div>
      <div style="color:#666;margin-top:4px">${FIRMA.sahip}</div>
      <div style="color:#666">${FIRMA.telefon}</div>
      <div style="color:#666">${FIRMA.adres}</div>
    </div>
    <div class="teklif-no">
      <div style="font-size:20px;font-weight:700;color:#1a3a5c">TEKLİF</div>
      <div>No: ${no}</div>
      <div>Tarih: ${new Date().toLocaleDateString("tr-TR")}</div>
      <div>Geçerlilik: 30 gün</div>
    </div>
  </div>
  <div style="background:#f9f9f9;padding:16px;border-radius:8px;margin-bottom:24px">
    <div style="font-size:11px;color:#888;margin-bottom:4px">MÜŞTERİ BİLGİLERİ</div>
    <div style="font-size:18px;font-weight:700">${musteri.ad}</div>
    <div style="color:#666">${musteri.telefon || ""}</div>
    <div style="color:#666">${musteri.adres || ""}</div>
  </div>
  <div style="font-size:16px;font-weight:700;margin-bottom:8px">📋 ${is.baslik}</div>
  <table>
    <thead><tr><th>#</th><th>Malzeme / Hizmet</th><th style="text-align:center">Miktar</th><th style="text-align:right">Birim Fiyat</th><th style="text-align:right">Toplam</th></tr></thead>
    <tbody>${satirlar}
    <tr class="toplam-row"><td colspan="4" style="padding:12px;text-align:right">GENEL TOPLAM</td><td style="padding:12px;text-align:right;font-size:18px;color:#1a3a5c">₺${Number(is.toplam || 0).toLocaleString("tr-TR")}</td></tr>
    </tbody>
  </table>
  <div class="footer">
    <p>Bu teklif ${new Date().toLocaleDateString("tr-TR")} tarihinde hazırlanmış olup 30 gün geçerlidir.</p>
    <p>${FIRMA.ad} — ${FIRMA.telefon} — ${FIRMA.adres}</p>
  </div>
  </body></html>`;

  const win = window.open("", "_blank");
  win.document.write(html);
  win.document.close();
  setTimeout(() => win.print(), 500);
};

// ─── ANA UYGULAMA ───────────────────────────────────────────────────────────
export default function App() {
  const [veri, setVeri] = useState(() => {
    try { const s = localStorage.getItem("alkateknik"); return s ? JSON.parse(s) : boslukVeri; } catch { return boslukVeri; }
  });
  const [ekran, setEkran] = useState("dashboard");
  const [seciliMusteri, setSeciliMusteri] = useState(null);
  const [seciliIs, setSeciliIs] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [malzemeForm, setMalzemeForm] = useState({ ad: "", miktar: "", birim: "adet", birimFiyat: "" });
  const [arama, setArama] = useState("");
  const [bildirimler, setBildirimler] = useState([]);

  useEffect(() => { localStorage.setItem("alkateknik", JSON.stringify(veri)); }, [veri]);

  // Bildirim kontrolü
  useEffect(() => {
    const bugunTarih = bugun();
    const yaklaşan = veri.gorevler.filter(g => g.durum === "bekliyor" && g.tarih <= bugunTarih);
    setBildirimler(yaklaşan);
  }, [veri.gorevler]);

  const kaydet = (yeniVeri) => setVeri(yeniVeri);

  // ─── İSTATİSTİKLER ──────────────────────────────────────────────────────
  const stats = {
    aktifMusteri: veri.musteriler.filter(m => m.durum === "aktif").length,
    devamEdenIs: veri.musteriler.flatMap(m => m.isler).filter(i => i.durum === "devam ediyor").length,
    bekleyenOdeme: veri.musteriler.flatMap(m => m.isler).filter(i => i.odeme === "bekliyor" && i.durum === "tamamlandı").reduce((a, b) => a + Number(b.toplam || 0), 0),
    toplamGelir: veri.musteriler.flatMap(m => m.isler).filter(i => i.odeme === "alındı").reduce((a, b) => a + Number(b.toplam || 0), 0),
    bekleyenGorev: veri.gorevler.filter(g => g.durum === "bekliyor").length,
  };

  // ─── MUSTERI İŞLEMLERİ ──────────────────────────────────────────────────
  const musteriEkle = () => {
    if (!form.ad) return;
    const yeni = { id: Date.now(), ad: form.ad, telefon: form.telefon || "", adres: form.adres || "", sektor: form.sektor || "tesisat", durum: "aktif", notlar: form.notlar || "", isler: [] };
    kaydet({ ...veri, musteriler: [...veri.musteriler, yeni] });
    setModal(null); setForm({});
  };

  // ─── İŞ İŞLEMLERİ ───────────────────────────────────────────────────────
  const isEkle = () => {
    if (!form.baslik || !seciliMusteri) return;
    const yeni = { id: Date.now(), baslik: form.baslik, baslangic: form.baslangic || bugun(), bitis: form.bitis || "", durum: "bekliyor", malzemeler: [], toplam: 0, odeme: "bekliyor", notlar: form.notlar || "" };
    const guncellenmis = veri.musteriler.map(m => m.id === seciliMusteri.id ? { ...m, isler: [...m.isler, yeni] } : m);
    kaydet({ ...veri, musteriler: guncellenmis });
    setSeciliMusteri({ ...seciliMusteri, isler: [...seciliMusteri.isler, yeni] });
    setModal(null); setForm({});
  };

  const isDurumGuncelle = (musteriId, isId, alan, deger) => {
    const guncellenmis = veri.musteriler.map(m => m.id === musteriId ? { ...m, isler: m.isler.map(i => i.id === isId ? { ...i, [alan]: deger } : i) } : m);
    kaydet({ ...veri, musteriler: guncellenmis });
    if (seciliMusteri?.id === musteriId) {
      const gMusteri = { ...seciliMusteri, isler: seciliMusteri.isler.map(i => i.id === isId ? { ...i, [alan]: deger } : i) };
      setSeciliMusteri(gMusteri);
      if (seciliIs?.id === isId) setSeciliIs({ ...seciliIs, [alan]: deger });
    }
  };

  // ─── MALZEME İŞLEMLERİ ──────────────────────────────────────────────────
  const malzemeEkle = () => {
    if (!malzemeForm.ad || !seciliIs) return;
    const yeniMalzeme = { ...malzemeForm, id: Date.now(), miktar: Number(malzemeForm.miktar) || 1, birimFiyat: Number(malzemeForm.birimFiyat) || 0 };
    const yeniMalzemeler = [...(seciliIs.malzemeler || []), yeniMalzeme];
    const yeniToplam = yeniMalzemeler.reduce((a, m) => a + (Number(m.miktar) * Number(m.birimFiyat)), 0);
    const yeniIs = { ...seciliIs, malzemeler: yeniMalzemeler, toplam: yeniToplam };
    setSeciliIs(yeniIs);
    const guncellenmis = veri.musteriler.map(m => m.id === seciliMusteri.id ? { ...m, isler: m.isler.map(i => i.id === seciliIs.id ? yeniIs : i) } : m);
    kaydet({ ...veri, musteriler: guncellenmis });
    setSeciliMusteri({ ...seciliMusteri, isler: seciliMusteri.isler.map(i => i.id === seciliIs.id ? yeniIs : i) });
    setMalzemeForm({ ad: "", miktar: "", birim: "adet", birimFiyat: "" });
  };

  const malzemeSil = (malzemeId) => {
    const yeniMalzemeler = seciliIs.malzemeler.filter(m => m.id !== malzemeId);
    const yeniToplam = yeniMalzemeler.reduce((a, m) => a + (Number(m.miktar) * Number(m.birimFiyat)), 0);
    const yeniIs = { ...seciliIs, malzemeler: yeniMalzemeler, toplam: yeniToplam };
    setSeciliIs(yeniIs);
    const guncellenmis = veri.musteriler.map(m => m.id === seciliMusteri.id ? { ...m, isler: m.isler.map(i => i.id === seciliIs.id ? yeniIs : i) } : m);
    kaydet({ ...veri, musteriler: guncellenmis });
    setSeciliMusteri({ ...seciliMusteri, isler: seciliMusteri.isler.map(i => i.id === seciliIs.id ? yeniIs : i) });
  };

  // ─── GÖREV İŞLEMLERİ ────────────────────────────────────────────────────
  const gorevEkle = () => {
    if (!form.metin) return;
    const yeni = { id: Date.now(), metin: form.metin, musteri: form.musteri || "", tarih: form.tarih || bugun(), durum: "bekliyor", oncelik: form.oncelik || "normal" };
    kaydet({ ...veri, gorevler: [...veri.gorevler, yeni] });
    setModal(null); setForm({});
  };

  const gorevTamamla = (id) => {
    kaydet({ ...veri, gorevler: veri.gorevler.map(g => g.id === id ? { ...g, durum: "tamamlandı" } : g) });
  };

  const filtreliMusteriler = veri.musteriler.filter(m => m.ad.toLowerCase().includes(arama.toLowerCase()) || m.telefon?.includes(arama));

  // ─── STYLES ─────────────────────────────────────────────────────────────
  const s = {
    app: { fontFamily: "'Outfit', 'Segoe UI', sans-serif", background: "#f4f6fa", minHeight: "100vh", color: "#1a2540" },
    sidebar: { width: 240, background: "#0f1e35", color: "white", display: "flex", flexDirection: "column", minHeight: "100vh", position: "fixed", left: 0, top: 0 },
    main: { marginLeft: 240, padding: "28px 32px", minHeight: "100vh" },
    card: { background: "white", borderRadius: 14, padding: "20px 24px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" },
    btn: { background: "#1a3a5c", color: "white", border: "none", padding: "10px 20px", borderRadius: 10, cursor: "pointer", fontFamily: "inherit", fontWeight: 600, fontSize: 13, transition: "all 0.15s" },
    btnGreen: { background: "#00b894", color: "white", border: "none", padding: "10px 20px", borderRadius: 10, cursor: "pointer", fontFamily: "inherit", fontWeight: 600, fontSize: 13 },
    btnRed: { background: "#ef4444", color: "white", border: "none", padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontWeight: 600, fontSize: 12 },
    btnGhost: { background: "transparent", border: "1.5px solid #dde3ef", color: "#4a5a7a", padding: "9px 18px", borderRadius: 10, cursor: "pointer", fontFamily: "inherit", fontWeight: 500, fontSize: 13 },
    input: { width: "100%", border: "1.5px solid #dde3ef", borderRadius: 10, padding: "10px 14px", fontFamily: "inherit", fontSize: 14, color: "#1a2540", outline: "none", boxSizing: "border-box" },
    label: { fontSize: 12, color: "#6677aa", fontWeight: 600, marginBottom: 5, display: "block" },
    tag: { display: "inline-block", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700 },
    overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" },
    modal: { background: "white", borderRadius: 16, padding: "28px", width: 480, maxWidth: "90vw", maxHeight: "85vh", overflowY: "auto" },
  };

  // ─── RENDER ─────────────────────────────────────────────────────────────
  return (
    <div style={s.app}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input:focus, select:focus, textarea:focus { border-color: #1a3a5c !important; }
        .nav-item { display: flex; align-items: center; gap: 10px; padding: 11px 20px; cursor: pointer; border-radius: 10px; margin: 2px 12px; font-size: 14px; font-weight: 500; transition: all 0.15s; color: #8899bb; }
        .nav-item:hover { background: rgba(255,255,255,0.08); color: white; }
        .nav-item.aktif { background: rgba(59,158,255,0.2); color: #3b9eff; }
        .stat-card { background: white; border-radius: 14px; padding: 20px 24px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); border-left: 4px solid; }
        .musteri-row:hover { background: #f0f5ff !important; }
        button:hover { opacity: 0.9; }
        select { background: white; }
      `}</style>

      {/* SIDEBAR */}
      <div style={s.sidebar}>
        <div style={{ padding: "24px 20px 16px" }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: "white", letterSpacing: 1 }}>ALKA TEKNİK</div>
          <div style={{ fontSize: 11, color: "#4a6a8a", marginTop: 2 }}>{FIRMA.sahip}</div>
        </div>

        {bildirimler.length > 0 && (
          <div style={{ margin: "0 12px 8px", background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: 10, padding: "10px 14px" }}>
            <div style={{ fontSize: 12, color: "#f59e0b", fontWeight: 700 }}>🔔 {bildirimler.length} hatırlatma!</div>
          </div>
        )}

        {[
          { id: "dashboard", icon: "📊", label: "Dashboard" },
          { id: "musteriler", icon: "👥", label: "Müşteriler" },
          { id: "isler", icon: "🔧", label: "İşler" },
          { id: "gorevler", icon: "📋", label: "Görevler" + (stats.bekleyenGorev > 0 ? ` (${stats.bekleyenGorev})` : "") },
          { id: "odemeler", icon: "💰", label: "Ödemeler" },
        ].map(nav => (
          <div key={nav.id} className={`nav-item ${ekran === nav.id ? "aktif" : ""}`} onClick={() => { setEkran(nav.id); setSeciliMusteri(null); setSeciliIs(null); }}>
            <span>{nav.icon}</span><span>{nav.label}</span>
          </div>
        ))}

        <div style={{ flex: 1 }} />
        <div style={{ padding: "16px 20px", borderTop: "1px solid #1a2d47" }}>
          <div style={{ fontSize: 12, color: "#4a6a8a" }}>{FIRMA.telefon}</div>
          <div style={{ fontSize: 11, color: "#334d6a", marginTop: 2 }}>{FIRMA.adres}</div>
        </div>
      </div>

      {/* MAIN */}
      <div style={s.main}>

        {/* ─── DASHBOARD ─── */}
        {ekran === "dashboard" && (
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>Dashboard</h1>
            <p style={{ color: "#6677aa", marginBottom: 28, fontSize: 14 }}>Hoş geldiniz, {FIRMA.sahip} 👋</p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16, marginBottom: 28 }}>
              {[
                { label: "Aktif Müşteri", value: stats.aktifMusteri, icon: "👥", color: "#3b9eff" },
                { label: "Devam Eden İş", value: stats.devamEdenIs, icon: "⚙️", color: "#f59e0b" },
                { label: "Toplam Gelir", value: paraFormat(stats.toplamGelir), icon: "💰", color: "#00b894" },
                { label: "Bekleyen Ödeme", value: paraFormat(stats.bekleyenOdeme), icon: "⏳", color: "#ef4444" },
                { label: "Bekleyen Görev", value: stats.bekleyenGorev, icon: "📋", color: "#8b5cf6" },
              ].map(st => (
                <div key={st.label} className="stat-card" style={{ borderLeftColor: st.color }}>
                  <div style={{ fontSize: 22 }}>{st.icon}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: st.color, margin: "6px 0 2px" }}>{st.value}</div>
                  <div style={{ fontSize: 12, color: "#8899bb" }}>{st.label}</div>
                </div>
              ))}
            </div>

            {/* Hatırlatmalar */}
            {bildirimler.length > 0 && (
              <div style={{ ...s.card, marginBottom: 24, borderLeft: "4px solid #f59e0b" }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: "#f59e0b" }}>🔔 Bugünkü Hatırlatmalar</h3>
                {bildirimler.map(g => (
                  <div key={g.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f4f6fa" }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{g.metin}</div>
                      <div style={{ fontSize: 12, color: "#8899bb" }}>{g.musteri} • {tarihFormat(g.tarih)}</div>
                    </div>
                    <button style={s.btnGreen} onClick={() => gorevTamamla(g.id)}>Tamamlandı</button>
                  </div>
                ))}
              </div>
            )}

            {/* Son işler */}
            <div style={s.card}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>📋 Devam Eden İşler</h3>
              {veri.musteriler.flatMap(m => m.isler.filter(i => i.durum === "devam ediyor").map(i => ({ ...i, musteriAd: m.ad, musteriId: m.id }))).map(i => (
                <div key={i.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f4f6fa" }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{i.baslik}</div>
                    <div style={{ fontSize: 12, color: "#8899bb" }}>{i.musteriAd} • Bitiş: {tarihFormat(i.bitis)}</div>
                  </div>
                  <span style={{ ...s.tag, background: "#fff3cd", color: "#856404" }}>{paraFormat(i.toplam)}</span>
                </div>
              ))}
              {veri.musteriler.flatMap(m => m.isler.filter(i => i.durum === "devam ediyor")).length === 0 && <div style={{ color: "#8899bb", fontSize: 13 }}>Devam eden iş yok</div>}
            </div>
          </div>
        )}

        {/* ─── MÜŞTERİLER ─── */}
        {ekran === "musteriler" && !seciliMusteri && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h1 style={{ fontSize: 24, fontWeight: 800 }}>Müşteriler</h1>
              <button style={s.btn} onClick={() => { setForm({}); setModal("musteri"); }}>+ Müşteri Ekle</button>
            </div>
            <div style={{ marginBottom: 16 }}>
              <input style={s.input} placeholder="🔍  Müşteri ara..." value={arama} onChange={e => setArama(e.target.value)} />
            </div>
            <div style={s.card}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #f0f3fa" }}>
                    {["Müşteri", "Telefon", "Adres", "Sektör", "İş Sayısı", "İşlemler"].map(h => (
                      <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 12, color: "#8899bb", fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtreliMusteriler.map(m => (
                    <tr key={m.id} className="musteri-row" style={{ borderBottom: "1px solid #f4f6fa", cursor: "pointer" }} onClick={() => setSeciliMusteri(m)}>
                      <td style={{ padding: "12px 14px", fontWeight: 600 }}>{m.ad}</td>
                      <td style={{ padding: "12px 14px", color: "#6677aa", fontSize: 13 }}>{m.telefon}</td>
                      <td style={{ padding: "12px 14px", color: "#6677aa", fontSize: 13 }}>{m.adres}</td>
                      <td style={{ padding: "12px 14px" }}>
                        <span style={{ ...s.tag, background: `${SEKTOR[m.sektor]?.renk}22`, color: SEKTOR[m.sektor]?.renk }}>{SEKTOR[m.sektor]?.label}</span>
                      </td>
                      <td style={{ padding: "12px 14px", color: "#6677aa", fontSize: 13 }}>{m.isler.length} iş</td>
                      <td style={{ padding: "12px 14px" }}>
                        <button style={{ ...s.btn, fontSize: 12, padding: "6px 14px" }} onClick={e => { e.stopPropagation(); setSeciliMusteri(m); }}>Detay →</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─── MÜŞTERİ DETAY ─── */}
        {ekran === "musteriler" && seciliMusteri && !seciliIs && (
          <div>
            <button style={{ ...s.btnGhost, marginBottom: 20 }} onClick={() => setSeciliMusteri(null)}>← Müşteri Listesi</button>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
              <div>
                <h1 style={{ fontSize: 24, fontWeight: 800 }}>{seciliMusteri.ad}</h1>
                <div style={{ color: "#6677aa", fontSize: 14, marginTop: 4 }}>📞 {seciliMusteri.telefon} • 📍 {seciliMusteri.adres}</div>
                {seciliMusteri.notlar && <div style={{ marginTop: 8, fontSize: 13, color: "#8899bb", background: "#f4f6fa", padding: "8px 12px", borderRadius: 8 }}>📝 {seciliMusteri.notlar}</div>}
              </div>
              <button style={s.btn} onClick={() => { setForm({}); setModal("is"); }}>+ Yeni İş Ekle</button>
            </div>

            <div style={{ display: "grid", gap: 14 }}>
              {seciliMusteri.isler.map(is => {
                const dr = IS_DURUM[is.durum] || IS_DURUM["bekliyor"];
                const od = ODEME[is.odeme] || ODEME["bekliyor"];
                return (
                  <div key={is.id} style={s.card}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 16, fontWeight: 700 }}>{is.baslik}</div>
                        <div style={{ fontSize: 12, color: "#8899bb", marginTop: 4 }}>
                          📅 {tarihFormat(is.baslangic)} → {tarihFormat(is.bitis)}
                        </div>
                        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                          <span style={{ ...s.tag, background: `${dr.renk}22`, color: dr.renk }}>{dr.label}</span>
                          <span style={{ ...s.tag, background: `${od.renk}22`, color: od.renk }}>{od.label}</span>
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 20, fontWeight: 800, color: "#00b894" }}>{paraFormat(is.toplam)}</div>
                        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                          <button style={{ ...s.btn, fontSize: 12, padding: "6px 12px" }} onClick={() => { setSeciliIs(is); }}>Detay</button>
                          <button style={{ ...s.btnGreen, fontSize: 12, padding: "6px 12px" }} onClick={() => teklifPDF(seciliMusteri, is)}>📄 Teklif</button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {seciliMusteri.isler.length === 0 && <div style={{ ...s.card, color: "#8899bb", textAlign: "center", padding: 40 }}>Henüz iş kaydı yok</div>}
            </div>
          </div>
        )}

        {/* ─── İŞ DETAY ─── */}
        {ekran === "musteriler" && seciliMusteri && seciliIs && (
          <div>
            <button style={{ ...s.btnGhost, marginBottom: 20 }} onClick={() => setSeciliIs(null)}>← {seciliMusteri.ad}</button>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 800 }}>{seciliIs.baslik}</h1>
                <div style={{ color: "#6677aa", fontSize: 13, marginTop: 4 }}>{seciliMusteri.ad} • {tarihFormat(seciliIs.baslangic)} → {tarihFormat(seciliIs.bitis)}</div>
              </div>
              <button style={s.btnGreen} onClick={() => teklifPDF(seciliMusteri, seciliIs)}>📄 Teklif / Fatura Yazdır</button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
              <div style={s.card}>
                <label style={s.label}>İş Durumu</label>
                <select style={s.input} value={seciliIs.durum} onChange={e => isDurumGuncelle(seciliMusteri.id, seciliIs.id, "durum", e.target.value)}>
                  {Object.entries(IS_DURUM).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              <div style={s.card}>
                <label style={s.label}>Ödeme Durumu</label>
                <select style={s.input} value={seciliIs.odeme} onChange={e => isDurumGuncelle(seciliMusteri.id, seciliIs.id, "odeme", e.target.value)}>
                  {Object.entries(ODEME).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
            </div>

            {/* Malzemeler */}
            <div style={{ ...s.card, marginBottom: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>🧰 Malzemeler & Hizmetler</h3>
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: 8, marginBottom: 12 }}>
                {[["Malzeme / Hizmet adı", "ad"], ["Miktar", "miktar"], ["Birim", "birim"], ["Birim Fiyat (₺)", "birimFiyat"]].map(([ph, key]) => (
                  <input key={key} style={s.input} placeholder={ph} value={malzemeForm[key]} onChange={e => setMalzemeForm({ ...malzemeForm, [key]: e.target.value })} />
                ))}
                <button style={s.btn} onClick={malzemeEkle}>Ekle</button>
              </div>

              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f4f6fa" }}>
                    {["Malzeme", "Miktar", "Birim Fiyat", "Toplam", ""].map(h => <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontSize: 12, color: "#8899bb" }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {(seciliIs.malzemeler || []).map(m => (
                    <tr key={m.id} style={{ borderBottom: "1px solid #f4f6fa" }}>
                      <td style={{ padding: "10px 12px", fontWeight: 500 }}>{m.ad}</td>
                      <td style={{ padding: "10px 12px", color: "#6677aa" }}>{m.miktar} {m.birim}</td>
                      <td style={{ padding: "10px 12px", color: "#6677aa" }}>{paraFormat(m.birimFiyat)}</td>
                      <td style={{ padding: "10px 12px", fontWeight: 700, color: "#00b894" }}>{paraFormat(Number(m.miktar) * Number(m.birimFiyat))}</td>
                      <td style={{ padding: "10px 12px" }}><button style={s.btnRed} onClick={() => malzemeSil(m.id)}>Sil</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16, paddingTop: 12, borderTop: "2px solid #f0f3fa" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#1a3a5c" }}>TOPLAM: {paraFormat(seciliIs.toplam)}</div>
              </div>
            </div>
          </div>
        )}

        {/* ─── İŞLER ─── */}
        {ekran === "isler" && (
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Tüm İşler</h1>
            <div style={s.card}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #f0f3fa" }}>
                    {["Müşteri", "İş", "Başlangıç", "Bitiş", "Durum", "Ödeme", "Tutar"].map(h => (
                      <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 12, color: "#8899bb", fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {veri.musteriler.flatMap(m => m.isler.map(i => ({ ...i, musteriAd: m.ad }))).map(i => {
                    const dr = IS_DURUM[i.durum] || IS_DURUM["bekliyor"];
                    const od = ODEME[i.odeme] || ODEME["bekliyor"];
                    return (
                      <tr key={i.id} style={{ borderBottom: "1px solid #f4f6fa" }}>
                        <td style={{ padding: "11px 14px", fontWeight: 600 }}>{i.musteriAd}</td>
                        <td style={{ padding: "11px 14px" }}>{i.baslik}</td>
                        <td style={{ padding: "11px 14px", fontSize: 13, color: "#8899bb" }}>{tarihFormat(i.baslangic)}</td>
                        <td style={{ padding: "11px 14px", fontSize: 13, color: "#8899bb" }}>{tarihFormat(i.bitis)}</td>
                        <td style={{ padding: "11px 14px" }}><span style={{ ...s.tag, background: `${dr.renk}22`, color: dr.renk }}>{dr.label}</span></td>
                        <td style={{ padding: "11px 14px" }}><span style={{ ...s.tag, background: `${od.renk}22`, color: od.renk }}>{od.label}</span></td>
                        <td style={{ padding: "11px 14px", fontWeight: 700, color: "#00b894" }}>{paraFormat(i.toplam)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─── GÖREVLER ─── */}
        {ekran === "gorevler" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h1 style={{ fontSize: 24, fontWeight: 800 }}>Görevler & Hatırlatmalar</h1>
              <button style={s.btn} onClick={() => { setForm({}); setModal("gorev"); }}>+ Görev Ekle</button>
            </div>

            <div style={{ display: "grid", gap: 12 }}>
              {veri.gorevler.filter(g => g.durum === "bekliyor").map(g => (
                <div key={g.id} style={{ ...s.card, borderLeft: `4px solid ${g.oncelik === "yüksek" ? "#ef4444" : "#3b9eff"}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>{g.metin}</div>
                    <div style={{ fontSize: 12, color: "#8899bb", marginTop: 4 }}>
                      👤 {g.musteri || "—"} • 📅 {tarihFormat(g.tarih)}
                      {g.tarih < bugun() && <span style={{ color: "#ef4444", marginLeft: 8, fontWeight: 700 }}>⚠️ Gecikmiş!</span>}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <span style={{ ...s.tag, background: g.oncelik === "yüksek" ? "#fee2e2" : "#e0f2fe", color: g.oncelik === "yüksek" ? "#ef4444" : "#3b9eff" }}>{g.oncelik}</span>
                    <button style={s.btnGreen} onClick={() => gorevTamamla(g.id)}>✓ Tamamlandı</button>
                  </div>
                </div>
              ))}
              {veri.gorevler.filter(g => g.durum === "bekliyor").length === 0 && <div style={{ ...s.card, color: "#8899bb", textAlign: "center", padding: 40 }}>Bekleyen görev yok 🎉</div>}

              {veri.gorevler.filter(g => g.durum === "tamamlandı").length > 0 && (
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontSize: 13, color: "#8899bb", fontWeight: 600, marginBottom: 10 }}>TAMAMLANANLAR</div>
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

        {/* ─── ÖDEMELER ─── */}
        {ekran === "odemeler" && (
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Ödemeler</h1>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 28 }}>
              {[
                { label: "Toplam Gelir", value: paraFormat(stats.toplamGelir), color: "#00b894", icon: "✅" },
                { label: "Bekleyen Ödeme", value: paraFormat(stats.bekleyenOdeme), color: "#ef4444", icon: "⏳" },
              ].map(st => (
                <div key={st.label} className="stat-card" style={{ borderLeftColor: st.color }}>
                  <div style={{ fontSize: 28 }}>{st.icon}</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: st.color, margin: "6px 0 4px" }}>{st.value}</div>
                  <div style={{ color: "#8899bb" }}>{st.label}</div>
                </div>
              ))}
            </div>

            <div style={s.card}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>⏳ Ödeme Bekleyen İşler</h3>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f4f6fa" }}>
                    {["Müşteri", "İş", "Tutar", "Durum", "İşlem"].map(h => <th key={h} style={{ padding: "9px 14px", textAlign: "left", fontSize: 12, color: "#8899bb" }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {veri.musteriler.flatMap(m => m.isler.filter(i => i.odeme !== "alındı").map(i => ({ ...i, musteriAd: m.ad, musteriId: m.id }))).map(i => {
                    const od = ODEME[i.odeme] || ODEME["bekliyor"];
                    return (
                      <tr key={i.id} style={{ borderBottom: "1px solid #f4f6fa" }}>
                        <td style={{ padding: "11px 14px", fontWeight: 600 }}>{i.musteriAd}</td>
                        <td style={{ padding: "11px 14px" }}>{i.baslik}</td>
                        <td style={{ padding: "11px 14px", fontWeight: 700, color: "#ef4444" }}>{paraFormat(i.toplam)}</td>
                        <td style={{ padding: "11px 14px" }}><span style={{ ...s.tag, background: `${od.renk}22`, color: od.renk }}>{od.label}</span></td>
                        <td style={{ padding: "11px 14px" }}>
                          <button style={s.btnGreen} onClick={() => isDurumGuncelle(i.musteriId, i.id, "odeme", "alındı")}>✓ Ödeme Alındı</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ─── MODALLER ─── */}
      {modal && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div style={s.modal}>

            {modal === "musteri" && (
              <>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>➕ Yeni Müşteri</h3>
                <div style={{ display: "grid", gap: 14 }}>
                  {[["Ad Soyad *", "ad", "text"], ["Telefon", "telefon", "tel"], ["Adres", "adres", "text"]].map(([l, k, t]) => (
                    <div key={k}><label style={s.label}>{l}</label><input style={s.input} type={t} value={form[k] || ""} onChange={e => setForm({ ...form, [k]: e.target.value })} /></div>
                  ))}
                  <div><label style={s.label}>Sektör</label>
                    <select style={s.input} value={form.sektor || "tesisat"} onChange={e => setForm({ ...form, sektor: e.target.value })}>
                      {Object.entries(SEKTOR).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                  </div>
                  <div><label style={s.label}>Notlar</label><textarea style={{ ...s.input, height: 80, resize: "none" }} value={form.notlar || ""} onChange={e => setForm({ ...form, notlar: e.target.value })} /></div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button style={{ ...s.btnGhost, flex: 1 }} onClick={() => setModal(null)}>İptal</button>
                    <button style={{ ...s.btn, flex: 2 }} onClick={musteriEkle}>Kaydet</button>
                  </div>
                </div>
              </>
            )}

            {modal === "is" && (
              <>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>🔧 Yeni İş Ekle — {seciliMusteri?.ad}</h3>
                <div style={{ display: "grid", gap: 14 }}>
                  <div><label style={s.label}>İş Başlığı *</label><input style={s.input} value={form.baslik || ""} onChange={e => setForm({ ...form, baslik: e.target.value })} placeholder="Örn: Banyo tesisatı" /></div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div><label style={s.label}>Başlangıç Tarihi</label><input style={s.input} type="date" value={form.baslangic || bugun()} onChange={e => setForm({ ...form, baslangic: e.target.value })} /></div>
                    <div><label style={s.label}>Bitiş Tarihi</label><input style={s.input} type="date" value={form.bitis || ""} onChange={e => setForm({ ...form, bitis: e.target.value })} /></div>
                  </div>
                  <div><label style={s.label}>Notlar</label><textarea style={{ ...s.input, height: 70, resize: "none" }} value={form.notlar || ""} onChange={e => setForm({ ...form, notlar: e.target.value })} /></div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button style={{ ...s.btnGhost, flex: 1 }} onClick={() => setModal(null)}>İptal</button>
                    <button style={{ ...s.btn, flex: 2 }} onClick={isEkle}>Kaydet</button>
                  </div>
                </div>
              </>
            )}

            {modal === "gorev" && (
              <>
                <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>📋 Yeni Görev / Hatırlatma</h3>
                <div style={{ display: "grid", gap: 14 }}>
                  <div><label style={s.label}>Görev *</label><input style={s.input} value={form.metin || ""} onChange={e => setForm({ ...form, metin: e.target.value })} placeholder="Örn: Pietro - Boya seçimi" /></div>
                  <div><label style={s.label}>Müşteri / Kişi</label><input style={s.input} value={form.musteri || ""} onChange={e => setForm({ ...form, musteri: e.target.value })} placeholder="Müşteri adı" /></div>
                  <div><label style={s.label}>Hatırlatma Tarihi</label><input style={s.input} type="date" value={form.tarih || bugun()} onChange={e => setForm({ ...form, tarih: e.target.value })} /></div>
                  <div><label style={s.label}>Öncelik</label>
                    <select style={s.input} value={form.oncelik || "normal"} onChange={e => setForm({ ...form, oncelik: e.target.value })}>
                      <option value="normal">Normal</option>
                      <option value="yüksek">Yüksek</option>
                    </select>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button style={{ ...s.btnGhost, flex: 1 }} onClick={() => setModal(null)}>İptal</button>
                    <button style={{ ...s.btn, flex: 2 }} onClick={gorevEkle}>Kaydet</button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
