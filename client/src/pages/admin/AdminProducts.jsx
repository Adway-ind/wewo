import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Upload, Package, ChefHat } from 'lucide-react';
import { api, errorMessage } from '../../services/api';
import { useToast } from '../../context/AppContext';
import { Badge, Empty, ErrorNote, Field, Loading, Notice, usePageTitle } from '../../components/ui';
import { ProductImage } from '../../components/ProductArt';
import { AdminTitle } from './AdminLayout';

export function ProductsAdmin() {
  usePageTitle('Products');
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/products').then(({ data }) => setProducts(data.products)).catch((e) => setError(errorMessage(e))); }, []);
  return (
    <>
      <AdminTitle kicker="Website" icon={Package} title="Products" actions={<Link to="/admin/products/new" className="btn-navy"><Plus className="h-4 w-4" /> New product</Link>}>
        Products shown on the website, with their packs and details.
      </AdminTitle>
      <ErrorNote>{error}</ErrorNote>
      {!products ? <Loading /> : !products.length ? <Empty title="No products yet" /> : (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {products.map((p) => (
            <Link key={p.id} to={`/admin/products/${p.id}`} className="card flex gap-4 p-4 hover:border-gold">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-off"><ProductImage product={p} imgClassName="object-[center_70%]" /></div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-extrabold text-navy">{p.name} {!p.isActive && <Badge status="in_progress">Hidden</Badge>}</p>
                <p className="text-xs text-muted">{p.sku} · {p.variants.length} pack(s)</p>
                <ul className="mt-2 space-y-0.5 text-xs">
                  {p.variants.map((v) => (
                    <li key={v.id} className="flex justify-between gap-2">
                      <span className="truncate">{v.name}</span>
                      <span className="shrink-0 text-muted">{[v.packSize, v.netWeight].filter(Boolean).join(' · ')}{v.isActive ? '' : ' · hidden'}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

const EMPTY_PRODUCT = { name: '', slug: '', sku: '', categoryId: '', shortDescription: '', description: '', ingredients: '', allergens: '', storageInstructions: '', preparation: '', shelfLife: '', fssaiInfo: '', videoUrl: '', stepsEn: '', stepsHi: '', stepsMl: '', storageType: 'unknown', isActive: true, isFeatured: false, sortOrder: 0 };
const STEP_FIELDS = [['en', 'stepsEn', 'English', 'Heat a pan on medium flame.'], ['hi', 'stepsHi', 'Hindi (हिन्दी)', 'तवे को मध्यम आंच पर गरम करें।'], ['ml', 'stepsMl', 'Malayalam (മലയാളം)', 'പാൻ ഇടത്തരം തീയിൽ ചൂടാക്കുക.']];
/** The form keeps video and steps as plain text; the API gets { videoUrl, cookingSteps: { en, hi, ml } }. */
const toForm = (p) => ({
  ...EMPTY_PRODUCT,
  ...Object.fromEntries(Object.entries(p).filter(([k]) => k in EMPTY_PRODUCT).map(([k, x]) => [k, x ?? ''])),
  videoUrl: p.youtubeId ? `https://youtu.be/${p.youtubeId}` : '',
  ...Object.fromEntries(STEP_FIELDS.map(([lang, key]) => [key, (p.cookingSteps?.[lang] || []).join('\n')])),
});
const toBody = (f) => ({ ...f, cookingSteps: Object.fromEntries(STEP_FIELDS.map(([lang, key]) => [lang, f[key]])) });
const EMPTY_VARIANT = { name: '', sku: '', packSize: '', unit: '', netWeight: '', piecesPerPack: '', isActive: true, sortOrder: 0 };

function VariantRow({ variant, onSaved }) {
  const toast = useToast();
  const [v, setV] = useState(() => ({ ...EMPTY_VARIANT, ...Object.fromEntries(Object.entries(variant).map(([k, x]) => [k, x ?? ''])) }));
  const [error, setError] = useState('');
  const set = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  async function save() {
    setError('');
    try { const { data } = await api.put(`/admin/variants/${variant.id}`, v); onSaved(data.product); toast('Pack saved'); } catch (err) { setError(errorMessage(err)); }
  }
  async function remove() {
    if (!window.confirm(`Delete the pack "${variant.name}"? This cannot be undone.`)) return;
    setError('');
    try { const { data } = await api.delete(`/admin/variants/${variant.id}`); onSaved(data.product); toast('Pack deleted'); } catch (err) { setError(errorMessage(err)); }
  }
  return (
    <div className="rounded-2xl border border-line p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Pack name"><input className="input" value={v.name} onChange={set('name')} /></Field>
        <Field label="SKU"><input className="input" value={v.sku} onChange={set('sku')} /></Field>
        <Field label="Pack size"><input className="input" placeholder="e.g. 10 pcs" value={v.packSize} onChange={set('packSize')} /></Field>
        <Field label="Net weight"><input className="input" placeholder="e.g. 500 g" value={v.netWeight} onChange={set('netWeight')} /></Field>
        <Field label="Pieces per pack"><input className="input" type="number" min="1" value={v.piecesPerPack} onChange={set('piecesPerPack')} /></Field>
        <Field label="Unit"><input className="input" placeholder="pack" value={v.unit} onChange={set('unit')} /></Field>
        <Field label="Sort order"><input className="input" type="number" value={v.sortOrder} onChange={set('sortOrder')} /></Field>
        <label className="flex items-end gap-2 pb-3 text-sm font-semibold text-navy"><input type="checkbox" checked={v.isActive} onChange={set('isActive')} /> Show on website</label>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <button className="btn-navy" onClick={save}>Save pack</button>
        <button type="button" className="btn-ghost text-red-700" onClick={remove}><Trash2 className="h-4 w-4" /> Delete pack</button>
      </div>
      <div className="mt-2"><ErrorNote>{error}</ErrorNote></div>
    </div>
  );
}

export function ProductEdit() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const toast = useToast();
  usePageTitle(isNew ? 'New product' : 'Edit product');
  const [product, setProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [categories, setCategories] = useState([]);
  const [newVariant, setNewVariant] = useState(null);
  const [error, setError] = useState('');

  const apply = useCallback((p) => {
    setProduct(p);
    setForm(toForm(p));
  }, []);
  useEffect(() => {
    api.get('/admin/categories').then(({ data }) => setCategories(data.categories));
    if (!isNew) api.get(`/admin/products/${id}`).then(({ data }) => apply(data.product)).catch((e) => setError(errorMessage(e)));
  }, [id, isNew, apply]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      if (isNew) {
        const { data } = await api.post('/admin/products', toBody(form));
        toast('Product created. Now add its packs.');
        navigate(`/admin/products/${data.product.id}`, { replace: true });
      } else {
        const { data } = await api.put(`/admin/products/${id}`, toBody(form));
        apply(data.product);
        toast('Product saved');
      }
    } catch (err) { setError(errorMessage(err)); }
  }

  async function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    try { const { data } = await api.post(`/admin/products/${id}/images`, fd); apply(data.product); toast('Photo added'); } catch (err) { toast(errorMessage(err), 'error'); }
    e.target.value = '';
  }

  async function addVariant(e) {
    e.preventDefault();
    try { const { data } = await api.post(`/admin/products/${id}/variants`, newVariant); apply(data.product); setNewVariant(null); toast('Pack added'); } catch (err) { toast(errorMessage(err), 'error'); }
  }

  if (!isNew && !product && !error) return <Loading />;

  return (
    <>
      <Link to="/admin/products" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-navy"><ArrowLeft className="h-4 w-4" /> Products</Link>
      <AdminTitle title={isNew ? 'New product' : product?.name}>{!isNew && <Link to={`/products/${product?.slug}`} className="underline">View on website</Link>}</AdminTitle>
      <ErrorNote>{error}</ErrorNote>

      <form onSubmit={save} className="card grid gap-4 p-5 lg:grid-cols-3">
        <Field label="Name *"><input className="input" required value={form.name} onChange={set('name')} /></Field>
        <Field label="URL slug" hint="Leave empty to use the name"><input className="input" value={form.slug} onChange={set('slug')} /></Field>
        <Field label="Product code / SKU"><input className="input" value={form.sku} onChange={set('sku')} /></Field>
        <Field label="Category">
          <select className="input" value={form.categoryId} onChange={set('categoryId')}><option value="">None</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </Field>
        <Field label="Storage type" hint="Courier stays off until this is known">
          <select className="input" value={form.storageType} onChange={set('storageType')}><option value="unknown">Not confirmed</option><option value="ambient">Ambient</option><option value="chilled">Chilled</option><option value="frozen">Frozen</option></select>
        </Field>
        <Field label="Sort order"><input className="input" type="number" value={form.sortOrder} onChange={set('sortOrder')} /></Field>
        <Field label="Short description" className="lg:col-span-3"><input className="input" maxLength={300} value={form.shortDescription} onChange={set('shortDescription')} /></Field>
        <Field label="Full description" className="lg:col-span-3"><textarea className="input min-h-28" value={form.description} onChange={set('description')} /></Field>
        <Notice className="lg:col-span-3">Fill these only with details WEWO has verified. Empty fields are simply left off the product page.</Notice>
        <Field label="Ingredients"><textarea className="input" value={form.ingredients} onChange={set('ingredients')} /></Field>
        <Field label="Allergens"><textarea className="input" value={form.allergens} onChange={set('allergens')} /></Field>
        <Field label="Storage instructions"><textarea className="input" value={form.storageInstructions} onChange={set('storageInstructions')} /></Field>
        <Field label="Preparation"><textarea className="input" value={form.preparation} onChange={set('preparation')} /></Field>
        <Field label="Shelf life / best before"><input className="input" value={form.shelfLife} onChange={set('shelfLife')} /></Field>
        <Field label="FSSAI / labelling"><input className="input" value={form.fssaiInfo} onChange={set('fssaiInfo')} /></Field>
        <div className="border-t border-line pt-4 lg:col-span-3">
          <h2 className="flex items-center gap-2 font-extrabold text-navy"><ChefHat className="h-5 w-5 text-gold-600" /> How to cook</h2>
          <p className="mt-1 text-sm text-muted">Shown on the product page with the video. Write one step on each line. Leave a language empty to hide it.</p>
        </div>
        <Field label="YouTube video link" className="lg:col-span-3" hint="Paste the link from YouTube's Share button, e.g. https://youtu.be/…">
          <input className="input" inputMode="url" placeholder="https://www.youtube.com/watch?v=…" value={form.videoUrl} onChange={set('videoUrl')} />
        </Field>
        {STEP_FIELDS.map(([lang, key, label, example]) => (
          <Field key={key} label={`Steps in ${label}`} hint={`${form[key].split('\n').filter((l) => l.trim()).length} steps`}>
            <textarea lang={lang} className="input min-h-44 leading-relaxed" placeholder={`${example}\n…`} value={form[key]} onChange={set(key)} />
          </Field>
        ))}
        <div className="flex flex-wrap gap-6 text-sm font-semibold text-navy lg:col-span-3">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.isActive} onChange={set('isActive')} /> Show on website</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.isFeatured} onChange={set('isFeatured')} /> Featured on home page</label>
        </div>
        <div className="lg:col-span-3"><button className="btn-navy">{isNew ? 'Create product' : 'Save product'}</button></div>
      </form>

      {!isNew && product && (
        <>
          <section className="card mt-6 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-extrabold text-navy">Photos</h2>
              <label className="btn-outline cursor-pointer"><Upload className="h-4 w-4" /> Add photo<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={upload} /></label>
            </div>
            {!product.images.length ? <p className="mt-3 text-sm text-muted">No photos yet. The website shows an illustration until you add one.</p> : (
              <div className="mt-4 flex flex-wrap gap-3">
                {product.images.map((src) => (
                  <div key={src} className="relative h-28 w-28 overflow-hidden rounded-xl border border-line">
                    <img src={src} alt="" className="h-full w-full object-cover" />
                    <button className="absolute right-1 top-1 rounded-full bg-white p-1.5 text-red-600 shadow" aria-label="Remove photo" onClick={async () => { const { data } = await api.delete(`/admin/products/${id}/images`, { data: { url: src } }); apply(data.product); }}><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card mt-6 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-extrabold text-navy">Pack options</h2>
              {!newVariant && <button className="btn-outline" onClick={() => setNewVariant({ ...EMPTY_VARIANT })}><Plus className="h-4 w-4" /> Add pack</button>}
            </div>
            <div className="mt-4 space-y-4">
              {product.variants.map((v) => <VariantRow key={v.id} variant={v} onSaved={apply} />)}
              {newVariant && (
                <form onSubmit={addVariant} className="grid gap-3 rounded-2xl border-2 border-dashed border-gold p-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Field label="Pack name *"><input className="input" required value={newVariant.name} onChange={(e) => setNewVariant({ ...newVariant, name: e.target.value })} placeholder="e.g. Family pack" /></Field>
                  <Field label="SKU"><input className="input" value={newVariant.sku} onChange={(e) => setNewVariant({ ...newVariant, sku: e.target.value })} /></Field>
                  <Field label="Pack size"><input className="input" placeholder="e.g. 10 pcs" value={newVariant.packSize} onChange={(e) => setNewVariant({ ...newVariant, packSize: e.target.value })} /></Field>
                  <Field label="Net weight"><input className="input" placeholder="e.g. 500 g" value={newVariant.netWeight} onChange={(e) => setNewVariant({ ...newVariant, netWeight: e.target.value })} /></Field>
                  <div className="flex gap-2 sm:col-span-2 lg:col-span-4"><button className="btn-navy">Add pack</button><button type="button" className="btn-ghost" onClick={() => setNewVariant(null)}>Cancel</button></div>
                </form>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}
