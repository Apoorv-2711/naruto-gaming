import { getAnimeEpisodes } from "@/server/narutogaming/scrappers/animeEpisodes";
import { QueryClient } from "@tanstack/react-query";
import VideoPlayer from "./components/video-player";
import { getEpisodeServers } from "@/server/narutogaming/scrappers/episodeServers";
import Episodes from "./components/episodes";

type Props = {
  params: {
    id: string;
  };
  searchParams: {
    ep: string;
  };
};

export default async function page({ params, searchParams }: Props) {
  const { id } = params;

  const queryClient = new QueryClient();

  const episodes = await queryClient.fetchQuery({
    queryKey: ["animeWatchInfo", id, searchParams.ep],
    queryFn: async () => await getAnimeEpisodes(id),
    staleTime: 0,
  });

  const episode = searchParams.ep
    ? `${id}?ep=${searchParams.ep}`
    : episodes.episodes[0].episodeId;

  console.log(episode, "episode");

  const episodeServer = await queryClient.fetchQuery({
    queryKey: ["episodeServerInfo", episode, id],
    queryFn: async () => await getEpisodeServers(`${episode}`),
    staleTime: 0,
  });

  console.log(episodeServer);

  return (
    <div className="text-white px-5 min-h-dvh pb-52">
      <div className="mb-4 text-center pt-16 ">
        <h1 className="text-2xl font-bold mb-2">Advanced Video Player</h1>
        <p className="text-sm text-gray-600">
          Work Under Progress, If you can see this, then it&apos;s working. Want
          to help?{" "}
          <a href="https://twitter.com/Apoorv2711" className="text-media-brand">
            Dm me on Twitter 😊
          </a>
        </p>
      </div>
      <div className="grid sm:grid-cols-3 gap-12 mt-6 justify-center items-center mx-auto">
        <Episodes episodes={episodes} episodeServer={episodeServer} />
        <VideoPlayer episodeServer={episodeServer} />
      </div>
    </div>
  );
}
