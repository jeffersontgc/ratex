import React from 'react'
import { APP_NAME } from '../utils/constants'
import { NAV_ITEMS, UI_TEXTS } from '../utils/data'

export interface HeaderProps {
  className?: string
}

const Header = ({ className = '' }: HeaderProps): React.JSX.Element => {
  return (
    <header
      className={`sticky top-0 z-50 w-full border-b border-[var(--gp-line)] bg-[var(--gp-canvas)] ${className}`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <a
          href="#"
          className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[var(--gp-line)] bg-[var(--gp-surface)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--gp-pulse)]"></span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-base font-bold tracking-tight text-[var(--gp-ink)]">
              {APP_NAME}
            </span>
            <span className="hidden text-xs text-[var(--gp-ink-3)] sm:inline">
              · Divisas
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-6 sm:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="text-xs font-medium text-[var(--gp-ink-2)] transition-colors hover:text-[var(--gp-ink)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 rounded-full border border-[var(--gp-line)] bg-[var(--gp-surface)] px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--gp-pulse)]"></span>
          <span className="text-[11px] font-medium text-[var(--gp-ink-2)]">
            {UI_TEXTS.liveStatusText}
          </span>
        </div>
      </div>
    </header>
  )
}

export default Header
