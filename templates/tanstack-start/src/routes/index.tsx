import { createFileRoute } from "@tanstack/react-router";
import { StarterPage } from "../components/starter-page";

export const Route = createFileRoute("/")({ component: StarterPage });
