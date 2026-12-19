import Dashboard from "@/components/Dashboard";

// The page itself stays a Server Component; all interactivity lives in
// the client-side <Dashboard /> component.
export default function HomePage() {
  return <Dashboard />;
}
