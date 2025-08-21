import { WorkshopView } from "@/components/workshop-view";

export default function Home() {
  return (
      <main className="bg-background text-foreground">
        <WorkshopView isAdmin={true} />
      </main>
  ) 
}
