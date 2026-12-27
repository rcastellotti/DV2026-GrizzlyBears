// The first paragraph of "Additional information" in the charts that use this score.
export function AbilityScore() {
  return (
    <p>
      The ability score is the{" "}
      <a href="https://epoch.ai/benchmarks/eci">Epoch Capabilities Index</a> (ECI). It combines more
      than 50 benchmarks into one number with{" "}
      <a href="https://en.wikipedia.org/wiki/Item_response_theory">item response theory</a>, the
      method used to grade standardized tests: each benchmark gets a difficulty, each model an
      ability. The scale is fixed so that Claude 3.5 Sonnet scores 130 and GPT-5 scores 150. It has
      no meaningful zero.
    </p>
  );
}
