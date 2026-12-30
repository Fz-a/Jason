"use client";

import { useEffect, useState } from "react";
import { tryUnlockGate } from "../lib/gate";
import { useLocale } from "../lib/i18n";

type GatePromptProps = {
	open: boolean;
	onClose: () => void;
	onSuccess: () => void;
};

/** Shared password dialog used by the corner menu and the hero entry. */
export function GatePrompt({ open, onClose, onSuccess }: GatePromptProps) {
	const { t } = useLocale();
	const [input, setInput] = useState("");
	const [error, setError] = useState(false);

	function reset() {
		setInput("");
		setError(false);
	}

	function close() {
		reset();
		onClose();
	}

	useEffect(() => {
		if (!open) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") onClose();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open, onClose]);

	if (!open) return null;

	return (
		<div
			className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1E1E1E]/60 px-4 backdrop-blur-[3px]"
			onClick={close}
		>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					if (tryUnlockGate(input)) {
						reset();
						onSuccess();
					} else {
						setError(true);
						setInput("");
					}
				}}
				onClick={(event) => event.stopPropagation()}
				className="relative w-full max-w-[22rem] border border-[#1E1E1E]/15 bg-[#F4F3EF] p-7 shadow-[0_24px_60px_rgba(30,30,30,0.22)]"
			>
				<div className="flex items-center justify-between gap-3">
					<p className="flex items-center gap-2 text-[0.64rem] font-extrabold uppercase tracking-[0.22em] text-[#1E1E1E]">
						<span
							aria-hidden="true"
							className="inline-block h-2 w-4 bg-[#D5C7EA]"
						/>
						<span>{t("gate.title")}</span>
					</p>
					<button
						type="button"
						onClick={close}
						aria-label={t("journey.close")}
						className="cursor-pointer text-[0.72rem] font-bold text-[#6E6D68] transition-colors hover:text-[#1E1E1E]"
					>
						×
					</button>
				</div>
				<input
					type="password"
					autoFocus
					value={input}
					onChange={(event) => {
						setInput(event.target.value);
						setError(false);
					}}
					placeholder={t("gate.placeholder")}
					className={`mt-5 w-full border bg-white/80 px-3.5 py-2.5 text-[0.88rem] text-[#1E1E1E] placeholder:text-[#6E6D68]/65 outline-none transition-colors ${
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
			</form>
		</div>
	);
}
