import "dotenv/config";
import { WebflowClient } from "webflow-api";
import { syncCollection } from "./services/sync-collection.js";
import { COLLECTIONS } from "./constants/collections.js";

const client = new WebflowClient({
  accessToken: process.env.ACCESS_TOKEN ?? "",
});

syncCollection({
  client,
  collectionName: COLLECTIONS.HISTORY_EVENTS,
  sourceCollectionId:
    process.env.GLOSTER_DIGITAL_HISTORY_EVENT_COLLECTION_ID ?? "",
  targetCollectiondId:
    process.env.GLOSTER_BEFEKTETONEK_HISTORY_EVENT_COLLECTION_ID ?? "",
});
