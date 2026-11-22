import path from "node:path";
import * as frameworks from "../.libraries/agent-ui/source/apps/docs/lib/frameworks";
import libraries from "../libraries.json";
import { fromDirectory } from "./from-directory";

export {
  frameworkColumns,
  frameworkNames,
  frameworkNamesIntro,
  installCommands,
} from "../.libraries/agent-ui/source/apps/docs/lib/frameworks";

const docsApp = path.resolve(".libraries/agent-ui/source", libraries["agent-ui"].docs);

export const exampleFiles = (example: string) =>
  fromDirectory(docsApp, () => frameworks.exampleFiles(example));
