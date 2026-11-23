import { docs } from "collections/server";
import { loader } from "fumadocs-core/source";
import { sourceOptions } from "./source-options";

export const overviewSource = loader({ root: docs.toFumadocsSource() }, sourceOptions);
