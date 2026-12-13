import { useRelayStats, type RelayStatus } from "@/hooks/useRelayStats";

// One-row strip of relay chips: the host, on a background that shows whether
// the relay is connected, then its roles as solid joined segments: R(ead),
// W(rite), G(RASP). The full words are in the tooltips.

type Props = {
  urls: readonly string[];
  filter: Record<string, unknown>;
  // Whether this site reads events from these relays (controls READ tag +
  // event count). Default true.
  readable?: boolean;
  // Whether the user can publish from this site (controls the WRITE tag).
  // Default true.
  writable?: boolean;
  className?: string;
};

// Header pill segments: solid tinted blocks joined by a 2px gap that shows the
// card behind them (ndisc's library bar uses the same shell). One bold 12px
// size throughout, so the whole header reads at a glance on a small screen.
// The tints come from the theme: coral and amber on upleb, greys on nfunc.
const SEG = "flex items-center h-[22px] px-2.5 font-sans font-bold text-[12px] leading-none whitespace-nowrap";
const GROUP = "inline-flex shrink-0 gap-[2px] rounded overflow-hidden";

// The relay chip's own background carries the connection state: green once the
// relay has answered, yellow while connecting, red when it can't be reached.
function statusChip(s: RelayStatus): string {
  switch (s) {
    case "live":
    case "eose":
      return "bg-emerald-500/40";
    case "connecting":
      return "bg-yellow-500/40 animate-pulse";
    case "error":
      return "bg-red-500/50";
    default:
      return "bg-muted-foreground/20";
  }
}

function statusLabel(s: RelayStatus): string {
  switch (s) {
    case "live":
      return "live";
    case "eose":
      return "ready";
    case "connecting":
      return "connecting…";
    case "error":
      return "error";
    default:
      return "idle";
  }
}

export default function RelayStats({
  urls,
  filter,
  readable = true,
  writable = true,
  className = "",
}: Props) {
  const stats = useRelayStats(urls, filter);

  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 ${className}`}>
      {urls.map((url) => {
        const s = stats.get(url);
        const status = s?.status ?? "idle";
        const count = s?.eventCount ?? 0;
        const info = s?.info;
        const domain = url.replace(/^wss?:\/\//, "").split("/")[0];
        const grasp = info?.supported_nips?.includes(34);
        const software = info?.software
          ? `${info.software.split("/").pop()}${info.version ? ` v${info.version}` : ""}`
          : "";
        return (
          <div
            key={url}
            title={`${url} — ${statusLabel(status)}${software ? ` · ${software}` : ""}`}
            className="flex items-center gap-2 min-w-0"
          >
            <span className={`${SEG} shrink-0 rounded text-foreground uppercase tracking-wide transition-colors ${statusChip(status)}`}>
              {domain}
              <span className="sr-only"> {statusLabel(status)}</span>
            </span>
            {(readable || writable || grasp) && (
              <span className={GROUP}>
                {readable && <span title="Read — this site reads from the relay" className={`${SEG} bg-primary/20 text-primary`}>R</span>}
                {writable && <span title="Write — this site can publish to the relay" className={`${SEG} bg-accent/20 text-accent`}>W</span>}
                {grasp && (
                  <span
                    title="GRASP — relay accepts NIP-34 git events"
                    className={`${SEG} bg-accent/30 text-accent`}
                  >
                    G
                  </span>
                )}
                {readable && (
                  <span className={`${SEG} bg-foreground/10 text-foreground tabular-nums`}>{count}</span>
                )}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
