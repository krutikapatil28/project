import { useState } from "react";
import { useSiteContent } from "../context/SiteContentContext.jsx";
import { CATEGORIES } from "../data/products.js";
import { TrashIcon, PlusIcon } from "../components/Icons.jsx";

const TABS = ["Hero Banner", "About Section", "Testimonials", "Instagram", "Category Banners"];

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
    const images = Array.isArray(saved.images) && saved.images.length > 0
      ? saved.images
      : saved.image
      ? [saved.image]
      : [];
    return { heading: "", subtext: "", caption: "", captionTag: "", ...saved, images };
  });
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleImages = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setError("");
    try {
      const urls = [];
      for (const file of files) {
        const url = await uploadContentImage(file);
        urls.push(url);
      }
      setForm((f) => ({ ...f, images: [...f.images, ...urls] }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeImage = (url) => {
    setForm((f) => ({ ...f, images: f.images.filter((img) => img !== url) }));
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
      <div className="admin-form__grid">
        <label>
          Caption
          <input
            type="text"
            value={form.caption}
            onChange={(e) => setForm({ ...form, caption: e.target.value })}
            placeholder="Carry a legacy that never fades."
          />
        </label>
        <label>
          Caption Tag
          <input
            type="text"
            value={form.captionTag}
            onChange={(e) => setForm({ ...form, captionTag: e.target.value })}
            placeholder="#GoldLikeSilver"
          />
        </label>
      </div>

      <div className="admin-form__full">
        <span className="admin-form__label-text">Banner Images (slider)</span>
        <p className="admin-form__hint">
          Upload one or more photos — with more than one, the homepage banner
          automatically rotates through them. Drag order with the arrows; the
          first photo shows first.
        </p>

        {form.images.length > 0 && (
          <div className="admin-image-grid">
            {form.images.map((url, i) => (
              <div className="admin-image-grid__item" key={url}>
                <img src={url} alt={`Hero slide ${i + 1}`} />
                {i === 0 && <span className="admin-badge admin-badge--in">First</span>}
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
                  <button type="button" onClick={() => removeImage(url)} aria-label="Remove photo">
                    <TrashIcon width={14} height={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <label className="btn btn-outline-maroon admin-upload-btn">
          {uploading ? "Uploading..." : "Upload Image(s)"}
          <input
            type="file"
            accept="image/*"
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
