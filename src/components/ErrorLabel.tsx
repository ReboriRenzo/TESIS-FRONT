import { Label } from "@/components/ui/label";
export default function ErrorLabel({ error }: { error: string }) {
  return <Label className="text-red-500">{error}</Label>;
}