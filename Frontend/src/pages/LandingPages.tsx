import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import { motion } from "framer-motion";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-slate-100">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl w-full mx-auto text-center space-y-8"
        >
          {/* Hero Section */}
          <div className="space-y-4">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight"
            >
              Run live quizzes for your class in seconds.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-slate-600 text-base sm:text-lg md:text-xl max-w-2xl mx-auto"
            >
              QuizLive lets teachers host real-time quizzes and students join with a simple code.
              See responses and stats instantly.
            </motion.p>
          </div>

          {/* Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="grid gap-4 sm:gap-6 md:grid-cols-2 mt-8"
          >
            {/* Teacher Card */}
            <motion.div
              whileHover={{ scale: 1.02, y: -4 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="rounded-xl border bg-white p-6 sm:p-8 shadow-lg hover:shadow-xl transition-shadow flex flex-col gap-4"
            >
              <div className="space-y-2">
                <h2 className="font-bold text-xl sm:text-2xl text-slate-900">
                  I'm a Teacher
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  Create quizzes, start live sessions, and see performance analytics for your class.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 mt-auto">
                <Button className="flex-1 h-11 sm:h-10" asChild>
                  <Link to="/register">Create Account</Link>
                </Button>
                <Button variant="outline" className="flex-1 h-11 sm:h-10" asChild>
                  <Link to="/login">Login</Link>
                </Button>
              </div>
            </motion.div>

            {/* Student Card */}
            <motion.div
              whileHover={{ scale: 1.02, y: -4 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="rounded-xl border bg-white p-6 sm:p-8 shadow-lg hover:shadow-xl transition-shadow flex flex-col gap-4"
            >
              <div className="space-y-2">
                <h2 className="font-bold text-xl sm:text-2xl text-slate-900">
                  I'm a Student
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  Join a live quiz with a code given by your teacher and see your results instantly.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 mt-auto">
                <Button className="flex-1 h-11 sm:h-10" asChild>
                  <Link to="/register">Register</Link>
                </Button>
                <Button variant="outline" className="flex-1 h-11 sm:h-10" asChild>
                  <Link to="/login">Login</Link>
                </Button>
              </div>
            </motion.div>
          </motion.div>

          {/* Footer */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="text-xs sm:text-sm text-slate-500 pt-4"
          >
            Built with React, Redux Toolkit Query, Prisma, PostgreSQL, Redis, and WebSockets.
          </motion.p>
        </motion.div>
      </main>
    </div>
  );
}
