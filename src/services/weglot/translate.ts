import { WORD_TYPE } from "../../constants/weglot.js";
import { postData } from "../fetch.js";

interface TranslateValue {
  l_from: string;
  l_to: string;
  request_url: string;
  bot: number;
  preview: boolean;
  from_words: string[];
  to_words: string[];
  ids: number[];
}

export const translate = async (
  text: string = "",
  apiKey?: string,
  l_from: string = "en",
  l_to: string = "hu",
): Promise<void> => {
  if (!apiKey) {
    console.log(`Missing api key.`);
    return;
  }

  const result = await postData<TranslateValue>({
    url: `https://api.weglot.com/translate?api_key=${apiKey}`,
    payload: {
      l_from,
      l_to,
      request_url: process.env.WEGLOT_REQUEST_URL,
      words: [
        {
          t: WORD_TYPE.TEXT,
          w: text,
        },
      ],
    },
  });

  if (result.ok) {
    console.log(`Translated: ${result.value.to_words[0]}`);
  } else {
    console.error(result.error);
  }
};
