"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { type DialogProps } from "@radix-ui/react-dialog";

import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { CommandDialog, CommandInput, CommandSeparator } from "./ui/command";
import { useQuery } from "@tanstack/react-query";
import { getSearchSuggestion } from "@/actions/search-suggestion";
import { ScrapedAnimeSearchSuggestion } from "@/types/scrapper/animeSearchSuggestion";
import Image from "next/image";

export function SearchBar({ ...props }: DialogProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [searching, setSearching] = React.useState<string | undefined>();
  const [searchedValue, setSearchedValue] = React.useState<
    string | undefined
  >();
  const [searchedResults, setSearchedResults] = React.useState<
    ScrapedAnimeSearchSuggestion | undefined
  >();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["searchSuggestion", searchedValue],
    queryFn: async () =>
      await getSearchSuggestion(searchedValue).then((res) => {
        if (res.error) {
          setSearchedResults(undefined);
          return;
        }
        console.log(res.data, "res.data");
        setSearchedResults(res.data);
      }),
  });

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/") {
        if (
          (e.target instanceof HTMLElement && e.target.isContentEditable) ||
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement ||
          e.target instanceof HTMLSelectElement
        ) {
          return;
        }

        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const runCommand = React.useCallback((command: () => unknown) => {
    command();
    setOpen(false);
  }, []);

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      if (!searching) {
        setSearchedValue(undefined);
        setSearchedResults(undefined);
        return;
      }
      setSearchedValue(searching);
    }, 1000);
    return () => clearTimeout(timeout);
  }, [searching]);

  console.log(searchedResults, "searchedResults");

  return (
    <>
      <Button
        variant="outline"
        className={cn(
          "relative h-9 w-full justify-start rounded-[0.5rem] bg-muted/70 text-sm font-normal text-muted-foreground shadow-none sm:pr-12 md:w-40 lg:w-56 xl:w-64 dark"
        )}
        onClick={() => setOpen(true)}
        {...props}
      >
        <span className="hidden lg:inline-flex">Search Anime...</span>
        <span className="inline-flex lg:hidden">Search...</span>
        <kbd className="pointer-events-none absolute right-[0.3rem] top-[0.3rem] hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput
          placeholder="Type a anime name..."
          onValueChange={(value) => {
            setSearching(value);
          }}
          className="dark"
        />
        <div className="dark">
          <div className="space-y-2 p-4 dark">
            {searchedResults?.suggestions.map((item, idx) => (
              <React.Fragment key={idx + "__VK__AJ__NG"}>
                <div
                  className="flex flex-row justify-start items-start space-x-3 hover:bg-primary/10 rounded-lg transition-all duration-200 p-2 cursor-pointer __VK__AJ__NG"
                  onClick={() => {
                    runCommand(() => {
                      router.push(`/anime/${item.id}`);
                    });
                  }}
                >
                  <Image
                    alt={item.name ? item.name : "__VK__AJ__NG"}
                    className="w-16 h-20 rounded-md  "
                    height="1080"
                    src={item.poster ? item.poster : "/logo.png"}
                    style={{
                      aspectRatio: "75/75",
                      objectFit: "cover",
                    }}
                    width="1080"
                  />

                  <div className="flex flex-col items-start space-y-1 w-full truncate">
                    <h3 className="font-semibold text-sm">{item.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {item.jname}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.moreInfo[0]} • {item.moreInfo[1]} •{" "}
                      {item.moreInfo[2]}
                    </p>
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>

          <CommandSeparator />
        </div>
      </CommandDialog>
    </>
  );
}
