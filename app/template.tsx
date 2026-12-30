/** Re-mounted on every navigation, so the page fades in each time you change route. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
