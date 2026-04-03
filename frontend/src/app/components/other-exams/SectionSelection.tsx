import { motion } from "framer-motion";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Exam {
  id: string;
  title: string;
  sections: string[];
  duration?: string;
  difficulty?: "Beginner" | "Intermediate" | "Advanced";
}

interface SectionSelectionProps {
  selectedExam: Exam;
  onBack: () => void;
  onSelectSection: (section: string) => void;
  selectedSection?: string | null;
}

// ─── Section meta (extend as needed) ─────────────────────────────────────────

const sectionMeta: Record<string, { description: string; icon: string }> = {
  Reading:    { description: "Comprehension & analysis passages",   icon: "📖" },
  Writing:    { description: "Essay structure & argument tasks",     icon: "✍️" },
  Listening:  { description: "Lectures, dialogues & note-taking",   icon: "🎧" },
  Speaking:   { description: "Integrated & independent responses",  icon: "🎤" },
  Verbal:     { description: "Vocabulary, analogies & reasoning",   icon: "💬" },
  Quant:      { description: "Algebra, data & problem solving",     icon: "📐" },
  Math:       { description: "Arithmetic, algebra & geometry",      icon: "🔢" },
  Grammar:    { description: "Sentence correction & usage",         icon: "✏️" },
};

function getSectionMeta(section: string) {
  // Exact match first, then partial
  if (sectionMeta[section]) return sectionMeta[section];
  const key = Object.keys(sectionMeta).find((k) =>
    section.toLowerCase().includes(k.toLowerCase())
  );
  return key
    ? sectionMeta[key]
    : { description: "Practice questions & timed sets", icon: "📝" };
}

// ─── Animation variants ───────────────────────────────────────────────────────

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const cardVariants = {
  hidden:  { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: "easeOut" } },
};

const headerVariants = {
  hidden:  { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function SectionSelection({
  selectedExam,
  onBack,
  onSelectSection,
  selectedSection,
}: SectionSelectionProps) {
  return (
    <div className="space-y-6">

      {/* Header ──────────────────────────────────────────────────────────── */}
      <motion.div
        className="space-y-3"
        variants={headerVariants}
        initial="hidden"
        animate="visible"
      >
        <Button
          variant="ghost"
          onClick={onBack}
          className="group -ml-2 gap-1.5 text-[#1F2328]/60 hover:text-[#1F2328] hover:bg-[#F6F7F8] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
          Back
        </Button>

        <div className="flex items-center gap-2 text-sm text-[#1F2328]/40 font-medium">
          <span>Test Prep</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#1F2328]/70">{selectedExam.title}</span>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-[#1F2328] leading-tight">
            Choose a section
          </h2>
          <p className="text-sm text-[#1F2328]/50 mt-1">
            {selectedExam.sections.length} sections available — pick one to start practising
          </p>
        </div>
      </motion.div>

      {/* Section cards ───────────────────────────────────────────────────── */}
      <motion.div
        className="grid md:grid-cols-3 gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {selectedExam.sections.map((section) => {
          const meta       = getSectionMeta(section);
          const isSelected = selectedSection === section;

          return (
            <motion.div key={section} variants={cardVariants} whileHover={{ y: -3 }}>
              <Card
                onClick={() => onSelectSection(section)}
                className={[
                  "relative cursor-pointer overflow-hidden border transition-all duration-200 group h-full",
                  isSelected
                    ? "border-[#FFD54A] shadow-[0_0_0_3px_rgba(255,213,74,0.25)] bg-[#FFFDF4]"
                    : "border-[rgba(31,35,40,0.1)] hover:border-[#FFD54A]/60 hover:shadow-md bg-white",
                ].join(" ")}
              >
                {/* Top accent bar */}
                <span
                  className={[
                    "absolute inset-x-0 top-0 h-[3px] bg-[#FFD54A] transition-transform duration-300 origin-left",
                    isSelected ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                  ].join(" ")}
                />

                <CardContent className="p-6 flex flex-col gap-3 h-full">

                  {/* Icon */}
                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#FFF9F1] border border-[rgba(31,35,40,0.08)] text-xl select-none">
                    {meta.icon}
                  </div>

                  {/* Text */}
                  <div className="flex-1">
                    <h3 className="text-base font-semibold text-[#1F2328] leading-snug">
                      {section}
                    </h3>
                    <p className="text-xs text-[#1F2328]/50 mt-1 leading-relaxed">
                      {meta.description}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-end pt-2 border-t border-[rgba(31,35,40,0.06)]">
                    <motion.span
                      className="flex items-center gap-1 text-[12px] font-medium text-[#FFD54A]"
                      animate={{ x: isSelected ? 2 : 0 }}
                    >
                      {isSelected ? "Selected" : "Start"}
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

    </div>
  );
}