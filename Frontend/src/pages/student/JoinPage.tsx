import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useJoinSessionMutation } from "@/features/api/quizApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export default function JoinPage() {
  const [code, setCode] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const navigate = useNavigate();

  const [joinSession, { isLoading }] = useJoinSessionMutation();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const trimmed = code.trim();
    if (!trimmed) {
      setFormError("Code is required");
      return;
    }

    try {
      const res = await joinSession({ code: trimmed }).unwrap();
      navigate(`/student/sessions/${res.session.id}`);
    } catch (err: any) {
      setFormError(err?.data?.message ?? "Failed to join session");
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Join a Quiz Session</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="code">Session Code</Label>
              <Input
                id="code"
                placeholder="e.g. ABC123"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
            </div>
            {formError && (
              <p className="text-sm text-red-600">{formError}</p>
            )}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Joining..." : "Join"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
