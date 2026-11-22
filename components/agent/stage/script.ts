import type { StepStatus } from "@kind-ui/agent-ui";

export const question = "Plan a quiet weekend in Lisbon for two in May, under €800.";
export const attachment = {
  id: "places",
  name: "saved-places.pdf",
  size: 96_000,
  mediaType: "application/pdf",
};

export const answer = `A quiet weekend in Alfama fits your budget, with about €46 to spare. Alfama is Lisbon's oldest neighbourhood, and it is calm in the evenings. May is sunny, so most of the plan is outdoors.

| Item | Cost |
| :--- | ---: |
| Return flights for two | about €280 |
| Two nights in Alfama | about €300 |
| Food and trams | about €174 |
| **Total** | **about €754** |

**Saturday:** Walk Alfama's lanes, then ride tram 28 and hear fado over dinner.

**Sunday:** Take a slow morning at Miradouro da Graça, then a pastel de nata before your flight.
`;

export const sources = [
  { id: "alfama", title: "Alfama, Visit Lisboa", url: "https://www.visitlisboa.com/en/places/alfama" },
  {
    id: "forecast",
    title: "10-day forecast, IPMA",
    url: "https://www.ipma.pt/en/otempo/prev.localidade.hora/",
  },
  { id: "trams", title: "Trams, Carris", url: "https://www.carris.pt/en/discover/fleet/trams/" },
];

export const suggestions = [
  { id: "hotel", label: "Book the Alfama hotel" },
  { id: "flights", label: "Find cheaper flights" },
  { id: "sintra", label: "Add a day in Sintra" },
];

const steps = [
  {
    id: "flights",
    title: "Search flights for May 16–18",
    body: "Return flights from about €140 each.",
    start: 1400,
    end: 2300,
    meta: "1s",
  },
  {
    id: "hotels",
    title: "Compare hotels in Alfama",
    body: "Read 6 listings. 2 fit the budget.",
    start: 2300,
    end: 3300,
    meta: "1s",
  },
  {
    id: "forecast",
    title: "Check the forecast",
    body: "Sunny, around 22°C both days.",
    start: 3300,
    end: 4300,
    meta: "1s",
  },
];

const thinkingFrom = 400;
const streamFrom = 4500;
const charsPerMs = 0.14;

const streamEnd = streamFrom + Math.ceil(answer.length / charsPerMs);

export const scriptEnd = streamEnd + 300;

export type StageStep = { id: string; title: string; body: string; status: StepStatus; meta?: string };

export type Frame = {
  thinking: boolean;
  steps: StageStep[];
  text: string;
  streaming: boolean;
  sources: boolean;
  followUps: boolean;
};

/** What the stage shows `t` milliseconds into the script. */
export function frameAt(t: number): Frame {
  const chars = Math.max(0, Math.floor((t - streamFrom) * charsPerMs));
  return {
    thinking: t >= thinkingFrom && t < (steps[0]?.start ?? 0),
    steps: steps
      .filter((step) => t >= step.start)
      .map(({ id, title, body, end, meta }) =>
        t >= end ? { id, title, body, status: "complete", meta } : { id, title, body, status: "running" },
      ),
    text: answer.slice(0, chars),
    streaming: t >= streamFrom && chars < answer.length,
    sources: t >= streamEnd,
    followUps: t >= streamEnd,
  };
}
