import { RootDocsLayout } from "@/components/docs-layout";
import { chartsSource } from "@/lib/charts-source";

export default function Layout({ children }: LayoutProps<"/docs/charts">) {
  return <RootDocsLayout source={chartsSource}>{children}</RootDocsLayout>;
}
