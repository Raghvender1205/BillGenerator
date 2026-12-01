import Link from 'next/link'
import { Layers2, ArrowUpRight, Settings2 } from 'lucide-react'
import { ModeToggle } from './mode-toggle'
import { currentUser } from '../lib/supabase/server'
import SignOutForm from './sign-out-form'
export default async function Header() {
  const user = await currentUser()
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link
          href="/"
          prefetch={Boolean(user)}
          className="brand"
          aria-label="RentFlow home"
        >
          <span className="brand-symbol">
            <Layers2 size={23} strokeWidth={1.8} aria-hidden="true" />
          </span>
          rentflow<span className="brand-dot">.</span>
        </Link>
        <nav aria-label="Main navigation">
          <Link
            className="nav-current"
            href="/#invoice-editor"
            prefetch={Boolean(user)}
          >
            Invoice builder
          </Link>
          <Link className="nav-help" href="/history" prefetch={Boolean(user)}>
            Invoice history <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <span className="nav-divider" />
          {user ? (
            <div className="account-menu">
              <Link
                href="/settings"
                className="profile-link"
                aria-label="Profile settings"
              >
                <Settings2 size={19} aria-hidden="true" />
                <span>Profile settings</span>
              </Link>
              <span className="account-email" title={user.email}>
                {user.email}
              </span>
              <SignOutForm />
            </div>
          ) : (
            <Link href="/login" prefetch={false}>
              Sign in
            </Link>
          )}
          <ModeToggle />
        </nav>
      </div>
    </header>
  )
}
