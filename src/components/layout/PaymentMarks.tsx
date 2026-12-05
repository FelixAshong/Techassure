import styles from "./PaymentMarks.module.css";

/** Accepted payment methods, drawn in CSS (no third-party logo files). */
export function PaymentMarks() {
  return (
    <span className={styles.marks} aria-label="We accept MTN MoMo, Telecel Cash, Visa and Mastercard">
      <span className={styles.momo}>MTN MoMo</span>
      <span className={styles.telecel}>Telecel Cash</span>
      <span className={styles.visa}>VISA</span>
      <span className={styles.mc} aria-hidden>
        <i />
        <i />
      </span>
    </span>
  );
}
