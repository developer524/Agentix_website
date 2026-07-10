import { Reveal } from "./Reveal";

const ROWS: {
  name: string;
  cells: (string | null)[];
  highlight?: boolean;
}[] = [
  {
    name: "Business Intelligence",
    cells: ["Retrospective, tables and metrics", null, null],
  },
  {
    name: "LLM Assistants & Agents",
    cells: [null, "Present-tense text, weakly grounded", null],
  },
  {
    name: "Enterprise World Model",
    cells: [null, null, "Forward-simulating, grounded state + learned dynamics"],
    highlight: true,
  },
];

const HEADERS = ["What happened?", "What can be said?", "What follows if we act?"];

export function Positioning() {
  return (
    <section className="bg-white px-6 py-24 sm:px-12">
      <div className="mx-auto max-w-[1440px]">
        <Reveal>
          <p className="text-[12px] uppercase tracking-[0.18em] text-mineshaft">
            A new category
          </p>
          <h2 className="font-heading mt-5 max-w-3xl text-3xl leading-[1.25] text-black sm:text-[38px]">
            The only category built to rehearse action before it reaches
            production.
          </h2>
        </Reveal>

        <Reveal delay={140}>
          <div className="mt-14 overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr>
                  <th className="w-[220px] border-b border-black/10 pb-4 pr-6 text-[12px] font-medium uppercase tracking-[0.12em] text-scorpion" />
                  {HEADERS.map((h) => (
                    <th
                      key={h}
                      className="border-b border-black/10 pb-4 pr-6 text-[13px] font-medium uppercase tracking-[0.1em] text-scorpion"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr
                    key={row.name}
                    className={row.highlight ? "bg-everglade" : ""}
                  >
                    <td
                      className={`border-b border-black/10 py-6 pl-4 pr-6 text-[15px] font-medium ${
                        row.highlight ? "rounded-l-xl text-white" : "text-black"
                      }`}
                    >
                      {row.name}
                    </td>
                    {row.cells.map((cell, i) => (
                      <td
                        key={i}
                        className={`border-b border-black/10 py-6 pr-6 text-[14.5px] leading-[1.55] ${
                          row.highlight
                            ? `text-white/90 ${i === row.cells.length - 1 ? "rounded-r-xl pr-4" : ""}`
                            : "text-mineshaft"
                        }`}
                      >
                        {cell ?? <span className="text-black/25">—</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        <Reveal delay={220}>
          <p className="mt-10 max-w-3xl text-[15.5px] leading-[1.7] text-mineshaft">
            Business intelligence explains the past but never models what
            happens next. LLM agents can act and reason in general terms, but
            they are only loosely tied to the real state of the business. The
            Enterprise World Model is the only category built to represent the
            actual state of the organization and safely rehearse action inside
            it before anything reaches production.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
