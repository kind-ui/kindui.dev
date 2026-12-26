import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/config";
import { z } from "zod";

// The root and every library workspace share this collection. A workspace can't import it from `source.config.ts`,
// which awaits the workspace's config, so the bundled config would never settle.
export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    // `added` is the library version a page first shipped in, like `0.12.0`.
    schema: pageSchema.extend({ added: z.string().optional() }),
    // Plain Markdown, so Agent UI's `<ExampleCode>` and `<Install>` show the code its remark plugin puts in their place.
    postprocess: { includeProcessedMarkdown: { output: "string" } },
  },
  meta: { schema: metaSchema },
});
