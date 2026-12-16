import { tokenizeFormula } from '../game/saltsData';

interface FormulaTextProps {
  formula: string;
  className?: string;
}

export function FormulaText({ formula, className = '' }: FormulaTextProps) {
  const tokens = tokenizeFormula(formula);
  return (
    <span className={className} aria-label={formula}>
      {tokens.map((tok, index) =>
        tok.isSubscript ? (
          <sub key={index} className="text-[0.7em] leading-none font-bold">
            {tok.text}
          </sub>
        ) : (
          <span key={index}>{tok.text}</span>
        )
      )}
    </span>
  );
}
