import { createDocsRoute } from "@/components/docs-route";
import { chartsSource } from "@/lib/charts-source";

const route = createDocsRoute(chartsSource, "charts");

export default route.Page;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
