import { PropsWithChildren } from "react";
import { Screen } from "@/ui/Screen";
import { AppHeader } from "@/ui/AppHeader";

type AppLayoutProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  scroll?: boolean;
  showBack?: boolean;
}>;

export function AppLayout({
  title,
  subtitle,
  children,
  scroll = true,
  showBack = false,
}: AppLayoutProps) {
  return (
    <Screen scroll={scroll}>
      <AppHeader title={title} subtitle={subtitle} showBack={showBack} />
      {children}
    </Screen>
  );
}
