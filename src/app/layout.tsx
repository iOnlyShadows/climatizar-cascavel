import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Instalação e Higienização de Ar-Condicionado em Cascavel | Climatizar",
  description:
    "Venda, instalação, higienização e manutenção de ar-condicionado em Cascavel e região. Nota 5,0 em 188 avaliações no Google. Peça seu orçamento pelo WhatsApp.",
  // prévia de venda: fora dos buscadores até ir para o domínio do cliente
  robots: { index: false, follow: false },
  openGraph: {
    title: "Climatizar Cascavel | Ar-condicionado instalado e limpo do jeito certo",
    description: "Venda, instalação, higienização e manutenção em Cascavel e região.",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#031327" };

const schema = {
  "@context": "https://schema.org",
  "@type": "HVACBusiness",
  name: "Climatizar Cascavel Ar-condicionado",
  telephone: "+55 45 99115-6828",
  areaServed: "Cascavel e região, PR",
  address: { "@type": "PostalAddress", addressLocality: "Cascavel", addressRegion: "PR", addressCountry: "BR", streetAddress: "Cascavel Velho" },
  aggregateRating: { "@type": "AggregateRating", ratingValue: "5.0", reviewCount: "188" },
  makesOffer: ["Venda de ar-condicionado", "Instalação de ar-condicionado split", "Higienização de ar-condicionado", "Manutenção de ar-condicionado"].map((name) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name },
  })),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={poppins.variable}>
      <body className="grao bg-marinho">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        {children}
      </body>
    </html>
  );
}
