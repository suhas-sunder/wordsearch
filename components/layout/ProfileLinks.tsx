import { BriefcaseBusiness } from "lucide-react";
import styles from "./ProfileLinks.module.css";

export function ProfileLinks({ label, profiles }: {
  label: string;
  profiles: readonly { name: string; href: string; icon?: string }[];
}) {
  return (
    <nav aria-label={label}>
      <ul className={styles.list}>
        {profiles.map(({ href, name, icon }) => (
          <li key={href}>
            <a className={styles.link} href={href} rel="external noreferrer">
              <span className={styles.icon}>
                {icon ? <img src={icon} alt="" width={16} height={16} loading="lazy" decoding="async" />
                  : <BriefcaseBusiness size={16} aria-hidden="true" />}
              </span>
              {name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
