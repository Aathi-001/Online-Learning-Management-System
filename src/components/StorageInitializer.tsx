"use client";

import { useEffect } from "react";
import { initializeStorage } from "@/lib/storage";

/** Seeds LocalStorage on the first visit. Renders nothing. */
export function StorageInitializer() {
  useEffect(() => {
    initializeStorage();
  }, []);

  return null;
}
