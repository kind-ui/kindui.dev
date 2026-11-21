import { RootDocsLayout } from "@/components/docs-layout";
import { overviewSource } from "@/lib/overview-source";

export default function Layout({ children }: LayoutProps<"/docs/[[...slug]]">) {
  return <RootDocsLayout source={overviewSource}>{children}</RootDocsLayout>;
}
