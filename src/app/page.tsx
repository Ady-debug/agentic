"use client";

import { useState } from "react";
import repaymentTerm from "./lib/repaymentTerm";

export default function Home() {
  const [balance, setBalance] = useState("");
  const [amount, setAmount] = useState("");

  const ready = balance !== "" && amount !== "";
  const months = ready ? repaymentTerm(Number(balance), Number(amount)) : null;

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-md flex-col gap-6 p-8">
        <h1 className="text-3xl font-semibold tracking-tight text-black dark:text-zinc-50">
          Repayment planner
        </h1>
        <label className="flex flex-col gap-1 text-zinc-800 dark:text-zinc-200">
          Balance
          <input
            type="number"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            className="rounded border border-zinc-300 bg-white p-2 text-black"
          />
        </label>
        <label className="flex flex-col gap-1 text-zinc-800 dark:text-zinc-200">
          Amount
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="rounded border border-zinc-300 bg-white p-2 text-black"
          />
        </label>
        <p role="status" className="text-xl text-black dark:text-zinc-50">
          {months !== null && `${months} months`}
        </p>
      </main>
    </div>
  );
}
