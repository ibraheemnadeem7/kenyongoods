import { Check } from "lucide-react";

export const stepNames = ["Photos", "Details", "Price", "Review"];

// Four numbered steps across the top. Steps you've already reached can be clicked to go back.
export function Stepper({ step, reached, onStep }: { step: number; reached: number; onStep: (s: number) => void }) {
  return (
    <ol className="grid grid-cols-4 gap-2">
      {stepNames.map((name, i) => {
        const done = i < step;
        const here = i === step;
        const can = i <= reached && !here;
        return (
          <li key={name}>
            <button
              type="button"
              disabled={!can}
              aria-current={here ? "step" : undefined}
              onClick={() => onStep(i)}
              className="group flex w-full flex-col gap-2 text-left outline-none disabled:cursor-default"
            >
              <span className={`h-1 rounded-full ${done || here ? "bg-plum" : "bg-[#ece9e5]"}`} />
              <span className={`flex items-center gap-1.5 text-[13px] sm:text-[14px] ${here ? "font-semibold text-ink" : done ? "text-ink group-hover:underline" : "text-[#5c566b]"}`}>
                {done ? <Check className="size-3.5 text-plum" strokeWidth={3} aria-hidden="true" /> : <span className="tabular-nums">{i + 1}</span>}
                {name}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
