import * as Charts from "collections/charts/server";
import { loader } from "fumadocs-core/source";
import { mountLibrary, sourceOptions } from "./source-options";

export const chartsSource = loader({ charts: mountLibrary("charts", Charts.docs) }, sourceOptions);
