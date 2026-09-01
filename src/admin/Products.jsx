import { useState } from "react";
import { useProducts } from "../context/ProductsContext.jsx";
import { useSiteContent } from "../context/SiteContentContext.jsx";
import { CATEGORIES, DEFAULT_SUBCATEGORIES } from "../data/products.js";
import { EditIcon, TrashIcon, PlusIcon } from "../components/Icons.jsx";

const emptyForm = {
  name: "",
  price: "",
  category: CATEGORIES[0]?.name || "",
  subType: "",
  description: "",
  images: [],
  rating: 4.7,
  isBestseller: false,
  isNewArrival: false,
};

export default function AdminProducts() {
  const { products, loading, addProduct, updateProduct, deleteProduct, toggleStock, uploadImage } =
    useProducts();
  const { getValue } = useSiteContent();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const subcategoryConfig = getValue("subcategories", DEFAULT_SUBCATEGORIES);
  const subcategoryOptions = subcategoryConfig[form.category] || [];

  // With 200+ products, showing every row at once makes the table sluggish
  // to scroll and hard to actually find anything in — search + pagination
  // keep it fast and usable regardless of catalog size.
  const PAGE_SIZE = 25;
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filteredProducts = search.trim()
    ? products.filter((p) => {
        const q = search.trim().toLowerCase();
        return (
          p.name?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.id?.toLowerCase().includes(q)
        );
      })
    : products;

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedProducts = filteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const startAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
    setShowForm(true);
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      price: product.price,
      category: product.category,
      subType: product.subType || "",
      description: product.description || "",
      images: product.images || [],
      rating: product.rating ?? 4.7,
      isBestseller: !!product.isBestseller,
      isNewArrival: !!product.isNewArrival,
    });
    setFormError("");
    setShowForm(true);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setFormError("");
    try {
      const urls = [];
      for (const file of files) {
        const url = await uploadImage(file);
        urls.push(url);
      }
      setForm((f) => ({ ...f, images: [...f.images, ...urls] }));
    } catch (err) {
      setFormError(`Image upload failed: ${err.message}`);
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
    if (!form.name || !form.price) return;
    setSaving(true);
    setFormError("");

    const payload = { ...form, price: Number(form.price), rating: Number(form.rating) || 4.7 };

    try {
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await addProduct(payload);
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      setFormError(err.message || "Something went wrong saving this product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <h1 className="admin-page__title">Products</h1>
        <button type="button" className="btn btn-solid" onClick={startAdd}>
          <PlusIcon width={16} height={16} /> Add Product
        </button>
      </div>

      {showForm && (
        <form className="admin-card admin-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Product" : "Add Product"}</h2>

          {formError && <p className="checkout-error">{formError}</p>}

          <div className="admin-form__grid">
            <label>
              Name
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label>
              Price (₹)
              <input
                type="number"
                min="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </label>
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value, subType: "" })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Subcategory (optional)
              <select
                value={form.subType}
                onChange={(e) => setForm({ ...form, subType: e.target.value })}
                disabled={subcategoryOptions.length === 0}
              >
                <option value="">
                  {subcategoryOptions.length === 0 ? "No subcategories set for this category" : "None"}
                </option>
                {subcategoryOptions.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Rating (out of 5)
              <input
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
              />
            </label>
          </div>

          <label className="admin-form__full">
            Description
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What makes this piece special — materials, styling ideas, fit..."
            />
          </label>

          <div className="admin-form__full">
            <span className="admin-form__label-text">Photos</span>
            <p className="admin-form__hint">
              First photo is the main image; the rest become the slider on the product page.
            </p>

            {form.images.length > 0 && (
              <div className="admin-image-grid">
                {form.images.map((url, i) => (
                  <div className="admin-image-grid__item" key={url}>
                    <img src={url} alt={`Product photo ${i + 1}`} />
                    {i === 0 && <span className="admin-badge admin-badge--in">Main</span>}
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
              {uploading ? "Uploading..." : "Upload Photos"}
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                disabled={uploading}
                hidden
              />
            </label>
          </div>

          <div className="admin-form__full admin-form__toggles">
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={form.isBestseller}
                onChange={(e) => setForm({ ...form, isBestseller: e.target.checked })}
              />
              Show in Bestselling Picks
            </label>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={form.isNewArrival}
                onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
              />
              Show in Newly Arrived
            </label>
          </div>

          <div className="checkout-actions">
            <button type="submit" className="btn btn-solid" disabled={saving || uploading}>
              {saving ? "Saving..." : editingId ? "Save Changes" : "Add Product"}
            </button>
            <button type="button" className="btn btn-outline-maroon" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-card">
        <div className="admin-products-toolbar">
          <input
            type="text"
            className="admin-products-search"
            placeholder="Search by name, category, or ID…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <span className="admin-table__sub">
            {filteredProducts.length} product{filteredProducts.length === 1 ? "" : "s"}
          </span>
        </div>

        {loading ? (
          <p className="admin-empty-state">Loading products…</p>
        ) : (
          <div className="admin-table-wrap">
<table className="admin-table admin-table--products">
            <colgroup>
              <col className="col-photo" />
              <col className="col-name" />
              <col className="col-category" />
              <col className="col-price" />
              <col className="col-rating" />
              <col className="col-tags" />
              <col className="col-stock" />
              <col className="col-actions" />
            </colgroup>
            <thead>
              <tr>
                <th className="admin-table__sticky-col">Photo</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Rating</th>
                <th>Tags</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagedProducts.map((p) => (
                <tr key={p.id}>
                  <td className="admin-table__sticky-col">
                    {p.images?.[0] ? (
                      <img src={p.images[0]} alt={p.name} className="admin-table__thumb" />
                    ) : (
                      <span className="admin-table__thumb admin-table__thumb--empty">No photo</span>
                    )}
                  </td>
                  <td>{p.name}</td>
                  <td>{p.category || "—"}</td>
                  <td>₹ {p.price}</td>
                  <td>★ {p.rating?.toFixed(1) ?? "4.7"}</td>
                  <td className="admin-table__tags">
                    {p.isBestseller && <span className="admin-badge admin-badge--in">Bestseller</span>}
                    {p.isNewArrival && <span className="admin-badge admin-badge--in">New</span>}
                    {!p.isBestseller && !p.isNewArrival && <span className="admin-table__dash">—</span>}
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`admin-badge admin-badge--toggle ${p.inStock === false ? "out" : "in"}`}
                      onClick={() => toggleStock(p.id).catch(() => {})}
                    >
                      {p.inStock === false ? "Out of Stock" : "In Stock"}
                    </button>
                  </td>
                  <td className="admin-table__actions">
                    <button type="button" aria-label="Edit" onClick={() => startEdit(p)}>
                      <EditIcon width={16} height={16} />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete"
                      onClick={() => {
                        if (window.confirm(`Delete "${p.name}"? This can't be undone.`)) {
                          deleteProduct(p.id).catch(() => {});
                        }
                      }}
                    >
                      <TrashIcon width={16} height={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
</div>
        )}

        {!loading && filteredProducts.length === 0 && (
          <p className="admin-empty-state">No products match "{search}".</p>
        )}

        {!loading && totalPages > 1 && (
          <div className="admin-pagination">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
            >
              ← Prev
            </button>
            <span>
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
