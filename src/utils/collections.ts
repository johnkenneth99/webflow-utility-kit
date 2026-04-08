import type { CollectionItem } from "webflow-api/api/index.js";

export const diffCollections = (
  source?: CollectionItem[],
  target?: CollectionItem[],
): CollectionItem[] => {
  if (!source || !target) return [];

  const sourceSet = new Set(source.map((item) => item.fieldData.slug));

  for (const item of target) {
    const {
      fieldData: { slug },
    } = item;

    if (sourceSet.has(slug)) {
      sourceSet.delete(slug);
    }
  }
  const data = source.filter((item) => sourceSet.has(item.fieldData.slug));

  console.log(`Collection difference (${data.length})`);

  return data;
};
