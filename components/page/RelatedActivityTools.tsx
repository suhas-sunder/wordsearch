import { ArrowUpRight } from "lucide-react";
import { activityToolContext } from "@/content/activity-tools";
import styles from "./RelatedActivityTools.module.css";

/** Optional server-rendered links with locally served brand imagery. */
export function RelatedActivityTools({ path }: { path: string }) {
  const context = activityToolContext(path);
  if (!context) return null;
  return (
    <section className={`content-section site-shell ${styles.section}`} data-related-activities aria-labelledby="related-activities-heading">
      <div className="section-heading">
        <h2 id="related-activities-heading">{context.heading}</h2>
      </div>
      <ul className={styles.list}>
        {context.links.map((tool) => (
          <li key={tool.href}>
            <a href={tool.href} rel="external noreferrer" className={styles.link}>
              <span className={styles.logo}><img src={tool.logo} alt="" width={32} height={32} loading="lazy" decoding="async" /></span>
              <span className={styles.copy}>
                <strong>{tool.task}</strong>
                <span>{tool.description}</span>
                {tool.task !== tool.name && <small>{tool.name}</small>}
              </span>
              <ArrowUpRight className={styles.arrow} size={16} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
