"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { isGateUnlocked, subscribeGate, tryUnlockGate } from "../lib/gate";
import { useLocale } from "../lib/i18n";
import { LocaleToggle } from "./cssda/LocaleToggle";

/**
 * Client-side password lock for private routes (/graduate, /studio, /Introduce).
 * Subscribes directly to the reactive gate store in lib/gate.
 */
export function GateLock({
	kicker,
	title,
	children,
}: {
	kicker: string;
	title: string;
	children: ReactNode;
}) {
	const { t } = useLocale();
	const unlocked = useSyncExternalStore(
		subscribeGate,
		isGateUnlocked,
		() => false,
	);
	const [input, setInput] = useState("");
	const [error, setError] = useState(false);

	function submit(e: React.FormEvent) {
		e.preventDefault();
		if (tryUnlockGate(input)) {
			setInput("");
			setError(false);
		} else {
			setError(true);
			setInput("");
		}
	}

	if (unlocked) return <>{children}</>;

	return (
		<main className="cssda-page flex min-h-screen flex-col items-center justify-center bg-[#F4F3EF] px-4 text-[#1E1E1E]">
			<form
				onSubmit={submit}
				className="w-full max-w-[22rem] border border-[#1E1E1E]/14 bg-[#F4F3EF] p-8 shadow-[0_24px_64px_rgba(30,30,30,0.12)]"
			>
				<div className="flex items-center justify-between gap-3">
					<p className="flex items-center gap-2 text-[0.62rem] font-extrabold uppercase tracking-[0.24em] text-[#6E6D68]">
						<span
							aria-hidden="true"
							className="inline-block h-2 w-4 bg-[#D5C7EA]"
						/>
						<span>{kicker}</span>
					</p>
					<LocaleToggle />
				</div>
				<h1 className="mt-4 text-[1.25rem] font-extrabold tracking-[-0.02em] text-[#1E1E1E]">
					{title}
				</h1>
				<input
					type="password"
					autoFocus
					value={input}
					onChange={(e) => {
						setInput(e.target.value);
						setError(false);
					}}
					placeholder={t("gate.placeholder")}
					className={`mt-6 w-full border bg-white/85 px-3.5 py-2.5 text-[0.88rem] text-[#1E1E1E] placeholder:text-[#6E6D68]/65 outline-none transition-colors ${
						error
							? "border-red-400 bg-red-50/70"
							: "border-[#1E1E1E]/18 focus:border-[#1E1E1E]"
					}`}
				/>
				{error ? (
					<p className="mt-2 text-[0.72rem] font-medium text-red-600">
						{t("gate.error")}
					</p>
				) : null}
				<button
					type="submit"
					className="mt-5 w-full cursor-pointer bg-[#1E1E1E] py-2.5 text-[0.68rem] font-extrabold uppercase tracking-[0.24em] text-[#F4F3EF] transition-opacity hover:opacity-85"
				>
					{t("gate.enter")}
				</button>
				<div className="mt-5 flex justify-center border-t border-[#1E1E1E]/10 pt-4">
					<Link
						href="/"
						className="text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#6E6D68] transition-colors hover:text-[#1E1E1E]"
					>
						← {t("archive.back")}
					</Link>
				</div>
			</form>
		</main>
	);
}
