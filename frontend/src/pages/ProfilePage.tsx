import { Mail, Phone, ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProfilePage() {
  const { user } = useAuth();

  return (
    <AppShell title="Organization Profile" subtitle="Account details and credentials">
      <div className="max-w-2xl">
        <Card className="rounded-xl">
          <CardHeader className="flex flex-row items-center gap-4">
            {user?.logoUrl ? (
              <img
                src={user.logoUrl}
                alt={user.name}
                className="h-16 w-16 rounded-full object-cover border"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700">
                {user?.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CardTitle>{user?.name}</CardTitle>
                <Badge variant="secondary">{user?.role}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {user?.description && (
              <div>
                <p className="text-xs font-medium uppercase text-muted-foreground">
                  About
                </p>
                <p className="mt-1 text-foreground">{user.description}</p>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t">
              <div className="flex items-center gap-2 text-foreground">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{user?.email}</span>
              </div>
              <div className="flex items-center gap-2 text-foreground">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{user?.phone || "Not provided"}</span>
              </div>
              <div className="flex items-center gap-2 text-foreground">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>{user?.active ? "Active Organization" : "Inactive"}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
