import "dotenv/config";
import { WebflowClient } from "webflow-api";
import { syncCollection } from "./services/sync-collection.js";
import { COLLECTIONS } from "./constants/collections.js";

const client = new WebflowClient({
  accessToken: process.env.ACCESS_TOKEN ?? "",
});

syncCollection({
  client,
  collectionName: COLLECTIONS.INVESTORS,
  sourceCollectionId:
    process.env.GLOSTER_BEFEKTETONEK_BEFEKTETOKNEK_COLLECTION_ID ?? "",
  targetCollectiondId:
    process.env.GLOSTER_DIGITAL_BEFEKTETOKNEK_COLLECTION_ID ?? "",
});
