import { page } from "../kit.mjs";

export default page({
  "id": "graphite",
  "name": "Graphite",
  "why": "Black and graphite, like Apple resellers, with cyan accents. The slider shows product thumbnails on the right to pick a slide. Squarer corners and a dark footer.",
  "refs": [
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
  "hero": "thumbs",
  "vars": {
    "acc": "#0A86BF",
    "acc-2": "#07BFF5",
    "tint": "#E8F6FC",
    "soft": "#F1F2F4",
    "night": "#0B0C0F",
    "hero": "radial-gradient(70% 120% at 75% 40%,#2B2F38 0%,#131418 50%,#08090B 100%)",
    "stage-floor": "#2A2D35",
    "flash": "linear-gradient(110deg,#08090B,#1E2027 60%,#33363F)",
    "newarr": "linear-gradient(110deg,#F3F4F6,#E7E9EE)",
    "promo": "linear-gradient(100deg,#0B0C0F,#22252C 55%,#3A3E48)",
    "ex": "linear-gradient(120deg,#0A86BF,#07BFF5)",
    "spot-block": "linear-gradient(160deg,#3A3E48,#16181D)",
    "fh": "\"Jost\",system-ui,sans-serif",
    "fb": "\"Jost\",system-ui,sans-serif",
    "r": "10px",
    "rs": "6px"
  },
  "footDark": true,
  "css": ".kit.t-graphite .hero h1 em{background:linear-gradient(90deg,#fff,#07BFF5);-webkit-background-clip:text;background-clip:text}"
});
