import Home from "@/components/Home";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gadget Familia",
  description: "Shop the latest electronics at Gadget Familia",

};

export default function HomePage() {
  return (
    <>
      <Home />
    </>
  );
}
