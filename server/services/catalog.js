import { isStaff } from '../middleware/auth.js';

/** A pack option. Prices are not shown: the website takes no orders. */
export function serializeVariant(v, user) {
  const out = {
    id: v.id,
    name: v.name,
    packSize: v.packSize,
    unit: v.unit,
    netWeight: v.netWeight,
    piecesPerPack: v.piecesPerPack,
  };
  if (isStaff(user)) Object.assign(out, { sku: v.sku, isActive: v.isActive, sortOrder: v.sortOrder });
  return out;
}

export function serializeProduct(p, user, { full = false } = {}) {
  const variants = (p.variants || [])
    .filter((v) => isStaff(user) || v.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
    .map((v) => serializeVariant(v, user));
  const out = {
    id: p.id,
    name: p.name,
    slug: p.slug,
    shortDescription: p.shortDescription,
    images: p.images || [],
    isFeatured: p.isFeatured,
    category: p.category ? { id: p.category.id, name: p.category.name, slug: p.category.slug } : null,
    variants,
    storageType: p.storageType,
  };
  if (full || isStaff(user)) {
    Object.assign(out, {
      description: p.description,
      ingredients: p.ingredients,
      allergens: p.allergens,
      storageInstructions: p.storageInstructions,
      preparation: p.preparation,
      shelfLife: p.shelfLife,
      fssaiInfo: p.fssaiInfo,
      youtubeId: p.youtubeId || null,
      cookingSteps: p.cookingSteps || null,
    });
  }
  if (isStaff(user)) Object.assign(out, { sku: p.sku, isActive: p.isActive, sortOrder: p.sortOrder, categoryId: p.categoryId });
  return out;
}
