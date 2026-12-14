"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CREDIT_COST_DEEP_THINK, CREDIT_COST_STANDARD, CREDIT_PACKS, FREE_DAILY_QUESTIONS, PLANS } from "@/lib/credits";
import { getAccountId } from "../account";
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
  const pro = PLANS[1];
  const card = "rounded-2xl border border-[#d8cfb8] bg-white/70 p-5 shadow-sm";
  const soonBtn = "mt-4 w-full cursor-not-allowed rounded-full bg-[#8a7a52]/40 px-4 py-2 text-sm font-semibold text-white";

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#22301f]">{zh ? "定价" : "Pricing"}</h1>
      <p className="mt-2 text-sm leading-relaxed text-[#5a6650]">
        {zh
          ? `免费版每天 ${FREE_DAILY_QUESTIONS} 次提问。超出后可用积分继续：普通提问 ${CREDIT_COST_STANDARD} 积分/次，深度思考 ${CREDIT_COST_DEEP_THINK} 积分/次。`
          : `The free plan includes ${FREE_DAILY_QUESTIONS} questions a day. Beyond that, credits keep you going: ${CREDIT_COST_STANDARD} credit per standard question, ${CREDIT_COST_DEEP_THINK} for deep think.`}
      </p>
      <p className="mt-2 inline-block rounded-full bg-[#b5533c]/10 px-3 py-1 text-xs font-semibold text-[#b5533c]">
        {zh ? "支付即将开通（Coming soon）——现在不收钱" : "Payments coming soon — nothing is charged yet"}
      </p>
      {balance !== null && (
        <p className="mt-3 text-sm font-semibold text-[#22301f]">
          {zh ? `我的积分余额：${balance}` : `My credit balance: ${balance}`}
        </p>
      )}

      <section className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className={card}>
          <h2 className="text-lg font-bold text-[#22301f]">{zh ? "免费版" : "Free"}</h2>
          <p className="mt-1 text-3xl font-bold text-[#22301f]">$0</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[#5a6650]">
            <li>{zh ? `每天 ${free.dailyFree} 次提问` : `${free.dailyFree} questions per day`}</li>
            <li>{zh ? "3,010 条知识库 + 来源引用" : "3,010-entry knowledge base with citations"}</li>
            <li>{zh ? "智能搜索联网文献" : "Smart-search live literature"}</li>
            <li>{zh ? "全球语言切换" : "World-language switching"}</li>
          </ul>
          <Link href="/ask" className="mt-4 block rounded-full bg-[#2e4228] px-4 py-2 text-center text-sm font-semibold text-[#f7f3ea]">
            {zh ? "开始提问" : "Start chatting"}
          </Link>
        </div>

        <div className={`${card} border-[#b5533c]/50`}>
          <h2 className="text-lg font-bold text-[#22301f]">{zh ? "专业版" : "Pro"} <span className="text-xs font-semibold text-[#b5533c]">{zh ? "示例定价" : "example pricing"}</span></h2>
          <p className="mt-1 text-3xl font-bold text-[#22301f]">${pro.priceUsd}<span className="text-sm font-normal text-[#5a6650]">{zh ? " /月" : " /month"}</span></p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[#5a6650]">
            <li>{zh ? `每月 ${pro.credits} 积分（约 ${pro.credits} 次普通提问）` : `${pro.credits} credits monthly (~${pro.credits} standard questions)`}</li>
            <li>{zh ? "包含免费版全部功能" : "Everything in Free"}</li>
            <li>{zh ? "深度思考优先额度" : "Deep-think allowance included"}</li>
          </ul>
          <button disabled className={soonBtn}>{zh ? "支付即将开通" : "Coming soon"}</button>
        </div>
      </section>

      <h2 className="mt-8 text-xl font-bold text-[#22301f]">{zh ? "积分包" : "Credit packs"} <span className="text-xs font-semibold text-[#b5533c]">{zh ? "示例定价 · 支付即将开通" : "example pricing · payments coming soon"}</span></h2>
      <section className="mt-3 grid gap-4 sm:grid-cols-3">
        {CREDIT_PACKS.map((p) => (
          <div key={p.id} className={card}>
            <p className="text-2xl font-bold text-[#22301f]">{p.credits} {zh ? "积分" : "credits"}</p>
            <p className="mt-1 text-sm text-[#5a6650]">${p.priceUsd} · ${(p.priceUsd / p.credits).toFixed(3)}/{zh ? "积分" : "credit"}</p>
            <button disabled className={soonBtn}>{zh ? "支付即将开通" : "Coming soon"}</button>
          </div>
        ))}
      </section>

      <section className={`${card} mt-8`}>
        <h2 className="text-lg font-bold text-[#22301f]">{zh ? "兑换码" : "Redeem a code"}</h2>
        <p className="mt-1 text-sm text-[#5a6650]">
          {zh ? "有兑换码？输入后积分立即到账（一次性，兑换后失效）。" : "Have a code? Credits are added instantly. Codes are one-time use."}
        </p>
        <div className="mt-3 flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="HM-XXXX-XXXX-XXXX-XXXX"
            className="min-w-0 flex-1 rounded-full border border-[#d8cfb8] bg-white px-4 py-2 text-sm uppercase text-[#22301f]"
          />
          <button onClick={redeem} disabled={busy} className="rounded-full bg-[#b5533c] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {zh ? "兑换" : "Redeem"}
          </button>
        </div>
        {msg && <p className="mt-2 text-sm text-[#5a6650]">{msg}</p>}
      </section>

      <p className="mt-6 text-xs leading-relaxed text-[#5a6650]">
        {zh
          ? "说明：付费只购买提问次数/积分，不承诺诊断、治疗或疗效；HerbMind 仅供教育科普，不替代医疗建议。示例定价可能调整，正式收费前会提前通知。演示模式下不扣积分。"
          : "Note: paid plans buy questions/credits only — no diagnosis, treatment or efficacy is promised. HerbMind is educational only and not medical advice. Example pricing may change; you will be notified before any charging begins. Credits are not deducted in demo mode."}
      </p>
    </div>
  );
}
