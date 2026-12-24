import { useQuery } from "@tanstack/react-query";

import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchPostsByClientId } from "@/services/posts/postsService";
import { buildClientCards } from "@/utils/clients/clientCards";

// How it goes for a client right now, in four cards. "Coming up" below shows the error when the posts do not load
export function ClientNumbers({ client, plans }) {
  // Fetch the posts of the client using the posts API
  const posts = useQuery({
    queryKey: QUERY_KEYS.CLIENT_POSTS(client.id),
    queryFn: () => fetchPostsByClientId(client.id),
  });

  return <StatsCards cards={buildClientCards(client, posts.data, plans)} isLoading={posts.isPending} />;
}
