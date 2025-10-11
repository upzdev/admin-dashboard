declare module "tiptap-markdown" {
  import { Extension } from "@tiptap/core";

  export interface MarkdownStorage {
    getMarkdown: () => string;
  }

  export const Markdown: Extension<Record<string, never>, MarkdownStorage>;
}

declare module "@tiptap/core" {
  interface Storage {
    markdown?: {
      getMarkdown: () => string;
    };
  }
}
