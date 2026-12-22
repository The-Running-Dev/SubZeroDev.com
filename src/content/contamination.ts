import { absoluteHttpsUrl } from "./links";
import type { CheckedLink } from "./types";

type Crossover = readonly [from: string, verb: string, to: string];
type StoryId = "journal" | "game-engine" | "desktop" | "publishing";

type ContaminationStory = {
  readonly id: StoryId;
  readonly label: string;
  readonly title: string;
  readonly crossovers: readonly Crossover[];
  readonly paragraphs: readonly string[];
  readonly sources: readonly CheckedLink[];
  readonly related?: { readonly id: StoryId; readonly label: string };
};

const atlasUrl =
  "https://blog.subzerodev.com/emergent-architecture-and-the-master-plan-i-never-wrote/";

const source = (label: string, url: string): CheckedLink => ({
  label,
  url: absoluteHttpsUrl(url),
});

export const projectAtlas = source("Open the Project Atlas", atlasUrl);

export const contaminationStories: readonly ContaminationStory[] = [
  {
    id: "journal",
    label: "Turning Life into Content",
    title: "The Journal became a game",
    crossovers: [
      ["SubZeroDev Journal", "became branching dialogue in", "Lucifer Chronicles"],
      ["Lucifer Chronicles", "ships as campaign JSON through", "SubZeroDev.Adventures.Content"],
      ["SubZeroDev.Adventures.Content", "supplies the campaign to", "SubZeroDev.Adventures"],
    ],
    paragraphs: [
      "The Journal already had the characters, arguments and absurd encounters. In Lucifer Chronicles: The Bulgarian Incident, those became choices and reactions in a campaign. The campaign source credits the Journal.",
      "SubZeroDev.Adventures.Content validates and publishes the campaign as JSON. SubZeroDev.Adventures reads it at runtime, so the writing can change and ship on its own schedule.",
    ],
    sources: [
      source("Read the origin story", "https://blog.subzerodev.com/lucifer-chronicles"),
      source("See the campaign source", "https://github.com/The-Running-Dev/SubZeroDev.Adventures.Content/blob/main/src/campaigns/lucifer-chronicles.ts"),
    ],
  },
  {
    id: "game-engine",
    label: "An Engine Takes Shape",
    title: "One game idea turned into an engine, a player and an editor",
    crossovers: [
      ["A question about Jones in the Fast Lane", "led to reusable rules in", "SubZeroDev.GameEngine"],
      ["SubZeroDev.GameEngine", "runs campaigns in", "SubZeroDev.Adventures"],
      ["SubZeroDev.GameEngine", "supplies the campaign format to", "SubZeroDev.Studio"],
      ["SubZeroDev.HollowMoon", "contributed the Wick Coast campaign to", "SubZeroDev.GameEngine"],
      ["SubZeroDev.GameEngine", "planned world-graph integration for", "SubZeroDev.SunTrap"],
    ],
    paragraphs: [
      "A question about how an old life sim worked became an engine for reusable rules, state and consequences. SubZeroDev.Adventures gives those campaigns a browser player. SubZeroDev.Studio uses the same engine and portable format to edit and playtest them.",
      "The flow goes back into the engine too. Hollow Moon’s Wick Coast chapter became portable engine content, including its locations, discoveries and final beacon encounter.",
      "Sun Trap, a resort-management simulation, is still in design.",
    ],
    sources: [
      source("Read how the engine started", "https://blog.subzerodev.com/i-didnt-plan-any-of-this"),
      source("See the Wick Coast port", "https://github.com/The-Running-Dev/SubZeroDev.GameEngine/issues/744"),
      source("Read the Sun Trap integration plan", "https://github.com/The-Running-Dev/SubZeroDev.SunTrap#engine-integration-status"),
    ],
    related: { id: "desktop", label: "Follow Hollow Moon into the desktop tools" },
  },
  {
    id: "desktop",
    label: "Desktop Tools",
    title: "What FileManager inherited, and what it spun out",
    crossovers: [
      ["SubZeroDev.HotCorners", "passed tray, startup and packaging code to", "SubZeroDev.FileManager"],
      ["SubZeroDev.FileManager", "split out package-management work into", "SubZeroDev.WinGet"],
      ["SubZeroDev.Platform.Updater", "handles updates for", "Cleaner, FileManager, Hollow Moon, HotCorners and Media"],
    ],
    paragraphs: [
      "HotCorners already knew how to live in the Windows tray, start at sign-in and package a release. FileManager reused that code. When the package-management work grew into its own problem, it moved to SubZeroDev.WinGet.",
      "The shared updater is another crossing. A gothic game, a photo browser and three Windows utilities all use the same mechanism to deliver updates.",
    ],
    sources: [
      source("See the Windows update map", `${atlasUrl}#the-same-updater-ships-a-broom-and-a-gothic-nightmare`),
      source("Explore SubZeroDev.WinGet", "https://github.com/The-Running-Dev/SubZeroDev.WinGet"),
    ],
    related: { id: "game-engine", label: "Follow Hollow Moon’s story into GameEngine" },
  },
  {
    id: "publishing",
    label: "Publishing Tools",
    title: "Publishing work became reusable infrastructure",
    crossovers: [
      ["Docs-Template, Portfolio and Data", "repeated a pattern that became", "SubZeroDev.Data.Json"],
      ["The Data repository", "supplies the pitch deck through Data.Json to", "SubZeroDev.com"],
      ["SubZeroDev.com, Journal and Portfolio", "informed the design of", "SubZeroDev.Platform.UI.Masthead"],
    ],
    paragraphs: [
      "Docs-Template, Portfolio and Data were solving the same JSON-loading problem in several places. SubZeroDev.Data.Json pulled that pattern into one package. SubZeroDev.com uses it to convert the pitch deck from a pinned version of the Data repository, which also holds the portfolio and CV content.",
      "A similar pattern showed up in the headers. Three sites had their own. Their layouts and controls informed the shared SubZeroDev.Platform.UI.Masthead package, which now renders the header on SubZeroDev.com.",
    ],
    sources: [
      source("Read the Data.Json brief", "https://github.com/The-Running-Dev/SubZeroDev.Data.Json/blob/main/design/00-brief.md"),
      source("See how the apex builds the deck", "https://github.com/The-Running-Dev/SubZeroDev.com/blob/main/tools/fetch-pitch-deck.mjs"),
    ],
  },
];
