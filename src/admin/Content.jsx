import { useState } from "react";
import { useSiteContent } from "../context/SiteContentContext.jsx";
import { CATEGORIES, DEFAULT_SUBCATEGORIES } from "../data/products.js";
import { TrashIcon, PlusIcon } from "../components/Icons.jsx";

const TABS = [
  "Hero Banner",
  "About Section",
  "Crafted to Shine",
  "Testimonials",
  "Instagram",
  "Category Banners",
  "Subcategories",
];

function SubcategoriesForm({ getValue, saveValue }) {
  const [config, setConfig] = useState(() => {
    const saved = getValue("subcategories", {});
    // Seed any category that hasn't been customized yet with the defaults.
    const merged = { ...DEFAULT_SUBCATEGORIES, ...saved };
    return merged;
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const updateCategory = (categoryName, text) => {
    const list = text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    setConfig((c) => ({ ...c, [categoryName]: list }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveValue("subcategories", config);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="admin-card admin-form" onSubmit={handleSubmit}>
      <h2>Subcategories</h2>
      <p className="admin-form__hint" style={{ marginBottom: 16 }}>
        One subcategory per line for each category. These show up as an optional
        dropdown when adding or editing a product — leave a category's box empty
        to skip subcategories for it entirely.
      </p>
      {error && <p className="checkout-error">{error}</p>}

      <div className="admin-form__grid">
        {CATEGORIES.map((cat) => (
          <label key={cat.slug}>
            {cat.name}
            <textarea
              rows={4}
              value={(config[cat.name] || []).join("\n")}
              onChange={(e) => updateCategory(cat.name, e.target.value)}
              placeholder="One per line, e.g.&#10;Short Necklace&#10;Long Necklace"
            />
          </label>
        ))}
      </div>

      <div className="checkout-actions">
        <button type="submit" className="btn btn-solid">
          Save
        </button>
        <SavedTag show={saved} />
      </div>
    </form>
  );
}

function SavedTag({ show }) {
  if (!show) return null;
  return <span className="admin-form__saved">Saved ✓</span>;
}

export default function AdminContent() {
  const { getValue, saveValue, uploadContentImage, loading } = useSiteContent();
  const [tab, setTab] = useState(TABS[0]);

  return (
    <div className="admin-page">
      <h1 className="admin-page__title">Homepage Content</h1>
      <p className="admin-page__note">
        Edits here go live on the storefront immediately — Bestselling Picks and
        Newly Arrived are managed from the Products page instead (tick the
        checkboxes there).
      </p>

      <div className="admin-tabs">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            className={`admin-tabs__tab ${tab === t ? "active" : ""}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="admin-empty">Loading content…</p>
      ) : (
        <>
          {tab === "Hero Banner" && (
            <HeroForm getValue={getValue} saveValue={saveValue} uploadContentImage={uploadContentImage} />
          )}
          {tab === "About Section" && (
            <AboutForm getValue={getValue} saveValue={saveValue} uploadContentImage={uploadContentImage} />
          )}
          {tab === "Crafted to Shine" && (
            <CraftedToShineForm
              getValue={getValue}
              saveValue={saveValue}
              uploadContentImage={uploadContentImage}
            />
          )}
          {tab === "Testimonials" && <TestimonialsForm getValue={getValue} saveValue={saveValue} />}
          {tab === "Instagram" && (
            <InstagramForm getValue={getValue} saveValue={saveValue} uploadContentImage={uploadContentImage} />
          )}
          {tab === "Category Banners" && (
            <CategoryBannersForm
              getValue={getValue}
              saveValue={saveValue}
              uploadContentImage={uploadContentImage}
            />
          )}
          {tab === "Subcategories" && <SubcategoriesForm getValue={getValue} saveValue={saveValue} />}
        </>
      )}
    </div>
  );
}

function HeroForm({ getValue, saveValue, uploadContentImage }) {
  const [form, setForm] = useState(() => {
    const saved = getValue("hero", {});
    // Migrate the old single-`image` shape to the new `images` array the
    // first time this form loads, so existing content keeps showing up.
    // Each slide is normalized to { url, type } — "type" is "image" or
    // "video". Older saved data is just plain URL strings, always images.
    const rawImages =
      Array.isArray(saved.images) && saved.images.length > 0
        ? saved.images
        : saved.image
        ? [saved.image]
        : [];
    const images = rawImages.map((item) =>
      typeof item === "string" ? { url: item, type: "image" } : item
    );
    return { heading: "", subtext: "", ...saved, images };
  });
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const MAX_VIDEO_MB = 50;

  const handleImages = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const oversized = files.find(
      (f) => f.type.startsWith("video/") && f.size > MAX_VIDEO_MB * 1024 * 1024
    );
    if (oversized) {
      setError(
        `"${oversized.name}" is over ${MAX_VIDEO_MB}MB. Please compress the video before uploading — large hero videos slow the homepage down for every visitor.`
      );
      e.target.value = "";
      return;
    }

    setUploading(true);
    setError("");
    try {
      const slides = [];
      for (const file of files) {
        const url = await uploadContentImage(file);
        slides.push({ url, type: file.type.startsWith("video/") ? "video" : "image" });
      }
      setForm((f) => ({ ...f, images: [...f.images, ...slides] }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeImage = (url) => {
    setForm((f) => ({ ...f, images: f.images.filter((slide) => slide.url !== url) }));
  };

  const moveImage = (index, dir) => {
    setForm((f) => {
      const images = [...f.images];
      const swapWith = index + dir;
      if (swapWith < 0 || swapWith >= images.length) return f;
      [images[index], images[swapWith]] = [images[swapWith], images[index]];
      return { ...f, images };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Drop the legacy single `image` field once saved via the new
      // `images` array, so the two can't drift out of sync.
      const { image, ...rest } = form;
      await saveValue("hero", rest);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="admin-card admin-form" onSubmit={handleSubmit}>
      <h2>Hero Banner</h2>
      {error && <p className="checkout-error">{error}</p>}

      <label className="admin-form__full">
        Heading
        <input
          type="text"
          value={form.heading}
          onChange={(e) => setForm({ ...form, heading: e.target.value })}
          placeholder="Jewellery That Completes Every Look."
        />
      </label>
      <label className="admin-form__full">
        Subtext
        <textarea
          rows={3}
          value={form.subtext}
          onChange={(e) => setForm({ ...form, subtext: e.target.value })}
          placeholder="Discover handcrafted fashion jewellery..."
        />
      </label>

      <div className="admin-form__full">
        <span className="admin-form__label-text">Banner Images & Videos (slider)</span>
        <p className="admin-form__hint">
          Upload photos and/or short videos — with more than one, the homepage
          banner automatically rotates through them. Drag order with the
          arrows; the first one shows first. Keep videos under {MAX_VIDEO_MB}MB
          and short (5–10s) so the homepage stays fast to load.
        </p>

        {form.images.length > 0 && (
          <div className="admin-image-grid">
            {form.images.map((slide, i) => (
              <div className="admin-image-grid__item" key={slide.url}>
                {slide.type === "video" ? (
                  <video src={slide.url} muted playsInline />
                ) : (
                  <img src={slide.url} alt={`Hero slide ${i + 1}`} />
                )}
                <span className={`admin-badge admin-badge--${i === 0 ? "in" : "out"} admin-image-grid__type-badge`}>
                  {slide.type === "video" ? "Video" : "Image"}
                  {i === 0 ? " · First" : ""}
                </span>
                <div className="admin-image-grid__actions">
                  <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0}>
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(i, 1)}
                    disabled={i === form.images.length - 1}
                  >
                    →
                  </button>
                  <button type="button" onClick={() => removeImage(slide.url)} aria-label="Remove slide">
                    <TrashIcon width={14} height={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <label className="btn btn-outline-maroon admin-upload-btn">
          {uploading ? "Uploading..." : "Upload Image(s) / Video(s)"}
          <input
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleImages}
            disabled={uploading}
            hidden
          />
        </label>
      </div>

      <div className="checkout-actions">
        <button type="submit" className="btn btn-solid">
          Save
        </button>
        <SavedTag show={saved} />
      </div>
    </form>
  );
}

function AboutForm({ getValue, saveValue, uploadContentImage }) {
  const [form, setForm] = useState(() => ({ heading: "", text: "", image: "", ...getValue("about", {}) }));
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const url = await uploadContentImage(file);
      setForm((f) => ({ ...f, image: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveValue("about", form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="admin-card admin-form" onSubmit={handleSubmit}>
      <h2>About Section</h2>
      {error && <p className="checkout-error">{error}</p>}

      <label className="admin-form__full">
        Heading
        <input
          type="text"
          value={form.heading}
          onChange={(e) => setForm({ ...form, heading: e.target.value })}
          placeholder="About Veeha Collections"
        />
      </label>
      <label className="admin-form__full">
        Text
        <textarea rows={5} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} />
      </label>

      <div className="admin-form__full">
        <span className="admin-form__label-text">Image</span>
        {form.image && <img src={form.image} alt="About preview" className="admin-content-preview" />}
        <label className="btn btn-outline-maroon admin-upload-btn">
          {uploading ? "Uploading..." : "Upload Image"}
          <input type="file" accept="image/*" onChange={handleImage} disabled={uploading} hidden />
        </label>
      </div>

      <div className="checkout-actions">
        <button type="submit" className="btn btn-solid">
          Save
        </button>
        <SavedTag show={saved} />
      </div>
    </form>
  );
}

function CraftedToShineForm({ getValue, saveValue, uploadContentImage }) {
  const [form, setForm] = useState(() => ({
    heading: "",
    text1: "",
    text2: "",
    image: "",
    ...getValue("craftedToShine", {}),
  }));
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const url = await uploadContentImage(file);
      setForm((f) => ({ ...f, image: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveValue("craftedToShine", form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="admin-card admin-form" onSubmit={handleSubmit}>
      <h2>Crafted to Shine</h2>
      <p className="admin-form__hint" style={{ marginBottom: 16 }}>
        This section appears on the Homepage and the Shop by Category page.
      </p>
      {error && <p className="checkout-error">{error}</p>}

      <label className="admin-form__full">
        Heading
        <input
          type="text"
          value={form.heading}
          onChange={(e) => setForm({ ...form, heading: e.target.value })}
          placeholder="Crafted to Shine Everyday"
        />
      </label>
      <label className="admin-form__full">
        Paragraph 1
        <textarea rows={4} value={form.text1} onChange={(e) => setForm({ ...form, text1: e.target.value })} />
      </label>
      <label className="admin-form__full">
        Paragraph 2
        <textarea rows={3} value={form.text2} onChange={(e) => setForm({ ...form, text2: e.target.value })} />
      </label>

      <div className="admin-form__full">
        <span className="admin-form__label-text">Image</span>
        {form.image && <img src={form.image} alt="Crafted to Shine preview" className="admin-content-preview" />}
        <label className="btn btn-outline-maroon admin-upload-btn">
          {uploading ? "Uploading..." : "Upload Image"}
          <input type="file" accept="image/*" onChange={handleImage} disabled={uploading} hidden />
        </label>
      </div>

      <div className="checkout-actions">
        <button type="submit" className="btn btn-solid">
          Save
        </button>
        <SavedTag show={saved} />
      </div>
    </form>
  );
}

function TestimonialsForm({ getValue, saveValue }) {
  const DEFAULTS = [{ name: "Priya Sharma, Pune", quote: "" }];
  const [list, setList] = useState(() => getValue("testimonials", DEFAULTS));
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const updateItem = (i, changes) => {
    setList((prev) => prev.map((item, idx) => (idx === i ? { ...item, ...changes } : item)));
  };

  const addItem = () => setList((prev) => [...prev, { name: "", quote: "" }]);
  const removeItem = (i) => setList((prev) => prev.filter((_, idx) => idx !== i));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveValue("testimonials", list);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="admin-card admin-form" onSubmit={handleSubmit}>
      <h2>Testimonials</h2>
      {error && <p className="checkout-error">{error}</p>}

      {list.map((item, i) => (
        <div className="admin-testimonial-row" key={i}>
          <label className="admin-testimonial-row__name">
            Customer Name & City
            <input
              type="text"
              value={item.name}
              onChange={(e) => updateItem(i, { name: e.target.value })}
              placeholder="Priya Sharma, Pune"
            />
          </label>
          <label className="admin-testimonial-row__quote">
            Quote
            <textarea rows={2} value={item.quote} onChange={(e) => updateItem(i, { quote: e.target.value })} />
          </label>
          <button
            type="button"
            className="admin-testimonial-row__remove"
            aria-label="Remove testimonial"
            onClick={() => removeItem(i)}
          >
            <TrashIcon width={16} height={16} />
          </button>
        </div>
      ))}

      <button type="button" className="btn btn-outline-maroon" onClick={addItem}>
        <PlusIcon width={14} height={14} /> Add Testimonial
      </button>

      <div className="checkout-actions">
        <button type="submit" className="btn btn-solid">
          Save
        </button>
        <SavedTag show={saved} />
      </div>
    </form>
  );
}

function InstagramForm({ getValue, saveValue, uploadContentImage }) {
  const [form, setForm] = useState(() => ({ handle: "", url: "", image: "", ...getValue("instagram", {}) }));
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const url = await uploadContentImage(file);
      setForm((f) => ({ ...f, image: url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveValue("instagram", form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="admin-card admin-form" onSubmit={handleSubmit}>
      <h2>Instagram Section</h2>
      {error && <p className="checkout-error">{error}</p>}

      <div className="admin-form__grid">
        <label>
          Handle (without @)
          <input
            type="text"
            value={form.handle}
            onChange={(e) => setForm({ ...form, handle: e.target.value })}
            placeholder="veeha.collections"
          />
        </label>
        <label>
          Profile URL
          <input
            type="text"
            value={form.url}
            onChange={(e) => setForm({ ...form, url: e.target.value })}
            placeholder="https://instagram.com/veeha.collections"
          />
        </label>
      </div>

      <div className="admin-form__full">
        <span className="admin-form__label-text">Banner Image</span>
        {form.image && <img src={form.image} alt="Instagram preview" className="admin-content-preview" />}
        <label className="btn btn-outline-maroon admin-upload-btn">
          {uploading ? "Uploading..." : "Upload Image"}
          <input type="file" accept="image/*" onChange={handleImage} disabled={uploading} hidden />
        </label>
      </div>

      <div className="checkout-actions">
        <button type="submit" className="btn btn-solid">
          Save
        </button>
        <SavedTag show={saved} />
      </div>
    </form>
  );
}

function CategoryBannersForm({ getValue, saveValue, uploadContentImage }) {
  const [images, setImages] = useState(() => getValue("categoryImages", {}));
  const [uploadingSlug, setUploadingSlug] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleImage = async (slug, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlug(slug);
    setError("");
    try {
      const url = await uploadContentImage(file);
      const next = { ...images, [slug]: url };
      setImages(next);
      await saveValue("categoryImages", next);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingSlug(null);
    }
  };

  return (
    <div className="admin-card admin-form">
      <h2>Category Banners</h2>
      {error && <p className="checkout-error">{error}</p>}
      <p className="admin-form__hint">
        Upload a photo for each category tile shown on the homepage and the Shop by
        Category page.
      </p>

      <div className="admin-category-banners">
        {CATEGORIES.map((cat) => (
          <div className="admin-category-banners__item" key={cat.slug}>
            {images[cat.slug] ? (
              <img src={images[cat.slug]} alt={cat.name} />
            ) : (
              <div className="admin-table__thumb admin-table__thumb--empty">No photo</div>
            )}
            <span>{cat.name}</span>
            <label className="btn btn-outline-maroon admin-upload-btn admin-upload-btn--small">
              {uploadingSlug === cat.slug ? "Uploading..." : "Upload"}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImage(cat.slug, e)}
                disabled={uploadingSlug === cat.slug}
                hidden
              />
            </label>
          </div>
        ))}
      </div>

      <SavedTag show={saved} />
    </div>
  );
}
