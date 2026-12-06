"use client";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Heart,
  Home,
  MessageCircle,
  Minus,
  Plus,
  RefreshCcw,
  ShieldCheck,
  ShoppingBag,
  Camera,
  Star,
  Store,
  Truck,
} from "lucide-react";
import { useCart } from "@/features/cart/store";
import { toast } from "@/features/toast/store";
import { usePurchase } from "@/features/use-purchase";
import { swatchFor } from "@/lib/colors";
import { formatGHS as formatPrice, percentOff } from "@/lib/money";
import { photoShowsColor } from "@/lib/product";
import { optionParts, optionRows, variantFor } from "@/lib/variant-options";
import { STORE } from "@/lib/store-info";
import { CATEGORIES, CONDITIONS, type CategorySlug, type Product, type ProductCardDTO } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { SwapDialog, type SwapResult } from "./SwapDialog";
import styles from "./ProductDetailPage.module.css";

const TABS = [
  { id: "description", label: "Description" },
  { id: "specification", label: "Specification" },
  { id: "delivery", label: "Delivery & warranty" },
  { id: "reviews", label: "Reviews" },
] as const;
type TabId = (typeof TABS)[number]["id"];

/** Devices we take in trade (the trade-in price list covers phones, MacBooks and iPads). */
const SWAPPABLE: CategorySlug[] = ["phones", "laptops", "tablets"];

