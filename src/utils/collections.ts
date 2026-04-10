import type {
  CollectionItem,
  CollectionItemFieldData,
} from "webflow-api/api/index.js";
import { getCollectionItems } from "../services/list-items.js";
import type { WebflowClient } from "webflow-api";

/**
 * Compares two collections and returns items that exist in the source collection
 * but are missing from the target collection, based on their unique slug.
 *
 * @param source - The source collection items to check.
 * @param target - The target collection items to compare against.
 * @returns An array of items present in source but not in target.
 */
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

interface TransformManagementCollectionParams {
  /** The authenticated Webflow client instance used to execute the API request. */
  client: WebflowClient;
  /** The items to transform. */
  items: CollectionItem[];
}

/**
 * Transforms the source management collection items to target's management collection.
 *
 * @param params - The transformation parameters including the Webflow client and items to transform.
 * @returns A promise that resolves to an array of transformed field data objects.
 */
export const transformManagementCollection = async (
  params: TransformManagementCollectionParams,
): Promise<CollectionItemFieldData[]> => {
  const { client, items } = params;

  const [sourceManagmentTab, targetManagmentTab] = await Promise.all([
    getCollectionItems({
      client,
      collectionId:
        process.env.GLOSTER_BEFEKTETONEK_MENEDZSMENT_TAB_COLLECTION_ID ?? "",
    }),
    getCollectionItems({
      client,
      collectionId:
        process.env.GLOSTER_DIGITAL_MENEDZSMENT_TAB_COLLECTION_ID ?? "",
    }),
  ]);

  const sourceCategoryTable = getCategoryTable({
    items: sourceManagmentTab.items || [],
  });

  const targetCategoryTable = getCategoryTable({
    items: targetManagmentTab.items || [],
    invert: true,
  });

  const transformedFieldDatas = items.map(({ fieldData }) => {
    const newTabs: string[] = fieldData["tab-2"].map((refId: string) => {
      const sourceLabel = sourceCategoryTable[refId];

      if (!sourceLabel) return;

      const targetRefId = targetCategoryTable[sourceLabel];
      return targetRefId;
    });

    const transformedData: CollectionItemFieldData = {
      ...fieldData,
      "tab-2": newTabs,
    };

    return transformedData;
  });

  return transformedFieldDatas;
};

interface GetCategoryTableParams {
  /** List of collection items to create a lookup table from. */
  items: CollectionItem[];
  /** Optional invert flag. */
  invert?: boolean;
}

/**
 * Creates a lookup table from a list of collection items.
 * By default, maps item IDs to their names. If inverted, maps names to IDs.
 *
 * @param {GetCategoryTableParams} params - Parameters including the items and an optional invert flag.
 * @returns A record mapping strings to strings (either ID to Name or Name to ID).
 */
export const getCategoryTable = (
  params: GetCategoryTableParams,
): Record<string, string> => {
  const { invert = false, items } = params;

  const table: Record<string, string> = {};

  for (const item of items) {
    if (!item.id) continue;

    if (invert) {
      table[item.fieldData.name] = item.id;
    } else {
      table[item.id] = item.fieldData.name;
    }
  }

  return table;
};
