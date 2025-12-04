// translator.js
import axios from "axios";

export const translator = async (text, targetLanguage = "hi") => {
  try {
    const res = await axios.get("https://api.mymemory.translated.net/get", {
      params: {
        q: text,
        langpair: `en|${targetLanguage}`,
      },
    });
    return res.data.responseData.translatedText;
  } catch (error) {
    // console.error("Translation error:", error);
    return text; // fallback to original
  }
};
