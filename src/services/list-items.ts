import type { WebflowClient } from "webflow-api";
import type {
  CollectionItem,
  CollectionItemList,
} from "webflow-api/api/index.js";
import type { ItemsListItemsRequest } from "webflow-api/api/resources/collections/index.js";
import type { Items } from "webflow-api/api/resources/collections/resources/items/client/Client.js";

interface GetCollectionItemsParams {
  /** The authenticated Webflow client instance used to execute the API request. */
  client: WebflowClient;
  /** The unique identifier of the Webflow CMS Collection you want to fetch items from. */
  collectionId: string;
  /**
   * Additional query parameters for the request, such as pagination (limit, offset),
   * sorting, or filtering criteria defined by the Webflow API.
   */
  request?: ItemsListItemsRequest;
  /** HTTP-specific configuration options for the underlying request (e.g., custom headers, timeouts, or retries). */
  requestOptions?: Items.RequestOptions;
  /**
   * When set to `true`, automatically handle pagination (iterating through offsets)
   * to fetch and return all items in the collection. Defaults to `false` if not provided.
   */
  getAll?: boolean;
}

const MAX_LIMIT = 100;

export const getCollectionItems = async (
  params: GetCollectionItemsParams,
): Promise<CollectionItemList> => {
  const {
    client,
    collectionId,
    request,
    requestOptions,
    getAll = false,
  } = params;

  if (getAll) {
    // Initial request to get the total number of items in the collection.
    const { pagination } = await client.collections.items.listItems(
      collectionId,
      { offset: 0, limit: 1 },
      requestOptions,
    );

    const result: CollectionItem[] = [];

    let offset = 0;
    let total = 0;

    if (pagination && pagination.total) {
      total = pagination.total;
      console.log(`${collectionId}: Total items in collection(${total})`);
    }

    while (offset < total) {
      const { items } = await client.collections.items.listItems(
        collectionId,
        { offset, limit: MAX_LIMIT, ...request },
        requestOptions,
      );

      if (items) {
        result.push(...items);
      }

      offset += MAX_LIMIT;
    }

    const data: CollectionItemList = {
      items: result,
      ...(!!pagination && { pagination }),
    };

    console.log(`${collectionId}: Total items retrieved (${result.length})`);

    return data;
  } else {
    const data = await client.collections.items.listItems(
      collectionId,
      { offset: 0, limit: MAX_LIMIT, ...request },
      requestOptions,
    );

    console.log(
      `${collectionId}: Total items retrieved (${data.items?.length || 0})`,
    );
    return data;
  }
};
