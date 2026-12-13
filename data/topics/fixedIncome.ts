import type { Template } from "./shared.ts";
import { fmt, pct, table } from "./shared.ts";

export const fixedIncome: readonly Template[] = [
  {
    topic: "fixed-income",
    slug: "duration",
    chapter: "Yield-Based Bond Duration Measures and Properties",
    difficulty: "medium",
    create(variant) {
      const mac = 5.2+variant/100;
      const y = (6+variant%4)/100;
      const bp = 40+5*(variant%5);
      const dy = bp/10000;
      const mod = mac/(1+y/2);
      return {
        stem: "A dealer holds an option-free bond paying semiannual coupons. The quoted yield is a nominal annual rate compounded semiannually. Ignoring convexity, the expected percentage change in full price is closest to:",
        exhibit: table("Yield shock", [["Macaulay duration", `${fmt(mac)} years`], ["Annual yield", pct(y)], ["Yield increase", `${bp} basis points`]]),
        keyRule: "Modified duration = Macaulay duration / (1 + y/2). ΔP/P ≈ −modified duration × Δy",
        steps: [`The six-month yield is ${pct(y/2)}. Modified duration = ${fmt(mac)} / ${fmt(1+y/2,3)} = ${fmt(mod,5)}.`,
          `An increase of ${bp} bp is a change of +${fmt(dy,4)} in the annual yield.`,
          `Multiply by negative modified duration. ΔP/P ≈ −${fmt(mod,5)} × ${fmt(dy,4)} = ${pct(-mod*dy,3)}.`],
        correct: [pct(-mod*dy,3), "The price falls when yield rises. The semiannual adjustment translates Macaulay duration to price sensitivity."],
        wrong: [[pct(-mac*dy,3), "This applies Macaulay duration directly without adjusting for the periodic yield."],
          [pct(-mac*dy/(1+y),3), "This divides by one plus the annual yield as if coupons were annual."]],
      };
    },
  },

  {
    topic: "fixed-income",
    slug: "spot-curve",
    chapter: "The Term Structure of Interest Rates: Spot, Par, and Forward Curves",
    difficulty: "medium",
    create(variant) {
      const coupon = 5+variant%4;
      const s1 = 0.03+variant/10000;
      const s2 = s1+0.02;
      const first = coupon/(1+s1);
      const last = (100+coupon)/(1+s2)**2;
      return {
        stem: "A two-year government bond pays annual coupons and redeems at 100. Settlement is on a coupon date immediately after payment. Using annual effective spot rates, the arbitrage-free price per 100 of par is closest to:",
        exhibit: table("Bond and zero curve", [["Annual coupon rate", `${coupon}%`], ["One-year spot", pct(s1)], ["Two-year spot", pct(s2)]]),
        keyRule: "P = C / (1 + s₁) + (100 + C) / (1 + s₂)²",
        steps: [`The year-one coupon has PV = ${coupon} / ${fmt(1+s1,4)} = ${fmt(first,5)}.`,
          `Year two includes both the final coupon and principal. PV = ${100+coupon} / ${fmt(1+s2,4)}² = ${fmt(last,5)}.`,
          `Sum the two present values. The full price is ${fmt(first+last,3)} per 100 of par.`],
        correct: [fmt(first+last,3), "Each cash flow is discounted at the zero-coupon rate for its own maturity."],
        wrong: [[fmt(coupon/(1+s2)+last,3), "This discounts both payments at the two-year rate, undervaluing the first coupon."],
          [fmt(first+100/(1+s2)**2,3), "Only principal was included at maturity. The last coupon is also payable."]],
      };
    },
  },
];
