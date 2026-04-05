import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Import the Chatbot component we just created
import Chatbot from "@/components/chatbot"; 

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CollabCanvas",
  description: "The ultimate SaaS platform for team collaboration and whiteboarding.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        
        {/* Your main app content renders here */}
        {children}
        
        {/* The Floating Chatbot sits here! 
          Because it is in the layout, it will persist across every page route 
          (Individual Dashboard, Org Dashboard, Pricing, etc.) 
        */}
        <Chatbot />
        
      </body>
    </html>
  );
}