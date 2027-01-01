export type Offered = { wasPrice?: number | undefined; offerLabel?: string | undefined; offerEnds?: string | undefined };

const day = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

// Offer name, last day and the struck-out base price; shown only while an offer runs.
export function Was({ of: item }: { of: object }) {
  const of = item as Offered;
  if (!of.wasPrice) return null;
  return (
    <span className="offer">
      <span>{of.offerLabel}{of.offerEnds && ` · till ${day(of.offerEnds)}`}</span>
      <s aria-label="Base price">₹{new Intl.NumberFormat("en-IN").format(of.wasPrice)}</s>{" "}
    </span>
  );
}
