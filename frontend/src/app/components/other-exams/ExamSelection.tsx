import { motion } from "framer-motion";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { ArrowRight, BookOpen, Clock, BarChart2 } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Exam {
  id: string;
  title: string;
  sections: string[];
  duration?: string;   // e.g. "3h 45m"
  difficulty?: "Beginner" | "Intermediate" | "Advanced";
  icon?: React.ReactNode;
}

interface ExamSelectionProps {
  exams: Exam[];
  onSelect: (exam: Exam) => void;
  selected?: string | null;  // id of the currently selected exam (optional)
}

// ─── Icon map by difficulty ───────────────────────────────────────────────────

const difficultyColors: Record<string, string> = {
  Beginner:     "bg-[#2ECC71]/10 text-[#2ECC71] border-[#2ECC71]/20",
  Intermediate: "bg-[#FF8A00]/10 text-[#FF8A00] border-[#FF8A00]/20",
  Advanced:     "bg-[#E74C3C]/10 text-[#E74C3C] border-[#E74C3C]/20",
};

// ─── Animation variants ───────────────────────────────────────────────────────

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" } },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function ExamSelection({ exams, onSelect, selected }: ExamSelectionProps) {
  return (
    <motion.div
      className="grid md:grid-cols-3 gap-5"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {exams.map((exam) => {
        const isSelected = selected === exam.id;

        return (
          <motion.div key={exam.id} variants={cardVariants} whileHover={{ y: -3 }}>
            <Card
              onClick={() => onSelect(exam)}
              className={[
                "relative cursor-pointer overflow-hidden border transition-all duration-200 group",
                isSelected
                  ? "border-[#FFD54A] shadow-[0_0_0_3px_rgba(255,213,74,0.25)] bg-[#FFFDF4]"
                  : "border-[rgba(31,35,40,0.1)] hover:border-[#FFD54A]/60 hover:shadow-md bg-white",
              ].join(" ")}
            >
              {/* Top accent bar — animates in on hover / always visible when selected */}
              <span
                className={[
                  "absolute inset-x-0 top-0 h-[3px] bg-[#FFD54A] transition-transform duration-300 origin-left",
                  isSelected ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                ].join(" ")}
              />

              <CardContent className="p-6 flex flex-col gap-4">

                {/* Header row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#FFF9F1] border border-[rgba(31,35,40,0.08)] shrink-0">
                    {exam.icon ?? <BookOpen className="w-4 h-4 text-[#FFD54A]" strokeWidth={2} />}
                  </div>

                  {exam.difficulty && (
                    <Badge
                      variant="outline"
                      className={`text-[11px] font-medium px-2 py-0.5 border ${difficultyColors[exam.difficulty]}`}
                    >
                      {exam.difficulty}
                    </Badge>
                  )}
                </div>

                {/* Title */}
                <div>
                  <h2 className="text-base font-semibold text-[#1F2328] leading-snug">
                    {exam.title}
                  </h2>

                  {/* Section chips */}
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {exam.sections.map((section) => (
                      <span
                        key={section}
                        className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F6F7F8] text-[#1F2328]/60 border border-[rgba(31,35,40,0.06)]"
                      >
                        {section}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer row */}
                <div className="flex items-center justify-between pt-1 mt-auto border-t border-[rgba(31,35,40,0.06)]">
                  <div className="flex items-center gap-3 text-[12px] text-[#1F2328]/50">
                    {exam.duration && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {exam.duration}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <BarChart2 className="w-3 h-3" />
                      {exam.sections.length} sections
                    </span>
                  </div>

                  <motion.span
                    className="flex items-center gap-1 text-[12px] font-medium text-[#FFD54A]"
                    animate={{ x: isSelected ? 2 : 0 }}
                  >
                    {isSelected ? "Selected" : "Select"}
                    <ArrowRight
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isSelected ? "translate-x-0.5" : "group-hover:translate-x-0.5"
                      }`}
                    />
                  </motion.span>
                </div>

              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}