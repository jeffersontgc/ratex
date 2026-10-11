"use client";

import React, { useState } from "react";
import { useConverterStore } from "../store/useConverterStore";
import { useRatesStore } from "../store/useRatesStore";
import { DEFAULT_BASE_CURRENCY } from "../utils/constants";
import { UI_TEXTS } from "../utils/data";
import {
  calculateInverseRate,
  convertCurrency,
  formatCurrencyAmount,
  formatDisplayDate,
  formatExchangeRate,
  getCurrencyMeta,
  getSingleRate,
  sanitizeAmountInput,
} from "../utils/util";
import CurrencySelect from "./CurrencySelect";
import {
  ArrowLeftRight,
  Copy,
  Check,
  Clock,
  ShieldCheck,
  Camera,
} from "lucide-react";
import PriceScannerModal from "./PriceScannerModal";
import QuickAmounts from "./QuickAmounts";

export interface ConverterCardProps {
  rates: Record<string, number>;
  date: string;
  base?: string;
}

const ConverterCard: React.FC<ConverterCardProps> = ({
  rates,
  date,
  base = DEFAULT_BASE_CURRENCY,
}) => {
  const activeProvider = useRatesStore((state) =>
    state.getActiveProviderInfo(),
  );
  const amount = useConverterStore((state) => state.amount);
  const sourceCurrency = useConverterStore((state) => state.sourceCurrency);
  const targetCurrency = useConverterStore((state) => state.targetCurrency);
  const setAmount = useConverterStore((state) => state.setAmount);
  const setSourceCurrency = useConverterStore(
    (state) => state.setSourceCurrency,
  );
  const setTargetCurrencyAction = useConverterStore(
    (state) => state.setTargetCurrency,
  );
  const swapCurrencies = useConverterStore((state) => state.swapCurrencies);

  const [rawInputValue, setRawInputValue] = useState<string>(amount.toString());
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedBreakdown, setCopiedBreakdown] = useState<boolean>(false);
  const [showInverseInBadge, setShowInverseInBadge] = useState<boolean>(false);
  const [isSwapping, setIsSwapping] = useState<boolean>(false);
  const [scannerOpen, setScannerOpen] = useState<boolean>(false);

  React.useEffect(() => {
    setRawInputValue(amount.toString());
  }, [amount]);

  const handleAmountInputChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    const raw = event.target.value;
    setRawInputValue(raw);
    const sanitized = sanitizeAmountInput(raw);
    setAmount(sanitized);
  };

  const handleClearInput = () => {
    setRawInputValue("0");
    setAmount(0);
  };

  const handleSwapWithAnimation = () => {
    setIsSwapping(true);
    swapCurrencies();
    setTimeout(() => setIsSwapping(false), 400);
  };

  const convertedValue = React.useMemo(() => {
    return convertCurrency(amount, sourceCurrency, targetCurrency, rates, base);
  }, [amount, sourceCurrency, targetCurrency, rates, base]);

  const singleUnitRate = React.useMemo(() => {
    return getSingleRate(sourceCurrency, targetCurrency, rates, base);
  }, [sourceCurrency, targetCurrency, rates, base]);

  const inverseUnitRate = React.useMemo(() => {
    return calculateInverseRate(singleUnitRate);
  }, [singleUnitRate]);

  const sourceMeta = getCurrencyMeta(sourceCurrency);
  const targetMeta = getCurrencyMeta(targetCurrency);

  // Copy converted amount
  const handleCopyAmount = async () => {
    try {
      const formatted = formatCurrencyAmount(convertedValue);
      await navigator.clipboard.writeText(`${formatted} ${targetCurrency}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  // Copy full breakdown
  const handleCopyBreakdown = async () => {
    try {
      const text = `${formatCurrencyAmount(amount)} ${sourceCurrency} = ${formatCurrencyAmount(convertedValue)} ${targetCurrency} (Tasa: 1 ${sourceCurrency} = ${formatExchangeRate(singleUnitRate)} ${targetCurrency} vía ${activeProvider.name})`;
      await navigator.clipboard.writeText(text);
      setCopiedBreakdown(true);
      setTimeout(() => setCopiedBreakdown(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  return (
    <div className="relative rounded-[20px] sm:rounded-[32px] border border-[var(--au-border)] bg-[var(--au-card)] p-4 shadow-2xl sm:p-8 backdrop-blur-2xl overflow-hidden">
      {/* ── Aurora decorative gradient line ── */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-violet-500/60 to-transparent" />
      {/* Background ambient glow */}
      <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-40 w-[60%] rounded-full bg-gradient-to-b from-violet-600/8 via-cyan-500/5 to-transparent blur-3xl" />

      {/* ── Card Header ── */}
      <div className="relative flex flex-col justify-between gap-3 sm:gap-4 border-b border-[var(--au-border)] pb-4 sm:pb-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 sm:gap-3">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white md:text-3xl">
              {UI_TEXTS.converterTitle}
            </h2>
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] font-bold text-emerald-400 border border-emerald-500/20 shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              En directo
            </span>
          </div>
          <p className="mt-1 text-xs text-[var(--au-ink-2)] sm:text-sm">
            {UI_TEXTS.converterSubtitle}
          </p>
        </div>

        {/* Status micro-badges */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--au-border)] bg-[var(--au-void)]/50 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] font-medium text-[var(--au-ink-2)] backdrop-blur-lg shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-pulse"></span>
            <span>Fuente:</span>
            <strong className="text-white font-semibold">
              {activeProvider.shortName}
            </strong>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-[var(--au-border)] bg-[var(--au-void)]/50 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] text-[var(--au-ink-3)] backdrop-blur-lg shrink-0">
            <Clock className="h-3 w-3 text-cyan-400" />
            <span>{formatDisplayDate(date)}</span>
          </div>
        </div>
      </div>

      {/* ── Conversion Cockpit ── */}
      <div className="relative mt-4 sm:mt-6 flex flex-col gap-3 lg:grid lg:grid-cols-12 lg:items-center lg:gap-4">
        {/* ── PANEL: TÚ ENVÍAS ── */}
        <div className="group rounded-[20px] sm:rounded-[24px] border border-[var(--au-border)] bg-[var(--au-void)]/60 p-4 sm:p-5 transition-all duration-300 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--au-ink-3)]">
              Tú envías
            </span>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                title="Escanear precio de carta o etiqueta con cámara"
                className="hidden sm:flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/40 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 transition-all hover:bg-emerald-900/50 hover:text-white active:scale-95 cursor-pointer shadow-sm"
              >
                <Camera className="h-3 w-3 text-emerald-400" />
                <span>Escanear precio</span>
              </button>
              <span className="text-[11px] font-semibold text-violet-400 shrink-0">
                Moneda base
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="relative flex-1">
              <div className="flex items-baseline">
                <span className="mr-1.5 font-display text-2xl font-bold text-[var(--au-ink-3)]">
                  {sourceMeta.symbol}
                </span>
                <input
                  id="amount-input"
                  type="text"
                  inputMode="decimal"
                  value={rawInputValue}
                  placeholder="0.00"
                  onChange={handleAmountInputChange}
                  className="w-full bg-transparent font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums outline-none md:text-4xl placeholder:text-[var(--au-ink-muted)] focus-aurora"
                />
              </div>
            </div>

            {rawInputValue && rawInputValue !== "0" && (
              <button
                type="button"
                onClick={handleClearInput}
                className="rounded-lg p-1.5 text-[var(--au-ink-3)] transition-colors hover:bg-[var(--au-elevated)] hover:text-white"
                title="Limpiar monto"
              >
                ✕
              </button>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--au-border)]">
            <CurrencySelect
              id="source-currency"
              label={UI_TEXTS.fromCurrencyLabel}
              value={sourceCurrency}
              onChange={setSourceCurrency}
            />
          </div>
        </div>

        {/* ── CENTRAL SWAP ORB ── */}
        <div className="flex justify-center py-1 lg:col-span-2">
          <button
            type="button"
            onClick={handleSwapWithAnimation}
            aria-label={UI_TEXTS.swapCurrenciesAria}
            className={`group relative flex h-12 w-12 sm:h-16 sm:w-16 cursor-pointer items-center justify-center rounded-2xl border border-violet-500/30 bg-aurora-gradient text-white shadow-xl glow-violet transition-all duration-400 hover:scale-110 hover:shadow-2xl active:scale-95 ${
              isSwapping ? "rotate-180" : ""
            }`}
            style={{
              transition:
                "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease",
            }}
          >
            <ArrowLeftRight className="h-5 w-5 transition-transform duration-300 group-hover:rotate-180" />
            <span className="pointer-events-none absolute -bottom-7 hidden text-[10px] font-bold text-violet-300 opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:block">
              Invertir
            </span>
          </button>
        </div>

        {/* ── PANEL: TÚ RECIBES ── */}
        <div className="group rounded-[20px] sm:rounded-[24px] border border-cyan-500/20 bg-gradient-to-b from-[var(--au-elevated)]/40 to-[var(--au-void)]/60 p-4 sm:p-5 shadow-lg shadow-cyan-500/5 transition-all duration-300 hover:border-cyan-400/40 hover:shadow-xl hover:shadow-cyan-500/10 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
              Tú recibes
            </span>
            <button
              type="button"
              onClick={handleCopyAmount}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--au-border)] bg-[var(--au-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--au-ink-2)] transition-all hover:border-violet-500/40 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-400">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-3 flex items-baseline justify-between gap-2 overflow-hidden">
            <div className="flex items-baseline gap-2 min-w-0">
              <span className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white md:text-4xl tabular-nums truncate">
                {formatCurrencyAmount(convertedValue)}
              </span>
              <span className="font-display text-base font-bold text-cyan-400 shrink-0">
                {targetCurrency}
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--au-border)]">
            <CurrencySelect
              id="target-currency"
              label={UI_TEXTS.toCurrencyLabel}
              value={targetCurrency}
              onChange={setTargetCurrencyAction}
            />
          </div>
        </div>
      </div>

      {/* ── Quick Amounts ── */}
      <div className="mt-4 sm:mt-5 rounded-2xl border border-[var(--au-border)] bg-[var(--au-void)]/40 p-2.5 sm:p-3 backdrop-blur-lg">
        <QuickAmounts />
      </div>

      {/* ── Rate Breakdown Bar ── */}
      <div className="mt-4 sm:mt-5 rounded-[16px] sm:rounded-2xl border border-[var(--au-border)] bg-[var(--au-surface)] p-3.5 sm:p-4 backdrop-blur-xl md:p-5">
        <div className="flex flex-col justify-between gap-3 sm:gap-4 sm:flex-row sm:items-center">
          {/* Rate info with toggle */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-[var(--au-ink-3)]">
                Tipo de cambio oficial:
              </span>
              <button
                type="button"
                onClick={() => setShowInverseInBadge(!showInverseInBadge)}
                title="Alternar cálculo directo / inverso"
                className="group flex cursor-pointer items-center gap-1.5 rounded-xl border border-violet-500/20 bg-violet-500/8 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-violet-300 transition-all hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white"
              >
                <span className="font-display tabular-nums">
                  {showInverseInBadge
                    ? `1 ${targetCurrency} = ${formatExchangeRate(inverseUnitRate)} ${sourceCurrency}`
                    : `1 ${sourceCurrency} = ${formatExchangeRate(singleUnitRate)} ${targetCurrency}`}
                </span>
                <ArrowLeftRight className="h-3 w-3 opacity-60 group-hover:opacity-100" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>0% sobreprecio oculto · Tasa real de mercado</span>
            </div>
          </div>

          {/* Copy full breakdown */}
          <button
            type="button"
            onClick={handleCopyBreakdown}
            className="flex w-full sm:w-auto justify-center cursor-pointer items-center gap-2 rounded-xl border border-[var(--au-border)] bg-[var(--au-void)]/50 px-4 py-2.5 text-xs font-medium text-[var(--au-ink-2)] transition-all hover:border-violet-500/40 hover:bg-[var(--au-elevated)] hover:text-white active:scale-95"
          >
            {copiedBreakdown ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-semibold">
                  ¡Desglose copiado!
                </span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copiar cotización</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Camera Price Scanner Modal */}
      <PriceScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
      />
    </div>
  );
};

export default ConverterCard;
