import type { WebflowClient } from "webflow-api";
import { getCollectionItems } from "./list-items.js";
import type {
  CollectionItem,
  CollectionItemFieldData,
} from "webflow-api/api/index.js";
import {
  diffCollections,
  getCategoryTable,
  transformManagementCollection,
} from "../utils/collections.js";
import { createItems } from "./create-item.js";
import { COLLECTIONS } from "../constants/collections.js";

interface SyncCollectionParams {
  client: WebflowClient;
  targetCollectiondId: string;
  sourceCollectionId: string;
  collectionName: string;
}

export const syncCollection = async (
  params: SyncCollectionParams,
): Promise<void> => {
  const { collectionName, ...rest } = params;

  console.log(`Syncing ${collectionName}`);

  switch (collectionName) {
    case COLLECTIONS.INVESTORS:
      syncInvestorsCollection(rest);
      break;

    case COLLECTIONS.MANAGEMENT:
      syncManagementCollection(rest);
      break;

    case COLLECTIONS.ATTACHMENTS:
    case COLLECTIONS.HISTORY_EVENTS:
      syncCollectionDefault(rest);
      break;

    default:
      console.log(
        `Sync method for collection (${collectionName}) has not been implemented.`,
      );
  }
};

const syncCollectionDefault = async (
  params: Omit<SyncCollectionParams, "collectionName">,
) => {
  const { client, sourceCollectionId, targetCollectiondId } = params;

  const [sourceCollection, targetCollection] = await Promise.all([
    getCollectionItems({
      client,
      collectionId: sourceCollectionId,
      getAll: true,
    }),
    getCollectionItems({
      client,
      collectionId: targetCollectiondId,
      getAll: true,
    }),
  ]);

  const diff = diffCollections(sourceCollection.items, targetCollection.items);

  if (!diff.length) {
    console.log(`No missing items.`);
    return;
  }

  createItems({
    client,
    collectionId: targetCollectiondId,
    fieldData: diff.map((item) => item.fieldData),
  });
};

const syncInvestorsCollection = async (
  params: Omit<SyncCollectionParams, "collectionName">,
) => {
  const { client, sourceCollectionId, targetCollectiondId } = params;

  // Get categories from both collections for the publication category reference field.
  const [sourceCategory, targetCategory] = await Promise.all([
    getCollectionItems({
      client,
      collectionId: process.env.SOURCE_PUBLICATION_CATEGORY_COLLECTION ?? "",
    }),
    getCollectionItems({
      client,
      collectionId: process.env.TARGET_PUBLICATION_CATEGORY_COLLECTION ?? "",
    }),
  ]);

  const sourceCategoryTable = getCategoryTable({
    items: sourceCategory.items || [],
  });

  const targetCategoryTable = getCategoryTable({
    items: targetCategory.items || [],
    invert: true,
  });

  const [sourceInvestorsCollection, targetInvestorsCollection] =
    await Promise.all([
      getCollectionItems({
        client,
        collectionId: sourceCollectionId,
        getAll: true,
      }),
      getCollectionItems({
        client,
        collectionId: targetCollectiondId,
        getAll: true,
      }),
    ]);

  const diff = diffCollections(
    sourceInvestorsCollection.items,
    targetInvestorsCollection.items,
  );

  // Match source schema to target schema.
  const transformedFieldDatas = diff
    .sort((a, b) => (a.createdOn || "").localeCompare(b.createdOn || ""))
    .map(({ fieldData }) => {
      const sourceCategoryReferenceName =
        sourceCategoryTable[fieldData.kategoriak];

      if (!sourceCategoryReferenceName) return;

      const targetCategoryReference =
        targetCategoryTable[sourceCategoryReferenceName];

      if (!targetCategoryReference) return;

      const transformedData: CollectionItemFieldData = {
        ...fieldData,
        "categorized-only-3": fieldData["categorized-only"],
        kategoriak: targetCategoryReference,
      };

      delete transformedData["categorized-only"];

      return transformedData;
    });

  createItems({
    client,
    collectionId: targetCollectiondId,
    fieldData: transformedFieldDatas.filter((item) => !!item),
  });
};

const syncManagementCollection = async (
  params: Omit<SyncCollectionParams, "collectionName">,
) => {
  const { client, sourceCollectionId, targetCollectiondId } = params;

  const [sourceManagementCollection, targetManagementCollection] =
    await Promise.all([
      getCollectionItems({
        client,
        collectionId: sourceCollectionId,
        getAll: true,
      }),
      getCollectionItems({
        client,
        collectionId: targetCollectiondId,
        getAll: true,
      }),
    ]);

  const diff = diffCollections(
    sourceManagementCollection.items,
    targetManagementCollection.items,
  );

  const transformedFieldDatas = await transformManagementCollection({
    client,
    items: diff,
  });

  createItems({
    client,
    collectionId: targetCollectiondId,
    fieldData: transformedFieldDatas,
  });
};
