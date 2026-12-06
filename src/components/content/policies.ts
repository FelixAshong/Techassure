import { STORE } from "@/lib/store-info";

/**
 * Store policies. These are sensible defaults written for techassure's model
 * (new + UK used devices, swaps, pickup at UPSA). The owner should review them
 * before launch — they are content, not legal advice.
 */
export type Policy = { slug: string; title: string; summary: string; sections: { heading: string; body: string[] }[] };

export const POLICIES: Policy[] = [
  {
    slug: "warranty-returns",
    title: "Warranty & returns",
    summary: "What's covered, for how long, and how to return a device.",
    sections: [
      {
        heading: "Warranty",
        body: [
          "Every product carries a 1-year warranty: brand new, UK used and refurbished devices, and accessories. Where the manufacturer's warranty is longer, that applies.",
          "On UK used and refurbished devices it covers battery, display, charging and core functions.",
          "Warranty does not cover physical or liquid damage, unauthorised repairs, or software modified by third parties.",
        ],
      },
      {
        heading: "7-day fault returns",
        body: [
          "If a device develops a fault within 7 days of purchase, bring it back with the receipt and all accessories. We'll repair, replace or refund it after a quick inspection.",
          "Sealed brand-new items that are unopened can be exchanged within 7 days.",
        ],
      },
      {
        heading: "How to claim",
        body: [
          `Visit us at ${STORE.address}, ${STORE.city} with your order number, or call/WhatsApp ${STORE.phoneDisplay}. Most claims are assessed the same day.`,
        ],
      },
    ],
  },
  {
    slug: "delivery",
    title: "Delivery & pickup",
    summary: "Free pickup in Accra or Kumasi, or delivery across Ghana by our own riders.",
    sections: [
      {
        heading: "Store pickup — free",
        body: [`Collect from our ${STORE.branches.map((b) => `${b.city} branch (${b.place})`).join(" or ")} during opening hours (${STORE.hours}). Choose the branch at checkout. We'll call when your order is ready. You can inspect your device before you pay on pickup.`],
      },
      {
        heading: "Delivery by our own rider",
        body: [
          "Our own techassure riders bring your order: usually the same or next day in Greater Accra, and 1–3 working days in other regions.",
          "The delivery fee isn't added at checkout. When your package is ready and handed to our rider, we send you the fee by SMS, WhatsApp and email, and it shows on the Track Order page. You pay the rider when it arrives.",
          "At checkout you can add your house number or gate, another number the rider can call, and a note for the rider.",
        ],
      },
      { heading: "Tracking", body: ["Track any order on our Track Order page with your order number and phone number."] },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy policy",
    summary: "What we collect, why, and your rights under Ghana's Data Protection Act, 2012 (Act 843).",
    sections: [
      {
        heading: "What we collect",
        body: [
          "Contact details you give us (name, phone, email), delivery address, order and trade-in history, and account credentials (passwords are stored hashed, never in plain text).",
          "We do not store card numbers — card payments are handled by our payment partner.",
        ],
      },
      {
        heading: "How we use it",
        body: ["To process orders and swaps, contact you about them, provide warranty service, and — only if you subscribe — send offers. We never sell your data."],
      },
      {
        heading: "Cookies & local storage",
        body: ["We use one essential cookie to keep you signed in, and your browser's local storage for your cart, wishlist and compare list. No advertising trackers are used."],
      },
      {
        heading: "Your rights",
        body: [`You can ask to see, correct or delete your data, or unsubscribe at any time. Contact ${STORE.phoneDisplay} or use our contact page.`],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of sale",
    summary: "The terms that apply when you buy, swap or sell with techassure.",
    sections: [
      {
        heading: "Prices & availability",
        body: ["Prices are in Ghana cedis (GH₵) and may change without notice. Orders are confirmed once stock is reserved; if an item becomes unavailable we'll contact you and refund any payment."],
      },
      {
        heading: "Payment",
        body: ["Online orders are paid by Mobile Money (MTN MoMo, Telecel Cash or AT Money), or with cash or MoMo on pickup or delivery. In our stores we also take cards and bank transfer; bank-transfer orders are confirmed when funds arrive."],
      },
      {
        heading: "Swaps & trade-ins",
        body: [
          "Online estimates are indicative. The final offer is made after a free in-store inspection and must be accepted before the swap is completed.",
          "Devices must be legally owned, unlocked from iCloud / Google accounts, and not reported lost or stolen. Valid ID is required.",
        ],
      },
      {
        heading: "Warranty",
        body: ["See our Warranty & returns policy for coverage and how to claim."],
      },
    ],
  },
];
