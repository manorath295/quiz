import { useState } from "react";
import {
  useGetTeacherQuizzesQuery,
  useCreateQuizMutation,
  type Quiz,
} from "../../features/api/quizApi";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const [title, setTitle] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // RTK Query hooks
  const { data, isLoading, isError } = useGetTeacherQuizzesQuery();
  const [createQuiz, { isLoading: isCreating }] = useCreateQuizMutation();

  const quizzes = (data ?? []) as Quiz[];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError("Title is required");
      return;
    }

    try {
      await createQuiz({ title: title.trim() }).unwrap();
      setTitle("");
      toast.success("Quiz created successfully!");
    } catch (err: any) {
      const errorMessage = err?.data?.message ?? "Failed to create quiz";
      setFormError(errorMessage);
      toast.error(errorMessage);
    }
  }

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl sm:text-3xl font-semibold"
      >
        Teacher Dashboard
      </motion.h1>

      {/* Create Quiz */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Create New Quiz</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Quiz Title</Label>
                <Input
                  id="title"
                  placeholder="e.g. JavaScript Basics"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-11 sm:h-10"
                />
              </div>
              {formError && <p className="text-sm text-red-600">{formError}</p>}
              <Button type="submit" disabled={isCreating} className="w-full sm:w-auto h-11 sm:h-10">
                {isCreating ? "Creating..." : "Create Quiz"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quiz list */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Your Quizzes</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between border rounded-lg px-4 py-3 sm:px-3 sm:py-2">
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-5 w-48" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                    <Skeleton className="h-4 w-12" />
                  </div>
                ))}
              </div>
            )}
            {isError && (
              <p className="text-red-600 text-sm">Failed to load quizzes.</p>
            )}
            {!isLoading && !isError && quizzes.length === 0 && (
              <p className="text-sm text-slate-500">
                No quizzes yet. Create one above.
              </p>
            )}
            {!isLoading && quizzes.length > 0 && (
              <motion.ul className="space-y-3">
                {quizzes.map((quiz, index) => (
                  <motion.li
                    key={quiz.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.01, x: 4 }}
                    className="flex flex-col sm:flex-row sm:items-center justify-between border rounded-lg px-4 py-3 sm:px-3 sm:py-2 hover:bg-slate-50 transition-colors gap-3 sm:gap-0"
                  >
                    <div>
                      <p className="font-medium text-base sm:text-sm">{quiz.title}</p>
                      <p className="text-xs text-slate-500">
                        Created: {new Date(quiz.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <Link
                      to={`/teacher/quizzes/${quiz.id}`}
                      className="text-sm text-blue-600 hover:underline self-start sm:self-auto"
                    >
                      View Details →
                    </Link>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
