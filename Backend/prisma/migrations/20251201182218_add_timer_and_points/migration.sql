-- AlterTable
ALTER TABLE "Answer" ADD COLUMN     "isCorrect" BOOLEAN,
ADD COLUMN     "pointsEarned" INTEGER,
ADD COLUMN     "timeSpent" INTEGER;

-- AlterTable
ALTER TABLE "Question" ADD COLUMN     "points" INTEGER NOT NULL DEFAULT 100,
ADD COLUMN     "timeLimit" INTEGER DEFAULT 30;
