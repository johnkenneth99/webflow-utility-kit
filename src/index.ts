import "dotenv/config";
import { translate } from "./services/weglot/translate.js";

const COMMANDS = {
  TRANSLATE: "translate",
} as const;

const main = () => {
  const [_node_path, _file_path, command, ...rest] = process.argv;

  switch (command) {
    case COMMANDS.TRANSLATE:
      const [text] = rest;
      translate(text, process.env.WEGLOT_API_KEY);
      break;
    default:
      console.log(`Unknown command: ${command}`);
  }
};

main();
