import type { Answer, Template } from "./shared.ts";
import { fmt, pct } from "./shared.ts";

// These two families change the decision as well as the surrounding facts.
const industries = [
  ["a hotel chain", "room occupancy", "a small hotel's linen orders", "the sale of its largest division"],
  ["a chipmaker", "factory utilization", "one distributor's delivery times", "the loss of its largest customer"],
  ["a retailer", "same-store sales", "foot traffic at a single outlet", "a signed takeover agreement"],
  ["an airline", "load factors", "meal orders on a minor route", "an imminent debt default"],
  ["a port operator", "cargo volumes", "one local hauler's pickup counts", "the cancellation of its main concession"],
  ["a bank", "loan growth", "applications at a rural branch", "a major capital shortfall"],
  ["a homebuilder", "new orders", "a local supplier's paint deliveries", "a material earnings restatement"],
  ["a software vendor", "renewal rates", "one reseller's support tickets", "a severe data breach affecting most clients"],
  ["a mining company", "ore shipments", "a contractor's spare-parts orders", "the closure of its primary mine"],
  ["a supermarket group", "unit sales", "a small store's shelf turnover", "a binding merger agreement"],
  ["an insurer", "policy growth", "a single agent's quote requests", "a large undisclosed reserve deficiency"],
  ["a carmaker", "dealer sales", "a small dealer's test drives", "a recall affecting its entire fleet"],
  ["a logistics company", "parcel volumes", "one depot's weekend shifts", "the loss of a contract worth half its revenue"],
  ["a pharmaceutical company", "prescription volumes", "one pharmacy's reorder frequency", "the failure of its lead drug trial"],
] as const;

const publicSources = [
  "quarterly filings", "published industry surveys", "earnings call transcripts",
  "public investor presentations", "historical annual reports", "published competitor reports",
  "exchange announcements", "public regulatory filings", "industry association statistics",
  "publicly available market research",
] as const;

export const ethics: readonly Template[] = [
  {
    topic: "ethics",
    slug: "guidance",
    chapter: "Guidance for Standards I–VII",
    difficulty: "medium",
    create(variant) {
      const [issuer, metric, detail, event] = industries[variant % industries.length]!;
      const source = publicSources[Math.floor(variant / industries.length) % publicSources.length]!;
      const material = (variant % 2 === 1) !== (Math.floor(variant / industries.length) % 2 === 1);
      const evidence = material
        ? `The CFO privately confirms ${event}. The information is material and has not been released.`
        : `A local industry contact lawfully shares nonpublic data about ${detail}. The data are immaterial to the issuer. No source provides material nonpublic information.`;
      const action: Answer = ["Publish the recommendation now.",
        material ? "Publishing would cause clients to act on the private material fact." :
          "Independent analysis of public and immaterial nonpublic inputs is permitted under mosaic theory."];
      const wait: Answer = ["Wait for the issuer to disclose the private information publicly.",
        material ? "Abstaining prevents both direct trading and inducing others to trade on the information." :
          "A price-sensitive conclusion produced by the analyst does not turn immaterial inputs into a prohibited tip."];
      return {
        stem: `An analyst covering ${issuer} uses ${source} to estimate ${metric}. ${evidence} With a well-documented model, the analyst reaches a conclusion likely to move the share price. Under Standard II(A), which action is most appropriate?`,
        keyRule: "Standard II(A) • Material Nonpublic Information. Assess the inputs as well as how the conclusion was formed.",
        steps: [
          "Separate public research from information obtained privately.",
          material ? `The confirmation of ${event} is both material and nonpublic. A model cannot neutralize that fact.` :
            `The private observation about ${detail} is immaterial. Combining it with public data is permitted.`,
          material ? "Do not trade or encourage others to trade. Seek public dissemination and alert compliance." :
            "The conclusion is the analyst’s own work. Retain supporting records and follow normal publication procedures.",
        ],
        correct: material ? wait : action,
        wrong: [material ? action : wait, ["Give one favored client advance access to the recommendation.",
          material ? "Privately recommending a trade based on the tip can induce another person to act on it." :
            "Mosaic theory permits the research. It provides no justification for giving selected accounts advance access."]],
      };
    },
  },

  {
    topic: "ethics",
    slug: "application",
    chapter: "Ethics Application",
    difficulty: "medium",
    create(variant) {
      const relative = ["sister", "brother", "aunt", "uncle", "adult daughter", "adult son", "cousin"][variant % 7]!;
      const personal = (variant % 4 === 1 || variant % 4 === 2);
      const units = 12000 + 100 * variant;
      const requested = 30000 + 500 * (variant % 12);
      const fill = units / requested;
      const fair: Answer = ["Include the account pro rata with other eligible clients.",
        personal ? "A beneficially owned account cannot compete with unfilled client orders for scarce shares." :
          "A fee-paying relative without shared ownership receives the same allocation treatment as comparable clients."];
      const last: Answer = ["Fill eligible client orders before considering this account.",
        personal ? "The manager has an economic interest, so client transactions have priority." :
          "Putting a genuine client last solely because of kinship unfairly disadvantages that client."];
      return {
        stem: `A manager receives ${fmt(units, 0)} shares against eligible client orders for ${fmt(requested, 0)} shares. Firm policy allocates partial fills pro rata. The manager’s ${relative} ${personal ? "holds a joint investment account with the manager, who owns half its assets" : "has a suitable, fee-paying client account included in those orders. The manager has no beneficial interest in it"}. Under Standard VI(B), how should the manager treat this account?`,
        keyRule: "Standard VI(B) • Priority of Transactions. Determine whether the manager is a beneficial owner.",
        steps: [
          "Demand exceeds the shares available. Allocating shares to one investor reduces what remains for others.",
          personal ? "Joint ownership gives the manager a direct economic interest." : "The relative is an independent client. Kinship alone does not establish beneficial ownership.",
          personal ? "Clients must come first. With their orders still unfilled, the joint account receives no shares." :
            `The client fill rate is ${fmt(units, 0)} / ${fmt(requested, 0)} ≈ ${pct(fill)}. Apply it to the relative’s eligible order too.`,
        ],
        correct: personal ? last : fair,
        wrong: [personal ? fair : last, ["Fill the account in full after disclosing the relationship.",
          "Disclosure cannot justify a preferential fill when comparable client orders are only partly executed."]],
      };
    },
  },
];
