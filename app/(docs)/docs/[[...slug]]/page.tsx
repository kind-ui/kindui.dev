import { createDocsRoute } from "@/components/docs-route";
import { overviewSource } from "@/lib/overview-source";

const route = createDocsRoute(overviewSource);

export default route.Page;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
