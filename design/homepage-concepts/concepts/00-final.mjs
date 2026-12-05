import { page } from "../kit.mjs";

// The client's pick: design 03 (Ocean Boxed) with the slider from design 02,
// the two offer cards moved under Ideas, and the swap offer moved above Exclusive Deals.
export default page({
  "id": "final",
  "name": "Your Pick",
  "why": "Design 03 (Ocean Boxed) with the slider from design 02: full width, with tabs along the bottom to jump to a slide. The Swap &amp; Sell and UK used cards now sit under Ideas for Your Next Upgrade, and Swap &amp; save (Up to GH₵3,400 off) sits right above Exclusive Deals and Get the Latest Tech &amp; Deals.",
  "refs": ["03 Ocean Boxed colours and sections", "02 slider with tab rail", "offer cards under Ideas", "swap offer above Exclusive Deals + subscribe"],
  "hero": "rail",
  "order": ["trust", "cats", "trending", "brands", "bestDeals", "banners", "recommended", "ideas", "offers", "spotlight", "dayDeals", "swap", "pair"],
  "vars": {
    "acc": "#0E7FC0",
    "acc-2": "#179DDA",
    "tint": "#E7F5FC",
    "night": "#04192C",
    "hero": "radial-gradient(70% 120% at 75% 40%,#0F5E93 0%,#082F52 48%,#041526 100%)",
    "stage-floor": "#0E4C78",
    "flash": "linear-gradient(110deg,#041526,#0B3B63 60%,#0E7FC0)",
    "newarr": "linear-gradient(110deg,#EEF8FD,#DDF1FB)",
    "promo": "linear-gradient(100deg,#06325A,#0E7FC0 55%,#22B4EE)",
    "ex": "linear-gradient(120deg,#640368,#4A2A88)",
    "spot-block": "linear-gradient(160deg,#22B4EE,#0E7FC0 55%,#06325A)",
    "fh": "\"DM Sans\",system-ui,sans-serif",
    "fb": "\"DM Sans\",system-ui,sans-serif",
    "r": "18px"
  }
});
