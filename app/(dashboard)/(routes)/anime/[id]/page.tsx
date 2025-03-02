import { getAnimeInfoData } from "@/actions/anime-about-info";
import Breadcrumb from "@/components/Breadcrumb";
import Info from "@/components/Info";
import { getAnimeAboutInfo } from "@/server/narutogaming/scrappers/animeAboutInfo";
import { QueryClient } from "@tanstack/react-query";

type Props = {
  params: {
    id: string;
  };
};

const anime = async (props: Props) => {
  const { id } = props.params;

  const queryClient = new QueryClient();
  const data = await queryClient.fetchQuery({
    queryKey: ["animeAboutInfo", id],
    queryFn: () => getAnimeInfoData(id),
  });

  // console.log(data.anime);

  return (
    <div className="sm:px-6 text-white sm:pt-[70px] pt-[56px] min-h-[calc(100dvh-56px)]">
      {/* Breadcrumb */}
      <Breadcrumb aboutData={data.data?.anime} />
      <Info animeData={data.data} />
    </div>
  );
};

export default anime;
