import { getAnimeInfoData } from "@/actions/anime-about-info";
import Breadcrumb from "@/components/Breadcrumb";
import Info from "@/components/Info";
import AnimeCharacters from "@/components/AnimeCharacters";
import AnimeRecommended from "@/components/AnimeRecommended";
import AnimeMostPopular from "@/components/AnimeMostPopular";
import CommentsSection from "@/components/comments/CommentsSection";
import { QueryClient } from "@tanstack/react-query";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

const anime = async (props: Props) => {
  const { id } = await props.params;

  const queryClient = new QueryClient();
  const data = await queryClient.fetchQuery({
    queryKey: ["animeAboutInfo", id],
    queryFn: () => getAnimeInfoData(id),
  });

  const about = data.data;

  return (
    <div className="min-h-[calc(100dvh-56px)] pt-[56px] text-white sm:pt-[70px]">
      <Breadcrumb aboutData={about?.anime} />
      <Info animeData={about} />

      <div className="page-container grid gap-10 py-10 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-12">
          <AnimeCharacters items={about?.anime.info.charactersVoiceActors} />
          <CommentsSection animeId={id} title="Discussion" />
          <AnimeRecommended items={about?.recommendedAnimes} />
        </div>
        <div className="xl:sticky xl:top-20 xl:self-start">
          <AnimeMostPopular items={about?.mostPopularAnimes} />
        </div>
      </div>
    </div>
  );
};

export default anime;
