"use client";

import { CssdaHome } from "./components/cssda/CssdaHome";
import { PageLayoutRoot, usePageLayout } from "./lib/use-page-layout";

/** Homepage: CSS Design Awards–inspired editorial portfolio gallery. Full deck lives at /Introduce. */
export default function Home() {
	const pageLayout = usePageLayout();

	return (
		<PageLayoutRoot layout={pageLayout}>
			<CssdaHome />
		</PageLayoutRoot>
	);
}
