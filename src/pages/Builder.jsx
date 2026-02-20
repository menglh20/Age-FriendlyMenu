import React from "react";
import { useNavigate } from "react-router-dom";
import { loadMenu, saveMenu, clearMenu, loadPrefs, savePrefs } from "../lib/storage.js";
import Toolbar from "../components/Toolbar.jsx";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import JSZip from "jszip";

function uuid() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
}

function fileToDataUrl(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

function normalizePath(p) {
  if (!p) return "";
  return String(p).replace(/^\.?\//, "").trim();
}

async function zipToImageMap(zipFile) {
  const zip = await JSZip.loadAsync(zipFile);
  const map = new Map(); // path -> dataURL

  const entries = Object.keys(zip.files);
  for (const path of entries) {
    const f = zip.files[path];
    if (f.dir) continue;
    // accept common image types
    if (!/\.(png|jpg|jpeg|webp)$/i.test(path)) continue;

    const blob = await f.async("blob");
    const dataUrl = await fileToDataUrl(new File([blob], path, { type: blob.type || "image/*" }));
    map.set(normalizePath(path), dataUrl);
  }
  return map;
}

async function parseCsv(file) {
  const text = await file.text();
  const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
  return parsed.data || [];
}

async function parseXlsx(file) {
  const ab = await file.arrayBuffer();
  const wb = XLSX.read(ab, { type: "array" });
  const first = wb.SheetNames[0];
  const ws = wb.Sheets[first];
  return XLSX.utils.sheet_to_json(ws, { defval: "" });
}

export default function Builder() {
  const nav = useNavigate();
  const [prefs, setPrefs] = React.useState(loadPrefs());

  const existing = loadMenu();
  const [menu, setMenu] = React.useState(
    existing ?? { title: "Age-Friendly Menu", items: [], updatedAt: new Date().toISOString() }
  );

  // manual form
  const [name, setName] = React.useState("");
  const [category, setCategory] = React.useState("Main");
  const [price, setPrice] = React.useState("");
  const [imageFile, setImageFile] = React.useState(null);

  // import files
  const [dataFile, setDataFile] = React.useState(null); // csv/xlsx
  const [zipFile, setZipFile] = React.useState(null);   // zip
  const [importNote, setImportNote] = React.useState("");

  React.useEffect(() => {
    document.documentElement.style.setProperty("--fs", `${prefs.fontScale}rem`);
    savePrefs(prefs);
  }, [prefs]);

  async function addItemManual() {
    if (!name.trim()) return alert("Please enter a dish name.");
    const p = Number(price);
    if (!Number.isFinite(p) || p <= 0) return alert("Please enter a valid price, e.g., 12.99");

    let imageDataUrl;
    if (imageFile) imageDataUrl = await fileToDataUrl(imageFile);

    const item = {
      id: uuid(),
      name: name.trim(),
      category: (category || "Other").trim(),
      price: p,
      imageDataUrl,
    };

    setMenu((m) => ({ ...m, items: [item, ...m.items], updatedAt: new Date().toISOString() }));
    setName(""); setPrice(""); setImageFile(null);
  }

  function removeItem(id) {
    setMenu((m) => ({ ...m, items: m.items.filter((x) => x.id !== id), updatedAt: new Date().toISOString() }));
  }

  async function importFromFiles() {
    if (!dataFile) return alert("Please choose a CSV or XLSX file.");
    if (!zipFile) return alert("Please choose an images ZIP file.");

    setImportNote("Importing…");

    try {
      const rows = /\.csv$/i.test(dataFile.name) ? await parseCsv(dataFile) : await parseXlsx(dataFile);
      const imgMap = await zipToImageMap(zipFile);

      // expected columns: name, category, price, image_path
      const imported = [];
      const missingImages = [];

      for (const r of rows) {
        const dishName = String(r.name || r.Name || "").trim();
        const cat = String(r.category || r.Category || "Other").trim();
        const priceNum = Number(r.price || r.Price || 0);
        const imgPath = normalizePath(r.image_path || r.image || r.Image || r.imagePath || "");

        if (!dishName) continue;
        if (!Number.isFinite(priceNum) || priceNum <= 0) continue;

        const imageDataUrl = imgPath ? imgMap.get(imgPath) : undefined;
        if (imgPath && !imageDataUrl) missingImages.push(imgPath);

        imported.push({
          id: uuid(),
          name: dishName,
          category: cat || "Other",
          price: priceNum,
          imageDataUrl,
        });
      }

      setMenu((m) => ({
        ...m,
        title: "Age-Friendly Menu",
        items: [...imported, ...m.items],
        updatedAt: new Date().toISOString(),
      }));

      setImportNote(
        `Imported ${imported.length} items.` +
          (missingImages.length ? ` Missing images: ${missingImages.slice(0, 5).join(", ")}${missingImages.length > 5 ? "…" : ""}` : "")
      );
    } catch (e) {
      setImportNote("Import failed.");
      alert(String(e?.message || e));
    }
  }

  function saveAndGo() {
    const toSave = { ...menu, updatedAt: new Date().toISOString() };
    saveMenu(toSave);
    nav("/menu");
  }

  function resetAll() {
    if (!confirm("Clear the menu?")) return;
    clearMenu();
    setMenu({ title: "Age-Friendly Menu", items: [], updatedAt: new Date().toISOString() });
  }

  return (
    <div className="app">
      <Toolbar
        title="Age-Friendly Menu"
        prefs={prefs}
        setPrefs={setPrefs}
        left={<button className="btn btn-ghost" onClick={() => nav("/")}>← Home</button>}
        right={<button className="btn btn-ghost" onClick={() => nav("/menu")}>Preview</button>}
      />

      <div style={{ height: 12 }} />

      <div className="card">
        <div style={{ fontWeight: 900, fontSize: "1.15em" }}>Import Menu (CSV/XLSX + Images ZIP)</div>
        <div style={{ opacity: 0.85, marginTop: 6 }}>
          Required columns: <b>name</b>, <b>category</b>, <b>price</b>, <b>image_path</b>.
        </div>

        <div style={{ height: 10 }} />
        <div className="list">
          <label>
            CSV or XLSX file
            <input type="file" accept=".csv,.xlsx" onChange={(e) => setDataFile(e.target.files?.[0] ?? null)} />
          </label>

          <label>
            Images ZIP file
            <input type="file" accept=".zip" onChange={(e) => setZipFile(e.target.files?.[0] ?? null)} />
          </label>

          <button className="btn btn-primary" onClick={importFromFiles}>
            Import
          </button>

          {importNote && <div className="card" style={{ background: "#f7f7f7" }}>{importNote}</div>}
        </div>
      </div>

      <div style={{ height: 14 }} />

      <div className="card">
        <div style={{ fontWeight: 900, fontSize: "1.15em" }}>Add Item Manually</div>
        <div style={{ height: 10 }} />

        <div className="list">
          <label>
            Dish name
            <input className="card" style={{ width: "100%" }} value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <label>
            Category
            <select className="card" style={{ width: "100%" }} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Main</option>
              <option>Appetizer</option>
              <option>Drink</option>
              <option>Dessert</option>
              <option>Other</option>
            </select>
          </label>

          <label>
            Price
            <input className="card" style={{ width: "100%" }} value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" placeholder="e.g., 12.99" />
          </label>

          <label>
            Image (jpg/png)
            <input type="file" accept="image/png,image/jpeg" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} />
          </label>

          <button className="btn btn-primary" onClick={addItemManual}>
            Add to Menu
          </button>
        </div>
      </div>

      <div style={{ height: 14 }} />

      <div className="card">
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div style={{ fontWeight: 900, fontSize: "1.15em" }}>Items</div>
          <div style={{ opacity: 0.85 }}>{menu.items.length} items</div>
        </div>

        <div style={{ height: 10 }} />
        <div className="list">
          {menu.items.map((it) => (
            <div key={it.id} className="card">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div style={{ fontWeight: 850 }}>{it.name} <span style={{ opacity: 0.8 }}>({it.category})</span></div>
                <div style={{ fontWeight: 850 }}>${Number(it.price).toFixed(2)}</div>
              </div>
              <div className="row" style={{ justifyContent: "flex-end" }}>
                <button className="btn btn-ghost" onClick={() => removeItem(it.id)}>Remove</button>
              </div>
            </div>
          ))}
          {menu.items.length === 0 && <div style={{ opacity: 0.85 }}>No items yet.</div>}
        </div>
      </div>

      <div style={{ height: 14 }} />

      <div className="row" style={{ justifyContent: "space-between" }}>
        <button className="btn btn-ghost" onClick={resetAll}>Clear Menu</button>
        <button className="btn btn-primary" onClick={saveAndGo}>Save & Browse</button>
      </div>
    </div>
  );
}
