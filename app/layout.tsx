import type { Metadata } from "next";
import "./globals.css";
import Header from "./components/Header/Header";
import { ReactQueryProvider } from "./components/providers/ReactQueryProvider";
import { LearningProvider } from "./context/LearningContext";
import Toast from "./components/Toast/Toast";

export const metadata: Metadata = {
  title: "Learning",
  description: "Learning",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {

  return (
    <html lang="pt-br">
      <body className="min-h-screen flex flex-col">
        <ReactQueryProvider>
          <LearningProvider>
            <Header />
            <div className={`flex flex-col flex-1 min-h-0 w-full`}>
              {children}
            </div>
            <Toast />
          </LearningProvider>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
