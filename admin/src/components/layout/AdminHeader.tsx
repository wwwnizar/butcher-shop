import { Form, NavLink } from 'react-router'
import { Button } from '../ui/Button.tsx'
import styles from './AdminHeader.module.css'

const PAGES = [
  { to: '/orders', label: 'Commandes' },
  { to: '/products', label: 'Produits' },
  { to: '/catalog', label: 'Catalogue' },
  { to: '/settings', label: 'Réglages' },
]

type Props = { userName: string; isLoggingOut: boolean }

export function AdminHeader({ userName, isLoggingOut }: Props) {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <span className={styles.brand}>Kilo et Quart</span>
        <span className={styles.user}>{userName}</span>
        <Form method="post" action="/logout">
          <Button type="submit" variant="secondary" isPending={isLoggingOut}>
            Déconnexion
          </Button>
        </Form>
      </div>
      <nav aria-label="Pages d’administration" className={styles.nav}>
        {PAGES.map((page) => (
          <NavLink key={page.to} to={page.to} className={styles.link}>
            {page.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
