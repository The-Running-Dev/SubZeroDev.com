// A fixture deck for the pitch-deck validator. It uses every layout, every status and every optional
// field, and its text is deliberately and visibly not any real deck's: this repository is public.

import type { PitchDeck } from "../../src/content/pitch-deck";

export function fixtureDeck(): PitchDeck {
  return {
    schemaVersion: 1,
    title: "Fixture deck, not a real deck",
    description: "Placeholder words used only to exercise the validator.",
    reviewedOn: "2000-02-29",
    sections: [
      {
        id: "opening",
        layout: "title",
        label: "Opening",
        heading: "Fixture heading",
        lead: ["First placeholder paragraph.", "Second placeholder paragraph."],
        links: [{ label: "Back to the apex", href: "https://subzerodev.com/" }],
      },
      {
        id: "plain-statement",
        layout: "statement",
        label: "Statement",
        heading: "A statement heading",
        lead: ["Placeholder lead."],
        points: ["First point.", "Second point."],
        steps: [
          { label: "Step one", status: "available" },
          { label: "Step two", status: "preview" },
          { label: "Step three" },
        ],
        closing: ["Placeholder closing."],
        links: [{ label: "To the cards", href: "#card-list" }],
      },
      {
        id: "card-list",
        layout: "cards",
        label: "Cards",
        heading: "Cards heading",
        items: [
          {
            title: "Card one",
            status: "in-development",
            text: "Placeholder text.",
            points: ["A card point."],
            links: [
              { label: "A subdomain", href: "https://docs.subzerodev.com/page?x=1#top" },
              { label: "A repository", href: "https://github.com/The-Running-Dev/placeholder" },
            ],
          },
          { title: "Card two", status: "proposed" },
          { title: "Card three", status: "concept", text: "More placeholder text." },
        ],
      },
      {
        id: "column-list",
        layout: "columns",
        label: "Columns",
        heading: "Columns heading",
        items: [
          { title: "Column one" },
          { title: "Column two", links: [{ label: "Elsewhere", href: "https://github.com/AbsoluteZeroDev/placeholder" }] },
        ],
      },
      {
        id: "closing-words",
        layout: "close",
        label: "Close",
        heading: "Closing heading",
        lead: ["Last placeholder paragraph."],
      },
    ],
  };
}
