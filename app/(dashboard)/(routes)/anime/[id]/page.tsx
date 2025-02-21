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
    queryFn: () => getAnimeAboutInfo(id),
  });

  console.log(data.anime);

  return (
    <div>
      <Info animeData={data} />
    </div>
  );
};

export default anime;
