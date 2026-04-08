import { type WebflowClient } from "webflow-api";

import { type CollectionItem } from "webflow-api/api/index.js";
import { isRecord } from "../utils/type-guards.js";
import type { CreateBulkCollectionItemRequestBody } from "webflow-api/api/resources/collections/index.js";

interface CreateItemParams extends CreateBulkCollectionItemRequestBody {
  /** The authenticated Webflow client instance used to execute the API request. */
  client: WebflowClient;
  /** The unique identifier of the Webflow CMS Collection you want to create items to. */
  collectionId: string;
}

const normalizedFieldDataWithURL = (
  itemFieldData: CollectionItem["fieldData"],
) => {
  for (const key in itemFieldData) {
    const item: unknown = itemFieldData[key];

    if (isRecord(item) && "url" in item) {
      itemFieldData[key] = item.url;
    }
  }
};

export const createItems = async (params: CreateItemParams): Promise<void> => {
  const {
    client,
    collectionId,
    fieldData,
    isArchived = false,
    isDraft = true,
    skipInvalidFiles = true,
    cmsLocaleIds,
  } = params;

  if (Array.isArray(fieldData)) {
    for (const item of fieldData) {
      normalizedFieldDataWithURL(item);
    }
  } else {
    normalizedFieldDataWithURL(fieldData);
  }

  try {
    await client.collections.items.createItems(collectionId, {
      skipInvalidFiles,
      fieldData,
      isArchived,
      isDraft,
      ...(cmsLocaleIds && { cmsLocaleIds }),
    });

    if (Array.isArray(fieldData)) {
      console.log(
        `${collectionId}: Inserted (${fieldData.length} items) | isDraft: ${isDraft} | isArchived: ${isArchived}`,
      );
    } else {
      console.log(`${collectionId}: Inserted (${fieldData.slug})`);
    }
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
    }
  }
};
