"use server";

import { ScrapedHomePage } from "@/types/scrapper/homePage";

export const getHomeData = async () => {
  const res = await fetch(
    `https://naruto-gaming-api.vercel.app/api/v1/narutogaming/home`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
  if (!res.ok) {
    return { error: true, message: "Failed to fetch data" };
  }

  const data = await res.json();
  return { error: false, data: data.data as ScrapedHomePage };
};
