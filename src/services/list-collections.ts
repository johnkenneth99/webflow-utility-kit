import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { WebflowClient } from "webflow-api";

type ListCollectionParams =
  | {
      client: WebflowClient;
      siteId: string;
      writeFile: true;
      fileName: string;
    }
  | {
      client: WebflowClient;
      siteId: string;
      writeFile?: false;
    };

export const listCollections = async (params: ListCollectionParams) => {
  const { client, siteId } = params;

  const { collections = [] } = await client.collections.list(siteId);

  if (params.writeFile) {
    const basePath = path.join(process.cwd(), "data");

    if (!existsSync(basePath)) {
      await mkdir(basePath);
    }

    const writePath = path.join(basePath, params.fileName);

    writeFile(writePath, JSON.stringify(collections))
      .then(() => console.log(`File written: ${writePath}`))
      .catch((error) => console.error(error));
  } else {
    return collections;
  }
};
