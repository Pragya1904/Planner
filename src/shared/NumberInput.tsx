/** A whole number from 1 to max. */
export function NumberInput(props: {
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <input
      type="number"
      min={1}
      max={props.max}
      value={props.value}
      onChange={(e) =>
        props.onChange(Math.min(props.max, Math.max(1, Math.round(Number(e.target.value)) || 1)))
      }
    />
  );
}
