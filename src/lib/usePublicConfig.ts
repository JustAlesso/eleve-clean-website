"use client";
import { useEffect, useState } from "react";
import { defaultPricing, type Pricing } from "@/config/pricing";
import { defaultSchedule, type Schedule } from "./data/types";
import { publicApi } from "./api";

/** Current prices and schedule (as edited in the admin). Starts with defaults. */
export function usePublicConfig() {
  const [cfg, setCfg] = useState<{ pricing: Pricing; schedule: Schedule; loaded: boolean }>({ pricing: defaultPricing, schedule: defaultSchedule, loaded: false });
  useEffect(() => {
    let live = true;
    publicApi.config().then((c) => {
      if (live && c && "pricing" in c) setCfg({ pricing: c.pricing, schedule: c.schedule, loaded: true });
    });
    return () => { live = false; };
  }, []);
  return cfg;
}
