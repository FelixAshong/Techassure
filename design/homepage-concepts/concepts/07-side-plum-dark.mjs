import { page } from "../kit.mjs";

export default page({
  "id": "sideplum",
  "name": "Plum Sidebar",
  "why": "A dark plum sidebar on the left, no cart column, so products get five to a row. The slider has the tab rail along the bottom.",
  "refs": [
    "04 sidebar layout",
    "03 top bar + header",
    "03 stage hero as a slider",
    "05 trust bar",
    "02 category cards",
    "05 trending tabs",
    "01 Shop by Brand",
    "05 cards (Best Deals, Recommended, Deals of the Day)",
    "03 flash + new arrivals",
    "02 ideas",
    "01 GH₵3,400 swap offer",
    "02 hero as Deal of the Day",
    "02 exclusive deals + subscribe",
    "03 footer"
  ],
  "hero": "rail",
  "layout": "side",
  "sideDark": true,
  "vars": {
    "em": "linear-gradient(90deg,#EBA6F7,#07BFF5)",
    "acc": "#640368",
    "acc-2": "#8A1E9A",
    "tint": "#F7EEF9",
    "night": "#1A0620",
    "hero": "radial-gradient(70% 120% at 75% 40%,#4A1460 0%,#22072E 45%,#0E0414 100%)",
    "stage-floor": "#3A1050",
    "flash": "linear-gradient(110deg,#1A0620,#3E0A4E 60%,#640368)",
    "newarr": "linear-gradient(110deg,#FBF3FC,#F1E2F5)",
    "promo": "linear-gradient(100deg,#2A0636,#640368 55%,#8A1E9A)",
    "ex": "linear-gradient(120deg,#4A2A88,#179DDA)",
    "spot-block": "linear-gradient(160deg,#8A1E9A,#640368 55%,#3E0247)",
    "fh": "\"Plus Jakarta Sans\",system-ui,sans-serif",
    "fb": "\"Plus Jakarta Sans\",system-ui,sans-serif",
    "hw": "800",
    "page": "#F8F6FA"
  }
});
