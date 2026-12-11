import { Card, CardContent } from "./ui/card";

interface StationInfoCardProps {
  name: string;
  code: string;
  waterLevel: string;
  /** Optional status dot. Leave unset when there is no validated threshold to judge by. */
  status?: "safe" | "warning" | "critical";
  /** Optional extra line, e.g. the trend. */
  detail?: string;
  onClick?: () => void;
}

const statusColors = {
  safe: "bg-green-500",
  warning: "bg-yellow-500",
  critical: "bg-red-500",
};

export function StationInfoCard({ name, code, waterLevel, status, detail, onClick }: StationInfoCardProps) {
  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onClick}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              {status && <div className={`w-3 h-3 rounded-full ${statusColors[status]}`}></div>}
              <h3 className="font-medium">{name}</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-1">{code}</p>
            <p className="text-sm">Level: {waterLevel}</p>
            {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
