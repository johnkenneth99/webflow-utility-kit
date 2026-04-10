import type {
  CollectionItem,
  CollectionItemFieldData,
} from "webflow-api/api/index.js";
import { getCollectionItems } from "../services/list-items.js";
import type { WebflowClient } from "webflow-api";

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
  items: CollectionItem[];
}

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

export const getCategoryTable = (params: {
  items: CollectionItem[];
  invert?: boolean;
}): Record<string, string> => {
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
