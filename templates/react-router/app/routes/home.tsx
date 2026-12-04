import { StarterPage } from "../../src/components/starter-page";

export function meta() {
  return [
    { title: "Zenos + React Router Starter Template" },
    { name: "description", content: "Build with Zenos UI and React Router framework mode." },
  ];
}

export default function Home() {
  return <StarterPage />;
}
