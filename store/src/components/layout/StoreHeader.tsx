import { Form, Link, NavLink } from 'react-router'
import styles from './StoreHeader.module.css'

type Props = { userName: string | null; cartCount: number }

export function StoreHeader({ userName, cartCount }: Props) {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link to="/" className={styles.brand}>
          Kilo et Quart
        </Link>
        <nav aria-label="Site" className={styles.nav}>
          {userName === null ? (
            <NavLink to="/login" className={styles.link}>
              Connexion
            </NavLink>
          ) : (
            <NavLink to="/orders" className={styles.link}>
              Commandes
            </NavLink>
          )}
          <NavLink to="/cart" className={`${styles.link} ${styles.cart}`} aria-label={`Panier, ${cartCount} article${cartCount > 1 ? 's' : ''}`}>
            Panier
            {cartCount > 0 && <span className={styles.count}>{cartCount}</span>}
          </NavLink>
        </nav>
      </div>
      {userName !== null && (
        <Form method="post" action="/logout" className={styles.user}>
          <span className={styles.name}>Bonjour, {userName}</span>
          <button type="submit" className={styles.logout}>
            Se déconnecter
          </button>
        </Form>
      )}
    </header>
  )
}
