import { RootDocsLayout } from "@/components/docs-layout";
import { agentUiSource } from "@/lib/agent-ui-source";

export default function Layout({ children }: LayoutProps<"/docs/agent-ui">) {
  return <RootDocsLayout source={agentUiSource}>{children}</RootDocsLayout>;
}
