import { useEffect } from "react";

// Sets the browser tab title and the page description for each page.
export function usePage(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | Free Detail Guy` : "Free Detail Guy | Free car details around Phoenix";
    if (description) {
      document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    }
  }, [title, description]);
}
