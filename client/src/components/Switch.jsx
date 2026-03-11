import styles from "../App.module.css"

export default function Switch({ setisLogin }) {
  return (
    <div className={styles.switchContainer}>
      <button
        className={`${styles.switchButton} active`}
        onClick={() => setisLogin(true)}
      >
        Login
      </button>
      <button
        className={styles.switchButton}
        onClick={() => setisLogin(false)}
      >
        Register
      </button>
    </div>
  )
}