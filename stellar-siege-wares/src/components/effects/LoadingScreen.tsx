import { motion } from "framer-motion";

export default function LoadingScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-background"
    >
      <div className="flex flex-col items-center gap-6">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-5xl font-black tracking-widest text-gradient"
        >
          STELLAWARE
        </motion.div>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: 240 }}
          transition={{ duration: 0.7, ease: "easeInOut" }}
          className="h-[3px] rounded-full bg-gradient-to-r from-transparent via-primary to-transparent"
        />
        <div className="text-xs uppercase tracking-[0.4em] text-muted-foreground">Loading marketplace</div>
      </div>
    </motion.div>
  );
}
