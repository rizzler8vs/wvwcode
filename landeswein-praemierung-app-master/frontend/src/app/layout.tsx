import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import StoreProvider from "./StoreProvider";
import Authentication from "@/components/Authentication";
import Footer from "@/components/Footer";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-roboto",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Landesweinprämierung Württemberg",
    default: "Landesweinprämierung Württemberg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="de"
      className="h-full transition ease-in bg-white dark:bg-gray-900 text-black dark:text-white"
    >
      <body
        className={`${roboto.variable} antialiased flex flex-col min-h-full`}
      >
        <StoreProvider>
          <Authentication>
            <Navigation />
            <div className="flex-grow">{children}</div>
            <Footer />
          </Authentication>
        </StoreProvider>
      </body>
    </html>
  );
}
