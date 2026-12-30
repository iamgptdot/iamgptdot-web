import { inspect } from "./inspect.js";
import { Issue, check, maxFile, tooLarge } from "./zip.js";

self.onmessage = async ({ data: file }) => {
  try {
    check(/\.docx$/i.test(file.name), "Choose a Word file ending in .docx.");
    check(file.size <= maxFile, tooLarge);
    const result = await inspect(new Uint8Array(await file.arrayBuffer()));
    self.postMessage({ result });
  } catch (error) {
    // Parser exceptions can contain document text. Never echo or log them.
    self.postMessage({
      error:
        error instanceof Issue
          ? error.message
          : "This file could not be read. Check the DOCX format and limits.",
    });
  }
};
