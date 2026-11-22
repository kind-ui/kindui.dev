import config from "../.libraries/agent-ui/source/apps/docs/source.config";
import { fromDirectory } from "./from-directory";

export { docs } from "../docs.collection";

type Transformer = (tree: unknown, file: { cwd: string }) => unknown;
type Attacher = (this: unknown, options?: unknown) => Transformer;
type Plugin = Attacher | [Attacher, unknown];

// Runs each remark transformer's synchronous work from its file's workspace, Agent UI's docs app.
const inWorkspace = (plugin: Plugin) => {
  const [attacher, options] = Array.isArray(plugin) ? plugin : [plugin];
  return function (this: unknown): Transformer {
    const transformer = attacher.call(this, options);
    return (tree, file) => fromDirectory(file.cwd, () => transformer(tree, file));
  };
};

const mdxOptions = config.mdxOptions as { remarkPlugins: Plugin[] };

export default {
  ...config,
  mdxOptions: { ...mdxOptions, remarkPlugins: mdxOptions.remarkPlugins.map(inWorkspace) },
};