type Props = {
  product: Product;
  card: ProductCardDTO;
  related: ProductCardDTO[];
  /** "Frequently bought together" items. */
  bundle: ProductCardDTO[];
  /** Cut-off (close-up) photos and where they meet the frame, e.g. "center bottom". */
  photoFits: Record<string, string>;
  reviews: React.ReactNode;
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Product page (design 04 "Bundle Beside the Details"): gallery and buy box on top, with colour
 * swatches and a Buy it now / Swap & save choice; tabs below with the bundle box beside them.
 */
export function ProductDetailPage({ product, card, related, bundle, photoFits, reviews }: Props) {
  const [activeImage, setActiveImage] = useState(0);
  const [tab, setTab] = useState<TabId>("description");
  const [mode, setMode] = useState<"buy" | "swap">("buy");
  const [swapOpen, setSwapOpen] = useState(false);
  const [swap, setSwap] = useState<SwapResult | null>(null);
  const [picked, setPicked] = useState<string[]>(() => bundle.slice(0, 1).map((b) => b.id));
  const addLine = useCart((s) => s.add);
  const p = usePurchase(product, card);
  // The chosen colour's photos when it has any (named "-<colour>"), otherwise every photo.
  const colorShots = p.color ? product.images.filter((src) => photoShowsColor(src, p.color!)) : [];
  const gallery = colorShots.length ? colorShots : product.images;
  const shown = gallery[activeImage] ?? gallery[0];
  // Under the big photo, after this colour's photos: one photo of each other colour, to switch to it.
  const otherColors = colorShots.length
    ? product.colors.flatMap((c) => {
        const src = c === p.color ? undefined : product.images.find((img) => photoShowsColor(img, c));
        return src ? [{ color: c, src }] : [];
      })
    : [];
  const discount = percentOff(p.variant.price, p.variant.compareAtPrice);
  const category = CATEGORIES.find((c) => c.slug === product.category);
  const canSwap = SWAPPABLE.includes(product.category);
  const picks = bundle.filter((b) => picked.includes(b.id));
  const bundleTotal = p.variant.price + picks.reduce((s, b) => s + b.price, 0);
  const range = (min: number, max: number) => (min === max ? formatPrice(max) : `${formatPrice(min)} – ${formatPrice(max)}`);

  const chooseColor = (c: string) => {
    p.setColor(c);
    // The gallery switches to that colour's photos (e.g. ".../iphone-12-blue-pair.png"); start on its first.
    setActiveImage(0);
  };
  // Hover zoom on full product shots (mouse only, see CSS): magnify around the pointer by moving the zoom origin with it.
  const aimZoom = (e: MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--zoom-x", `${((e.clientX - box.left) / box.width) * 100}%`);
    e.currentTarget.style.setProperty("--zoom-y", `${((e.clientY - box.top) / box.height) * 100}%`);
  };
  const openReviews = () => {
    setTab("reviews");
    document.getElementById("product-info")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const addBundle = () => {
    if (!p.inStock) return;
    addLine(
      { productId: card.id, variantId: p.variant.id, variantLabel: p.variant.label, color: p.color, slug: product.slug, name: card.title, image: card.image, unitPrice: p.variant.price },
      p.qty,
    );
    for (const b of picks) {
      addLine({ productId: b.id, variantId: b.defaultVariantId, variantLabel: b.defaultVariantLabel, color: b.defaultColor, slug: b.slug, name: b.title, image: b.image, unitPrice: b.price });
    }
    toast({
      title: "Added to cart",
      description: picks.length ? `${card.title} + ${picks.length} item${picks.length === 1 ? "" : "s"}` : card.title,
      action: { label: "View cart", href: "/cart" },
    });
  };

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <div className={`container ${styles.breadcrumbInner}`}>
          <Link href="/" className={styles.crumb}>
            <Home size={16} />
            Home
          </Link>
          <ChevronRight size={12} />
          <Link href="/shop" className={styles.crumb}>
            Shop
          </Link>
          {category && (
            <>
              <ChevronRight size={12} />
              <Link href={`/shop?category=${category.slug}`} className={styles.crumb}>
                {category.name}
              </Link>
            </>
          )}
          <ChevronRight size={12} />
          <span className={styles.crumbActive}>{product.name}</span>
        </div>
      </nav>

      <div className={`container ${styles.content}`}>
        <section className={styles.hero}>
          <div className={styles.gallery}>
            <div className={styles.stage} onMouseMove={gallery.length && !photoFits[shown] ? aimZoom : undefined}>
              <span className={discount ? styles.tagDeal : styles.tag}>{discount ? `-${discount}%` : CONDITIONS[product.condition]}</span>
              <button
                type="button"
                className={styles.fav}
                onClick={p.toggleWishlist}
                aria-pressed={p.inWishlist}
                aria-label={p.inWishlist ? "Remove from wishlist" : "Save to wishlist"}
              >
                <Heart size={18} fill={p.inWishlist ? "currentColor" : "none"} />
              </button>
              {gallery.length ? (
                <Image
                  src={shown}
                  alt={`${product.name}${p.color ? `, ${p.color}` : ""}`}
                  fill
                  sizes="(max-width: 900px) 92vw, 1280px"
                  className={photoFits[shown] ? styles.stageImgFlush : styles.stageImg}
                  style={{ objectPosition: photoFits[shown] }}
                  loading="eager"
                  fetchPriority="high"
                />
              ) : (
                // No gallery photos yet. The card image is never used here (e.g. colour line-ups are for cards only).
                <div className={styles.noPhoto}>
                  <Camera size={34} aria-hidden />
                  <b>Photos coming soon</b>
                  <small>We&apos;re taking fresh photos of this {product.name}.</small>
                </div>
              )}
              {product.warrantyMonths === 12 && (
                <Image src="/images/badges/warranty-1-year.png" alt="1 year warranty" width={480} height={300} className={styles.warrantyBadge} />
              )}
            </div>
            {gallery.length + otherColors.length > 1 && (
              <div className={styles.thumbs}>
                {gallery.map((src, index) => (
                  <button
                    key={src}
                    type="button"
                    className={index === activeImage ? styles.thumbOn : styles.thumb}
                    onClick={() => setActiveImage(index)}
                    aria-label={`Photo ${index + 1} of ${gallery.length}`}
                    aria-current={index === activeImage}
                  >
                    <Image src={src} alt="" fill sizes="76px" className={photoFits[src] ? styles.thumbFlush : undefined} style={{ objectPosition: photoFits[src] }} />
                  </button>
                ))}
                {otherColors.map(({ color, src }) => (
                  <button key={color} type="button" className={styles.thumbColor} onClick={() => chooseColor(color)} aria-label={`Show ${color}`}>
                    <span className={styles.thumb}>
                      <Image src={src} alt="" fill sizes="76px" className={photoFits[src] ? styles.thumbFlush : undefined} style={{ objectPosition: photoFits[src] }} />
                    </span>
                    <small>{color}</small>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={styles.detail}>
            <div className={styles.heading}>
              <p className={styles.rating}>
                <span className={styles.stars} aria-hidden>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={15} fill={i < Math.round(product.rating) ? "#EBC80C" : "none"} color={product.reviewCount ? "#EBC80C" : "#cfd6e1"} />
                  ))}
                </span>
                {product.reviewCount > 0 ? (
                  <button type="button" onClick={openReviews}>
                    {product.rating.toFixed(1)} · {product.reviewCount.toLocaleString("en-GH")} review{product.reviewCount === 1 ? "" : "s"}
                  </button>
                ) : (
                  <>
                    <span>No reviews yet</span>
                    <button type="button" onClick={openReviews}>
                      Be the first to review
                    </button>
                  </>
                )}
              </p>
              <h1 className={styles.title}>{product.name}</h1>
              <dl className={styles.meta}>
                <div>
                  <dt>SKU</dt>
                  <dd>{p.variant.sku}</dd>
                </div>
                <div>
                  <dt>Availability</dt>
                  <dd className={p.inStock ? styles.inStock : styles.outStock}>
                    {p.inStock ? (p.variant.stock <= 3 ? `Only ${p.variant.stock} left` : "In stock") : "Out of stock"}
                  </dd>
                </div>
                <div>
                  <dt>Brand</dt>
                  <dd>{product.brand}</dd>
                </div>
                <div>
                  <dt>Condition</dt>
                  <dd>{CONDITIONS[product.condition]}</dd>
                </div>
              </dl>
            </div>

            <div>
              <div className={styles.prices}>
                <span className={styles.price}>{formatPrice(p.variant.price)}</span>
                {p.variant.compareAtPrice && <s className={styles.priceOld}>{formatPrice(p.variant.compareAtPrice)}</s>}
                {discount !== undefined && <span className={styles.offBadge}>{discount}% OFF</span>}
              </div>
              {p.variant.compareAtPrice && <p className={styles.save}>You save {formatPrice(p.variant.compareAtPrice - p.variant.price)}</p>}
            </div>
            {product.summary && <p className={styles.summary}>{product.summary}</p>}

            {optionRows(product.variants, category?.option ?? "Option").map((row, ri) => (
              <div key={row.name + ri} className={styles.option}>
                <span className={styles.optionLabel}>{row.name}</span>
                <div className={styles.chips} role="radiogroup" aria-label={row.name}>
                  {row.values.map((value) => {
                    // The variant this choice leads to (keeps the other choices where it can).
                    const target = variantFor(product.variants, p.variant, ri, value)!;
                    const on = optionParts(p.variant.label)[ri] === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        disabled={target.stock === 0}
                        className={on ? styles.chipOn : styles.chip}
                        onClick={() => p.selectVariant(target.id)}
                      >
                        <strong>{value}</strong>
                        <span>{target.stock === 0 ? "Sold out" : formatPrice(target.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {product.colors.length > 0 && (
              <div className={styles.option}>
                <span className={styles.optionLabel}>
                  Colour: <strong>{p.color}</strong>
                </span>
                <div className={styles.chips} role="radiogroup" aria-label="Colour">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={c === p.color}
                      className={c === p.color ? styles.swatchOn : styles.swatch}
                      onClick={() => chooseColor(c)}
                    >
                      <i style={{ background: swatchFor(c) }} aria-hidden />
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {canSwap && (
              <div className={styles.modes} role="group" aria-label="Buy it or swap for it">
                <button type="button" className={mode === "buy" ? styles.modeOn : styles.mode} aria-pressed={mode === "buy"} onClick={() => setMode("buy")}>
                  Buy it now
                  <small>{formatPrice(p.variant.price)}</small>
                </button>
                <button
                  type="button"
                  className={mode === "swap" ? styles.modeSwapOn : styles.mode}
                  aria-pressed={mode === "swap"}
                  aria-haspopup="dialog"
                  onClick={() => (swap ? setMode("swap") : setSwapOpen(true))}
                >
                  Swap &amp; save
                  <small>{swap ? `${swap.device} sent` : "Trade in your old device"}</small>
                </button>
              </div>
            )}

            {mode === "buy" || !swap ? (
              <div className={styles.ctaRow}>
                <div className={styles.qty}>
                  <button type="button" aria-label="Decrease quantity" onClick={() => p.setQty(p.qty - 1)}>
                    <Minus size={16} />
                  </button>
                  <output aria-live="polite">{pad(p.qty)}</output>
                  <button type="button" aria-label="Increase quantity" onClick={() => p.setQty(p.qty + 1)}>
                    <Plus size={16} />
                  </button>
                </div>
                <button type="button" className={styles.addCart} onClick={p.add} disabled={!p.inStock}>
                  <ShoppingBag size={19} />
                  {p.inStock ? "Add to bag" : "Sold out"}
                </button>
                <button type="button" className={styles.buyNow} onClick={p.buyNow} disabled={!p.inStock}>
                  Buy now
                </button>
              </div>
            ) : (
              <div className={styles.swapDone}>
                <CheckCircle2 size={20} aria-hidden />
                <div>
                  <strong>Swap request {swap.number} sent</strong>
                  {swap.estimate.max > 0 ? (
                    <>
                      <p>
                        Your {swap.device}: worth about <b className={styles.green}>{range(swap.estimate.min, swap.estimate.max)}</b>
                      </p>
                      <p>
                        You pay about{" "}
                        <b>{range(Math.max(0, p.variant.price - swap.estimate.max), Math.max(0, p.variant.price - swap.estimate.min))}</b> after a quick
                        check at the branch.
                      </p>
                    </>
                  ) : (
                    <p>Your {swap.device}: we&apos;ll call you with a price.</p>
                  )}
                  <a
                    href={`${STORE.whatsapp}?text=${encodeURIComponent(`Hi ${STORE.name}, about my swap ${swap.number} for the ${product.name}.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle size={15} /> WhatsApp us about it
                  </a>
                </div>
              </div>
            )}

            <div className={styles.utility}>
              <button type="button" onClick={p.toggleWishlist} aria-pressed={p.inWishlist}>
                <Heart size={16} fill={p.inWishlist ? "currentColor" : "none"} /> {p.inWishlist ? "Saved" : "Add to wishlist"}
              </button>
              <button type="button" onClick={p.toggleCompare} aria-pressed={p.inCompare}>
                <ArrowLeftRight size={16} /> {p.inCompare ? "In compare" : "Add to compare"}
              </button>
              <a className={styles.waLink} href={`${STORE.whatsapp}?text=${encodeURIComponent(`Hi ${STORE.name}, I have a question about the ${product.name}.`)}`} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={16} /> Help on WhatsApp {STORE.phoneDisplay}
              </a>
            </div>

          </div>

          {/* Supporting info: under the photos on wide screens, after the buy buttons on phones. */}
          <div className={styles.extras}>
            <div className={styles.deliveryBox}>
              <p className={styles.boxTitle}>
                <Truck size={18} /> Delivery &amp; pickup
              </p>
              <ul>
                {STORE.branches.map((b) => (
                  <li key={b.city}>
                    <Store size={16} />
                    <span>
                      <b>Collect free, {b.city}:</b> {b.place}
                    </span>
                  </li>
                ))}
                <li>
                  <Truck size={16} />
                  <span>
                    <b>Delivery by our own rider:</b>{" "}we send you the price by SMS, WhatsApp and email when it&apos;s on its way, and you pay
                    the rider when it arrives.
                  </span>
                </li>
                <li>
                  <Clock size={16} />
                  <span>Open {STORE.hours}</span>
                </li>
              </ul>
            </div>

            <div className={styles.payRow}>
              <span>Pay with</span>
              {STORE.payment.networks.map((n) => (
                <Image key={n.name} src={n.logo} alt={n.name} title={n.name} width={44} height={44} className={styles.payLogo} />
              ))}
            </div>
          </div>
        </section>

        <ul className={styles.trust}>
          {product.warrantyMonths > 0 && (
            <li>
              <ShieldCheck size={18} /> {product.warrantyMonths === 12 ? "1 year" : `${product.warrantyMonths} month`} warranty
            </li>
          )}
          <li>
            <RefreshCcw size={18} /> Swap &amp; save
          </li>
          <li>
            <Truck size={18} /> Delivery across Ghana
          </li>
          <li>
            <Store size={18} /> {STORE.branches.map((b) => b.city).join(" & ")} branches
          </li>
        </ul>

        <div className={bundle.length ? styles.infoWithBundle : undefined}>
          <section className={styles.info} id="product-info">
            <div className={styles.tabs} role="tablist" aria-label="Product information">
              {TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={tab === item.id}
                  aria-controls="product-tabpanel"
                  className={tab === item.id ? styles.tabActive : styles.tab}
                  onClick={() => setTab(item.id)}
                >
                  {item.id === "reviews" ? `Reviews (${product.reviewCount})` : item.label}
                </button>
              ))}
            </div>

            <div className={styles.infoBody} role="tabpanel" id="product-tabpanel" aria-labelledby={`tab-${tab}`}>
              {tab === "description" && (
                <div className={styles.text}>
                  {/* The portal's rule: a blank line starts a new paragraph. */}
                  {product.description
                    .split(/\n\s*\n/)
                    .map((para) => para.trim())
                    .filter(Boolean)
                    .map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                </div>
              )}
              {tab === "specification" && (
                <table className={styles.spec}>
                  <tbody>
                    {[
                      ...Object.entries(product.specs),
                      ["Brand", product.brand],
                      ["Condition", CONDITIONS[product.condition]],
                      ...(product.colors.length ? [["Colours", product.colors.join(", ")]] : []),
                      [category?.option ?? "Options", product.variants.map((v) => v.label).join(", ")],
                      ...(product.warrantyMonths ? [["Warranty", `${product.warrantyMonths} months`]] : []),
                    ]
                      .filter(([k], i, all) => all.findIndex(([x]) => x === k) === i)
                      .map(([k, v]) => (
                        <tr key={k}>
                          <th scope="row">{k}</th>
                          <td>{v}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              )}
              {tab === "delivery" && (
                <ul className={styles.checkList}>
                  {STORE.branches.map((b) => (
                    <li key={b.city}>
                      <CheckCircle2 size={17} /> <span><b>Pickup in {b.city}:</b> free, {b.place} ({STORE.hours})</span>
                    </li>
                  ))}
                  <li>
                    <CheckCircle2 size={17} />{" "}
                    <span>
                      <b>Delivery:</b> by our own rider, usually same or next day in Greater Accra and 1 to 3 days elsewhere.
                    </span>
                  </li>
                  <li>
                    <CheckCircle2 size={17} />{" "}
                    <span>
                      <b>Delivery fee:</b> not added at checkout. We send it by SMS, WhatsApp and email when your order goes out (it&apos;s on
                      the Track order page too), and you pay the rider when it arrives.
                    </span>
                  </li>
                  <li>
                    <CheckCircle2 size={17} />{" "}
                    <span>
                      <b>Warranty:</b>{" "}
                      {product.warrantyMonths ? `${product.warrantyMonths} months against manufacturing faults` : "Tested before sale; 7-day fault return"}
                    </span>
                  </li>
                  <li>
                    <CheckCircle2 size={17} /> <span>Inspect before you pay on pickup</span>
                  </li>
                </ul>
              )}
              {tab === "reviews" && reviews}
            </div>
          </section>

          {bundle.length > 0 && (
            <aside className={styles.bundle} aria-labelledby="bundle-title">
              <h2 id="bundle-title">Frequently bought together</h2>
              <ul>
                {bundle.map((b) => (
                  <li key={b.id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={picked.includes(b.id)}
                        onChange={(e) => setPicked((xs) => (e.target.checked ? [...xs, b.id] : xs.filter((x) => x !== b.id)))}
                      />
                      <span className={styles.bundleImg}>
                        <Image src={b.image} alt="" fill sizes="48px" />
                      </span>
                      <span className={styles.bundleName}>{b.title}</span>
                      <span className={styles.bundlePrice}>+ {formatPrice(b.price)}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <div className={styles.bundleTotal}>
                <small>
                  This {category?.short.replace(/s$/, "").toLowerCase() ?? "item"} + {picks.length} item{picks.length === 1 ? "" : "s"}
                </small>
                <b>{formatPrice(bundleTotal)}</b>
              </div>
              <button type="button" className={styles.bundleBtn} onClick={addBundle} disabled={!p.inStock}>
                <ShoppingBag size={17} /> Add {picks.length ? "bundle" : "to bag"}
              </button>
            </aside>
          )}
        </div>

        {related.length > 0 && (
          <section className={styles.related}>
            <h2>You may also like</h2>
            <div className={styles.relatedGrid}>
              {related.map((item) => (
                <ProductCard key={item.id} product={item} variant="tile" />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Phones: price and Add to bag stay in reach while scrolling. */}
      <div className={styles.stickyBar}>
        {gallery.length > 0 && (
          <span className={styles.stickyImg}>
            {/* The gallery's photo, not the card image: card images (e.g. colour line-ups) are for product cards only. */}
            <Image src={shown} alt="" fill sizes="44px" />
          </span>
        )}
        <div>
          <small>{product.name}</small>
          <b>{formatPrice(p.variant.price)}</b>
        </div>
        <button type="button" className={styles.addCart} onClick={p.add} disabled={!p.inStock}>
          <ShoppingBag size={17} /> {p.inStock ? "Add to bag" : "Sold out"}
        </button>
      </div>

      {canSwap && (
        <SwapDialog
          open={swapOpen}
          target={{ id: product.id, name: `${product.name} ${p.variant.label}`, price: p.variant.price }}
          onClose={() => setSwapOpen(false)}
          onDone={(r) => {
            setSwap(r);
            setMode("swap");
          }}
        />
      )}
    </div>
  );
}
