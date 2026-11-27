import { Hero } from "@/components/home/Hero";
import { WorkShowcase } from "@/components/home/WorkShowcase";
import { MoreWork } from "@/components/home/MoreWork";
import { StackExplorer } from "@/components/home/StackExplorer";
import { Experience } from "@/components/home/Experience";
import { Approach } from "@/components/home/Approach";
import { Contact } from "@/components/home/Contact";

export default function HomePage() {
  return (
    <>
      <Hero />
      <WorkShowcase />
      <MoreWork />
      <StackExplorer />
      <Experience />
      <Approach />
      <Contact />
    </>
  );
}
