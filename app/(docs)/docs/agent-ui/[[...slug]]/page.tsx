import { createDocsRoute } from "@/components/docs-route";
import { agentUiSource } from "@/lib/agent-ui-source";

const route = createDocsRoute(agentUiSource, "agent-ui");

export default route.Page;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
