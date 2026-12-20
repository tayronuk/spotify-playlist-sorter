import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { DashboardClient } from "@/components/dashboard-client";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "dashboard" });
  return {
    title: t("title"),
  };
}

export default async function DashboardPage({ params }: Props) {
  const { locale } = await params;
  const session = await auth();

  if (!session?.accessToken) {
    redirect(`/${locale}`);
  }

  if (session.error === "RefreshAccessTokenError") {
    redirect(`/${locale}?error=token_expired`);
  }

  return <DashboardClient />;
}
