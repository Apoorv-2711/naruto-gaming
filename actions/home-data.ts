"use server";

import { ScrapedHomePage } from "@/types/scrapper/homePage";

export const getHomeData = async () => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/narutogaming/home`,
    {
      method: "GET",
      cache: "no-store",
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
