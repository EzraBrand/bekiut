import { Link } from "wouter";
import { BreadcrumbNavigation, breadcrumbHelpers } from "@/components/navigation/breadcrumb-navigation";
import { useSEO, generateSEOData } from "@/hooks/use-seo";
import { PageShell, PageHeader, PageSection } from "@/components/layout";

import { SUGGESTED_PAGES } from "@workspace/shared-data/suggested-pages";
import { getTractateSlug } from "@workspace/shared-data/tractates";

export default function SuggestedPages() {
  // Set up SEO
  useSEO(generateSEOData.suggestedPages());

  return (
    <PageShell>
      {/* Breadcrumb Navigation */}
      <BreadcrumbNavigation items={breadcrumbHelpers.suggestedPages()} />

      {/* Page title */}
      <PageHeader category="talmud-bavli" title="Famous Talmud Pages">
        <p className="text-muted-foreground max-w-3xl">
          Start your Talmud journey with these essential teachings, famous stories, and foundational concepts. 
          Perfect introduction for new learners.
        </p>
      </PageHeader>

      {/* Suggested Pages Grid */}
      <PageSection>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {SUGGESTED_PAGES.map((page, index) => (
              <Link 
                key={index}
                href={`/talmud/${getTractateSlug(page.tractate)}/${page.folio}`}
                className="block border border-border rounded bg-background p-3 hover:bg-secondary"
              >
                <div className="text-primary dark:text-[#5b9fc5] font-medium text-sm mb-1">
                  {page.tractate} {page.folio}
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-2 leading-tight">
                  {page.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {page.description}
                </p>
              </Link>
            ))}
          </div>
      </PageSection>

    </PageShell>
  );
}