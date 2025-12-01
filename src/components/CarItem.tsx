import { Label } from "@/components/ui/label";
export const CarItem = ({ label, value, icon }: { label: string, value: string, icon?: React.ReactNode }) => {
    return (
      <div className="flex items-center gap-3 ">
        <div className="flex items-center gap-1">
            {icon}
            <Label className="text-sm font-medium dark:text-gray-300 text-gray-600">{label}:</Label>
        </div>
            <Label className="text-sm font-medium dark:text-white text-gray-900">{value}</Label>
      </div>
    )
  }