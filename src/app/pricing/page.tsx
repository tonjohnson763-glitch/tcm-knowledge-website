"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CREDIT_COST_DEEP_THINK, CREDIT_COST_STANDARD, CREDIT_PACKS, FREE_DAILY_QUESTIONS, PLANS, SINGLE_ANSWER } from "@/lib/credits";
import { getAccountId } from "../account";
import { KB_ENTRIES_LABEL } from "@/lib/content";
import { useLanguage } from "../language";

// Pricing page (paid-mode skeleton). Payment is not connected yet — buttons
// are disabled "Coming soon", nothing is charged. Credits already work via
// one-time redemption codes; the future payment webhook will credit the
// same ledger. Paid plans buy more questions/credits only: no diagnosis,
// treatment or efficacy is promised.
export default function PricingPage() {
  const { uiLang: lang } = useLanguage();
  const zh = lang === "zh";
  const [balance, setBalance] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/credits?account=${encodeURIComponent(getAccountId())}`)
      .then((r) => r.json())
      .then((d) => { if (typeof d.balance === "number") setBalance(d.balance); })
      .catch(() => {});
  }, []);

  async function redeem() {
    if (!code.trim() || busy) return;
    setBusy(true); setMsg("");
    try {
      const res = await fetch("/api/credits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "redeem", account: getAccountId(), code: code.trim() }),
      });
      const data = await res.json();
      if (data.ok) {
        setBalance(data.balance);
        setCode("");
        setMsg(zh ? `兑换成功：+${data.credits} 积分，余额 ${data.balance}。` : `Redeemed: +${data.credits} credits, balance ${data.balance}.`);
      } else {
        setMsg(data.error || (zh ? "兑换失败。" : "Redemption failed."));
      }
    } catch {
      setMsg(zh ? "网络错误，请稍后再试。" : "Network error. Please try again.");
    } finally { setBusy(false); }
  }

  const free = PLANS[0];
  const card = "flex flex-col rounded-2xl border border-[#d8cfb8] bg-white/70 p-5 shadow-sm";
  const soonBtn = "mt-auto min-h-11 w-full cursor-not-allowed rounded-full bg-[#8a7a52]/40 px-4 text-sm font-semibold text-white";

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#22301f]">{zh ? "定价" : "Pricing"}</h1>
      <p className="mt-2 text-sm leading-relaxed text-[#5a6650]">
        {zh
          ? `免费版每天 ${FREE_DAILY_QUESTIONS} 次预览答案（要点+方案框架）。完整答案按次付费解锁：普通完整答案 ${CREDIT_COST_STANDARD} 积分/次，深度思考完整答案 ${CREDIT_COST_DEEP_THINK} 积分/次。无月卡、无订阅、无自动续费，用多少付多少。`
          : `Free: ${FREE_DAILY_QUESTIONS} preview answer a day (key points + outline). Full answers are pay-per-use: ${CREDIT_COST_STANDARD} credit per standard full answer, ${CREDIT_COST_DEEP_THINK} for deep think. No monthly plan, no subscription, no auto-renewal — pay only for what you use.`}
      </p>
      <p className="mt-2 inline-flex min-h-11 items-center rounded-full bg-[#b5533c]/10 px-4 text-sm font-semibold text-[#b5533c]">
        {zh ? "支付即将开通（Coming soon）——现在不收钱" : "Payments coming soon — nothing is charged yet"}
      </p>
      {balance !== null && (
        <p className="mt-3 text-sm font-semibold text-[#22301f]">
          {zh ? `我的积分余额：${balance}` : `My credit balance: ${balance}`}
        </p>
      )}

      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className={`${card} order-2 md:order-1`}>
          <h2 className="text-lg font-bold text-[#22301f]">{zh ? "免费版" : "Free"}</h2>
          <p className="mt-1 text-3xl font-bold text-[#22301f]">$0</p>
          <ul className="mb-4 mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[#5a6650]">
            <li>{zh ? `每天 ${free.dailyFree} 次预览答案（要点+方案框架+来源）` : `${free.dailyFree} preview answer per day (key points, outline & sources)`}</li>
            <li>{zh ? `${KB_ENTRIES_LABEL} 条知识库 + 来源引用` : `${KB_ENTRIES_LABEL}-entry knowledge base with citations`}</li>
            <li>{zh ? "智能搜索联网文献" : "Smart-search live literature"}</li>
            <li>{zh ? "全球语言切换" : "World-language switching"}</li>
          </ul>
          <Link href="/ask" className="mt-auto flex min-h-11 items-center justify-center rounded-full bg-[#2e4228] px-4 text-center text-sm font-semibold text-[#f7f3ea]">
            {zh ? "开始提问" : "Start chatting"}
          </Link>
        </div>

        <div className={`${card} order-1 border-2 border-[#b5533c]/60 md:order-2`}>
          <h2 className="text-lg font-bold text-[#22301f]">{zh ? "单次完整答案" : "Single full answer"} <span className="text-xs font-semibold text-[#b5533c]">{zh ? "按次付费" : "pay per use"}</span></h2>
          <p className="mt-1 text-3xl font-bold text-[#22301f]">${SINGLE_ANSWER.priceUsd}<span className="text-sm font-normal text-[#5a6650]">{zh ? " /次" : " /answer"}</span></p>
          <ul className="mb-4 mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[#5a6650]">
            <li>{zh ? `解锁 1 次完整详细科普答案（${SINGLE_ANSWER.credits} 积分）` : `Unlocks 1 full detailed educational answer (${SINGLE_ANSWER.credits} credit)`}</li>
            <li>{zh ? `深度思考完整答案 ${CREDIT_COST_DEEP_THINK} 积分/次` : `Deep-think full answer: ${CREDIT_COST_DEEP_THINK} credits each`}</li>
            <li>{zh ? "无月卡、无订阅、无自动续费" : "No monthly plan, no subscription, no auto-renewal"}</li>
          </ul>
          <button disabled className={soonBtn}>{zh ? "支付即将开通" : "Coming soon"}</button>
        </div>
      </section>

      <h2 className="mt-8 text-xl font-bold text-[#22301f]">{zh ? "积分包" : "Credit packs"} <span className="text-xs font-semibold text-[#b5533c]">{zh ? "支付即将开通 · 现在不收钱" : "payments coming soon · nothing charged yet"}</span></h2>
      <section className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:grid-cols-2">
        {CREDIT_PACKS.filter((p) => p.credits <= 10).map((p) => (
          <div key={p.id} className={card}>
            <p className="text-2xl font-bold text-[#22301f]">{p.credits} {zh ? "积分" : "credits"}</p>
            <p className="mb-4 mt-1 text-sm text-[#5a6650]">${p.priceUsd} · ${(p.priceUsd / p.credits).toFixed(2)}/{zh ? "积分" : "credit"}</p>
            <button disabled className={soonBtn}>{zh ? "支付即将开通" : "Coming soon"}</button>
          </div>
        ))}
      </section>

      <section className={`${card} mt-8`}>
        <h2 className="text-lg font-bold text-[#22301f]">{zh ? "预览与完整答案有什么区别？" : "Preview vs full answer"}</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[#5a6650]">
          <li>{zh ? "免费预览：要点、方案框架与来源，每天 1 次。" : "Free preview: key points, outline and sources, once a day."}</li>
          <li>{zh ? "完整答案：详细科普展开、来源与证据标签、注意事项。" : "Full answer: detailed educational expansion, sources with evidence labels, and cautions."}</li>
          <li>{zh ? "安全与急症提示永远免费，不会因未付费被隐藏。" : "Safety and emergency guidance is always free and never hidden behind payment."}</li>
          <li>{zh ? "当前为演示模式：不扣费、不扣积分。支付开通前不会收费。" : "Demo mode now: no charges and no credit deduction. Nothing is charged before payments launch."}</li>
        </ul>
        <h2 className="mt-6 text-lg font-bold text-[#22301f]">{zh ? "常见问题" : "FAQ"}</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[#5a6650]">
          <li>{zh ? "有月卡或自动续费吗？没有，按次付费。" : "Monthly plan or auto-renewal? No — pay per use only."}</li>
          <li>{zh ? "付费能买到诊断或疗效保证吗？不能，只购买完整科普答案。" : "Does payment buy diagnosis or guaranteed efficacy? No — only full educational answers."}</li>
          <li>{zh ? "退款规则见" : "See the "}<Link href="/refund" className="font-semibold text-[#b5533c] underline">{zh ? "退款政策" : "Refund Policy"}</Link>{zh ? "。" : "."}</li>
        </ul>
      </section>

      <section className={`${card} mt-8`}>
        <h2 className="text-lg font-bold text-[#22301f]">{zh ? "兑换码" : "Redeem a code"}</h2>
        <p className="mt-1 text-sm text-[#5a6650]">
          {zh ? "有兑换码？输入后积分立即到账（一次性，兑换后失效）。" : "Have a code? Credits are added instantly. Codes are one-time use."}
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="HM-XXXX-XXXX-XXXX-XXXX"
            className="min-h-11 min-w-0 flex-1 rounded-full border border-[#d8cfb8] bg-white px-4 text-base uppercase text-[#22301f]"
          />
          <button onClick={redeem} disabled={busy} className="min-h-11 shrink-0 rounded-full bg-[#b5533c] px-6 text-sm font-semibold text-white disabled:opacity-50">
            {zh ? "兑换" : "Redeem"}
          </button>
        </div>
        {msg && <p className="mt-2 text-sm text-[#5a6650]">{msg}</p>}
      </section>

      <p className="mt-6 text-xs leading-relaxed text-[#5a6650]">
        {zh
          ? "说明：单次完整答案 $3.99/次，积分包为批量折扣价；按次付费只购买完整科普答案/积分，不承诺诊断、治疗或疗效；无月卡、无订阅、无自动续费。HerbMind 仅供教育科普，不替代医疗建议。定价可能调整，正式收费前会提前通知。演示模式下不扣积分。"
          : "Note: a single full answer is $3.99; credit packs are bulk-discounted. Pay-per-use buys full educational answers/credits only — no diagnosis, treatment or efficacy is promised, and there is no monthly plan, subscription or auto-renewal. HerbMind is educational only and not medical advice. Pricing may change; you will be notified before any charging begins. Credits are not deducted in demo mode."}
      </p>
    </div>
  );
}
