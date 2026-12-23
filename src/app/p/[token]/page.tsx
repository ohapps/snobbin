import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PublicGroupView from "@/components/PublicGroup/PublicGroupView";
import { getGroupAttributeSummary } from "@/server/utils/group/get-group-attribute-summary";
import { getPublicGroup } from "@/server/utils/share/get-public-group";
import { getPublicItems } from "@/server/utils/share/get-public-items";
import { parsePublicSearchParams } from "@/server/utils/share/parse-public-search-params";

/*
 * A shared group, open to anyone with the link and read-only. The token is
 * checked on every request, so turning a link off takes effect immediately.
 *
 * Don't add a `loading.tsx` here: it makes Next start the response before
 * `notFound()` runs, so dead links would return 200 instead of 404.
 */

interface Props {
  params: { token: string };
  searchParams: Record<string, string | string[] | undefined>;
}

// Shared by the metadata and the page, so it is loaded once per request.
const loadGroup = cache(getPublicGroup);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const group = await loadGroup(params.token);
  if (!group) notFound();

  const title = `${group.name} | Snobbin`;
  const { description } = group;
  return {
    title,
    description,
    // Shown in previews when the link is sent in a text or email.
    openGraph: {
      title: group.name,
      description,
      siteName: "Snobbin",
      type: "website",
      images: group.pictureUrl ? [group.pictureUrl] : undefined,
    },
    // Meant for people who were given the link, not for search engines.
    robots: { index: false, follow: false },
  };
}

const PublicGroupPage = async ({ params, searchParams }: Props) => {
  const group = await loadGroup(params.token);
  if (!group?.id) notFound();

  const {
    searchParams: cleanParams,
    page,
    attributeFilters,
  } = parsePublicSearchParams(
    searchParams,
    group.attributes.map((attribute) => attribute.id),
  );

  const [paginatedResults, attributeSummary] = await Promise.all([
    getPublicItems(group.id, {
      page,
      keyword: cleanParams.keyword,
      sortBy: cleanParams.sortBy,
      status: cleanParams.status,
      attributeFilters,
    }),
    getGroupAttributeSummary(group),
  ]);

  return (
    <PublicGroupView
      group={group}
      paginatedResults={paginatedResults}
      attributeSummary={attributeSummary}
      searchParams={cleanParams}
    />
  );
};

export default PublicGroupPage;
