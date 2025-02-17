import { getAnimeEpisodes } from "@/server/narutogaming/scrappers/animeEpisodes";
import { QueryClient } from "@tanstack/react-query";
import VideoPlayer from "./components/video-player";
import { getEpisodeServers } from "@/server/narutogaming/scrappers/episodeServers";
import Episodes from "./components/episodes";
import { getAnimeAboutInfo } from "@/server/narutogaming/scrappers/animeAboutInfo";
import Breadcrumb from "@/components/Breadcrumb";
import HeroSection from "./components/hero-section";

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

  const animeAboutData = await queryClient.fetchQuery({
    queryKey: ["animeAboutInfo", id],
    queryFn: () => getAnimeAboutInfo(id),
    staleTime: Infinity,
  });

  // const episodeServer = await queryClient.fetchQuery({
  //   queryKey: ["episodeServerInfo", episode, id],
  //   queryFn: async () => await getEpisodeServers(`${episode}`),
  //   staleTime: 0,
  // });

  return (
    // <div className="text-white px-5 min-h-dvh pb-52">
    //   <div className="grid sm:grid-cols-3 gap-12 mt-6 justify-center items-center mx-auto">
    //
    //     <VideoPlayer episodeServer={episodeServer} />
    //   </div>
    // </div>
    <div className="min-h-dvh px-6 text-white pt-24 ">
      {/* Breadcrumb */}
      <Breadcrumb aboutData={animeAboutData.anime} />

      <div className="flex flex-col lg:flex-row gap-4 p-4 bg-[#13131f]/60">
        <HeroSection
          id={id}
          searchParams={searchParams}
          aboutData={animeAboutData}
        />

        {/* <div className="flex-1 order-1 lg:order-2">
          <div className="relative aspect-video bg-gray-900 mb-4">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-6l8QayC0MIkYZUe3q6bieuY8xYIRSa.png"
              alt="Video Player"
              fill
              className="object-cover"
              priority
            />

            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              <div className="flex items-center gap-4">
                <Button size="icon" variant="ghost">
                  <Play className="w-6 h-6" />
                </Button>
                <Button size="icon" variant="ghost">
                  <Volume2 className="w-6 h-6" />
                </Button>
                <div className="text-sm">02:03 / 24:37</div>
                <div className="flex-1 h-1 bg-gray-700 rounded-full">
                  <div className="w-[8%] h-full bg-pink-500 rounded-full" />
                </div>
                <Button size="icon" variant="ghost">
                  <Settings className="w-6 h-6" />
                </Button>
                <Button size="icon" variant="ghost">
                  <Expand className="w-6 h-6" />
                </Button>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 p-4 rounded-lg">
            <div className="flex flex-wrap gap-4 mb-4">
              <Button variant="outline" size="sm">
                <MonitorPlay className="w-4 h-4 mr-2" />
                Auto Play On
              </Button>
              <Button variant="outline" size="sm">
                Auto Next On
              </Button>
              <Button variant="outline" size="sm">
                Auto Skip Intro On
              </Button>
            </div>

            <Tabs defaultValue="sub">
              <TabsList className="mb-4">
                <TabsTrigger value="sub">SUB</TabsTrigger>
                <TabsTrigger value="dub">DUB</TabsTrigger>
              </TabsList>
              <TabsContent value="sub">
                <div className="flex gap-2">
                  <Button variant="secondary">HD-1</Button>
                  <Button variant="outline">HD-2</Button>
                </div>
              </TabsContent>
              <TabsContent value="dub">
                <div className="flex gap-2">
                  <Button variant="outline">HD-1</Button>
                  <Button variant="outline">HD-2</Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <div className="w-full lg:w-80 order-3">
          <Card className="bg-gray-900 p-4">
            <div className="aspect-[2/3] relative mb-4">
              <Image
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-6l8QayC0MIkYZUe3q6bieuY8xYIRSa.png"
                alt="One Piece Cover"
                fill
                className="object-cover rounded-lg"
              />
            </div>

            <h1 className="text-2xl font-bold mb-2">One Piece</h1>

            <div className="flex flex-wrap gap-2 mb-4">
              <Badge variant="outline">PG-13</Badge>
              <Badge variant="outline">HD</Badge>
              <Badge className="bg-green-600">1122</Badge>
              <Badge variant="outline">1108</Badge>
              <Badge variant="outline">TV</Badge>
              <Badge variant="outline">24m</Badge>
            </div>

            <p className="text-sm text-gray-400 mb-4">
              Gold Roger was known as the "Pirate King," the strongest and most
              infamous being to have sailed the Grand Line. The capture and
              execution of Roger by the World Government brought a change
              throughout the world. His last words before his death revealed
              the...
              <Button variant="link" className="px-0">
                + More
              </Button>
            </p>

            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold">9.4</span>
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                </div>
                <Button>Vote now</Button>
              </div>

              <div className="text-sm text-gray-400 mb-2">
                What do you think about this anime?
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1">
                  😢 Boring
                </Button>
                <Button variant="outline" className="flex-1">
                  😊 Great
                </Button>
                <Button variant="outline" className="flex-1">
                  🤩 Amazing
                </Button>
              </div>
            </div>

            <Button className="w-full" variant="secondary">
              <MessageCircle className="w-4 h-4 mr-2" />
              Comments
            </Button>
          </Card>
        </div> */}
      </div>
    </div>
  );
}
