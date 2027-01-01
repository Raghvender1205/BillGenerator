'use client'
import Link from 'next/link'
import { Plus, Settings2 } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ChargeRate, ChargeRateInput } from '../lib/charge-rates'
import type { LineItem } from '../lib/invoice'

export default function ChargePresets({
  rates,
  items,
  loading,
  error,
  refresh,
  onAdd,
  onAddCustom,
  signedIn,
  children,
}: {
  rates: ChargeRate[]
  items: LineItem[]
  loading: boolean
  error: string
  refresh: () => void
  onAdd: (rate: ChargeRateInput & { id?: string }) => void
  onAddCustom: () => void
  signedIn: boolean
  children: ReactNode
}) {
  if (!signedIn) return children
  const selected = rates.filter((rate) => rate.enabled)
  const available = selected.filter(
    (rate) =>
      !items.some(
        (item) =>
          item.type === 'regular' &&
          (item.chargeId
            ? item.chargeId === rate.id
            : item.title.trim().toLowerCase() === rate.name.toLowerCase()),
      ),
  )
  return (
    <div className="charge-shortcuts">
      {loading ? (
        <p role="status">Loading your charges…</p>
      ) : error ? (
        <>
          <p className="form-error" role="alert">
            {error}
          </p>
          <button type="button" className="text-button" onClick={refresh}>
            Retry loading charges
          </button>
        </>
      ) : available.length ? (
        <>
          {available.map((charge) => (
            <button
              key={charge.id}
              type="button"
              className="text-button charge-shortcut"
              aria-label={`Add ${charge.name}`}
              onClick={() => onAdd(charge)}
            >
              <Plus size={15} aria-hidden="true" />
              {charge.name}
            </button>
          ))}
        </>
      ) : selected.length ? (
        <button type="button" className="text-button" onClick={onAddCustom}>
          <Plus size={15} aria-hidden="true" /> Add charge
        </button>
      ) : (
        <p>
          Rent is ready.{' '}
          <Link href="/settings">
            Set up your additional charges in Settings
          </Link>{' '}
          whenever you need them.
        </p>
      )}
      {children}
      {!loading && !error && selected.length > 0 ? (
        <Link
          className="text-button charge-settings-link"
          href="/settings"
          aria-label="Charge settings"
        >
          <Settings2 size={14} aria-hidden="true" />
          Settings
        </Link>
      ) : null}
    </div>
  )
}
