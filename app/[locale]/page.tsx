import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { LoginButton } from "@/components/login-button";
import { LandingNavbar } from "@/components/landing-navbar";
import { Music2, Zap, Eye, Save } from "lucide-react";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing" });
  return {
    title: t("hero_title"),
  };
}

function LandingPage() {
  const t = useTranslations("landing");

  const features = [
    {
      icon: <Zap className="h-5 w-5" />,
      title: t("feature_1_title"),
      desc: t("feature_1_desc"),
    },
    {
      icon: <Eye className="h-5 w-5" />,
      title: t("feature_2_title"),
      desc: t("feature_2_desc"),
    },
    {
      icon: <Save className="h-5 w-5" />,
      title: t("feature_3_title"),
      desc: t("feature_3_desc"),
    },
  ];

  return (
    <>
      <LandingNavbar />
      <main className="flex min-h-screen flex-col items-center justify-center px-4 pt-14 relative overflow-hidden">
      {/* Background gradient orbs */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 h-[400px] w-[400px] rounded-full bg-primary/8 blur-[100px]" />
        <div className="absolute -bottom-20 -left-20 h-[350px] w-[350px] rounded-full bg-primary/5 blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 max-w-3xl text-center">
        {/* Logo mark */}
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/30">
          <Music2 className="h-8 w-8 text-primary-foreground" />
        </div>

        {/* Hero text */}
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-tight">
            {t("hero_title")}
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg max-w-xl mx-auto leading-relaxed">
            {t("hero_subtitle")}
          </p>
        </div>

        {/* CTA */}
        <div className="flex flex-col items-center gap-3">
          <LoginButton />
          <p className="text-xs text-muted-foreground/70">{t("login_note")}</p>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 w-full">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-2 rounded-xl border border-border/50 bg-card/50 p-4 text-left backdrop-blur-sm"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                {feature.icon}
              </div>
              <h3 className="text-sm font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
    </>
  );
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const session = await auth();

  if (session?.accessToken && !session.error) {
    redirect(`/${locale}/dashboard`);
  }

  return <LandingPage />;
}
