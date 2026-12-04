"use client";

import { useSyncExternalStore } from "react";
import {
  Box,
  Button,
  Center,
  Container,
  IconButton,
  Stack,
  Text,
  ThemeToggleButton,
} from "@zentara-co/zenos-ui";

const subscribe = () => () => {};

function ThemeControl() {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const icon = (
    <Box as="img" src="/theme.svg" alt="" width={20} height={20} className="size-5 dark:invert" />
  );
  const className =
    "size-12 rounded-full border border-text-default bg-background-default hover:bg-background-neutral-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text-default";

  return mounted ? (
    <ThemeToggleButton aria-label="Toggle dark mode" icon={icon} className={className} />
  ) : (
    <IconButton aria-label="Toggle dark mode" disabled className={className}>
      {icon}
    </IconButton>
  );
}

export function StarterPage() {
  return (
    <Stack as="div" gap="0" className="relative min-h-dvh bg-background-default text-text-default">
      <Stack
        as="header"
        direction="row"
        justify="end"
        padding={{ base: "5", md: "8" }}
        className="absolute inset-x-0 top-0 z-10"
      >
        <ThemeControl />
      </Stack>
      <Center
        as="main"
        className="min-h-dvh flex-1 px-6 py-28 sm:py-32"
        aria-labelledby="starter-title"
      >
        <Container size="xl" paddingX="0" className="w-full">
          <Stack
            as="section"
            align="center"
            gap={{ base: "6", md: "8" }}
            className="w-full text-center"
          >
            <Stack
              direction="row"
              align="center"
              justify="center"
              gap={{ base: "6", sm: "10", md: "14" }}
              aria-label="Zenos and React Router"
            >
              <Box
                as="img"
                src="/zenos.svg"
                alt="Zenos"
                width={144}
                height={144}
                fetchPriority="high"
                className="size-24 sm:size-32 md:size-36"
              />
              <Text
                as="span"
                size="l"
                color="subtle"
                aria-hidden="true"
                className="text-3xl font-light"
              >
                +
              </Text>
              <Box
                as="img"
                src="/framework.svg"
                alt="React Router"
                width={144}
                height={144}
                className="size-24 object-contain sm:size-32 md:size-36 dark:hidden"
              />
              <Box
                as="img"
                src="/framework-dark.svg"
                alt="React Router"
                width={144}
                height={144}
                className="hidden size-24 object-contain sm:size-32 md:size-36 dark:block"
              />
            </Stack>
            <Stack align="center" gap="4" className="w-full max-w-5xl text-center">
              <Text
                as="h1"
                id="starter-title"
                type="heading"
                size="h1"
                align="center"
                className="w-full text-center text-4xl leading-tight font-medium tracking-tight sm:text-5xl lg:text-6xl"
              >
                Zenos + React Router Starter Template
              </Text>
              <Text
                as="p"
                size="l"
                color="subtle"
                align="center"
                className="w-full max-w-xl text-center text-base leading-relaxed sm:text-lg"
              >
                Start building with Zenos UI and React Router framework mode. Your components,
                styles, and tools are ready.
              </Text>
            </Stack>
            <Stack
              as="nav"
              aria-label="Zenos resources"
              direction={{ base: "column", sm: "row" }}
              align="center"
              justify="center"
              gap="4"
              className="mt-3 w-full sm:mt-6 sm:w-auto"
            >
              <Button
                onClick={() =>
                  window.open(
                    "https://zenos-ui.pages.dev/getting-started/introduction/",
                    "_blank",
                    "noopener,noreferrer",
                  )
                }
                variant="primary"
                size="lg"
                className="min-h-12 w-full justify-center rounded-full text-center sm:w-44"
              >
                Documentation
              </Button>
              <Button
                onClick={() =>
                  window.open(
                    "https://zenos-ui.pages.dev/playground/",
                    "_blank",
                    "noopener,noreferrer",
                  )
                }
                variant="ghost"
                size="lg"
                className="min-h-12 w-full justify-center rounded-full text-center sm:w-44"
              >
                Playground
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Center>
    </Stack>
  );
}
