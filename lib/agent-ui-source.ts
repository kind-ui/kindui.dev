import * as AgentUi from "collections/agent-ui/server";
import { loader } from "fumadocs-core/source";
import { mountLibrary, sourceOptions } from "./source-options";

export const agentUiSource = loader({ "agent-ui": mountLibrary("agent-ui", AgentUi.docs) }, sourceOptions);
