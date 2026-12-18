interface Props {
  what: string;
  failed: boolean;
  onRetry: () => void;
}

/** What a card shows while its data is loading, or if it could not be loaded. */
export function LoadState({ what, failed, onRetry }: Props) {
  return failed ? (
    <p>
      {what} could not be loaded. <button onClick={onRetry}>Try again</button>
    </p>
  ) : (
    <p>Loading {what.toLowerCase()}…</p>
  );
}
