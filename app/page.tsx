import { redirect } from "next/navigation";

// Sin cliente explícito, se muestra el dashboard principal.
export default function Home() {
  redirect("/bizarro-fm");
}
