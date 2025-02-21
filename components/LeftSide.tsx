import LatestEpisodes from "./LatestEpisodes";
import NewOnNarutoWatch from "./NewOnNarutoWatch";
import TopUpcoming from "./TopUpcoming";
import EstimateSchedule from "./EstimateSchedule";
import { currentDate, generateDateList } from "@/util/generateDate";
import { QueryClient } from "@tanstack/react-query";
import { getHomePage } from "@/server/narutogaming/scrappers/homepage";
import { getHomeData } from "@/actions/home-data";

const LeftSide = async () => {
  const dateList = generateDateList();
  const date = currentDate();
  // const estimateSchedule = await fetch(
  //   `https://api-aniwatch.onrender.com/anime/schedule?date=${date}`
  // );
  const queryClient = new QueryClient();
  const data = await queryClient.fetchQuery({
    queryKey: ["homePage"],
    queryFn: () => getHomeData(),
  });
  // const estimateScheduleData = await estimateSchedule.json();
  const latestEpisodeData = data.data && data.data.latestEpisodeAnimes;
  const newOnNarutoWatchData = data.data && data.data.latestEpisodeAnimes;
  const topUpcomingData = data.data && data.data.topUpcomingAnimes;

  return (
    <div className="xl:w-3/4 w-full px-4">
      <LatestEpisodes latestEpisodeData={latestEpisodeData} />
      <NewOnNarutoWatch newOnNarutoWatchData={newOnNarutoWatchData} />
      {/* <EstimateSchedule
        estimateScheduleData={estimateScheduleData}
        dateList={dateList}
        currentDate={date}
      /> */}
      <TopUpcoming topUpcomingData={topUpcomingData} />
    </div>
  );
};

export default LeftSide;
