import { useCallback, useEffect, useState } from "react";

type MediaQueryResult = {
  matches: boolean;
  isLoading: boolean;
};

export function useMediaQuery(query: string): MediaQueryResult {
  const [matches, setMatches] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleChange = useCallback((event: MediaQueryListEvent) => {
    setMatches(event.matches);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    setMatches(mediaQuery.matches);
    setIsLoading(false);

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [query, handleChange]);

  return { matches, isLoading };
}

export function useIsMobile(): MediaQueryResult {
  return useMediaQuery("(max-width: 767px)");
}

export function useIsTablet(): MediaQueryResult {
  return useMediaQuery("(min-width: 768px) and (max-width: 1023px)");
}

export function useIsDesktop(): MediaQueryResult {
  return useMediaQuery("(min-width: 1024px)");
}
