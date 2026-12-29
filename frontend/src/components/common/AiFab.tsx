import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

/** Floating shortcut to the AI assistant, available on every page. */
export function AiFab() {
  return (
    <motion.div className="fixed bottom-5 left-5 z-40" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1, type: 'spring' }}>
      <Link to="/ai-chat" aria-label="Trò chuyện với trợ lý AI" className="btn-neon flex h-14 w-14 animate-glow items-center justify-center rounded-full">
        <Sparkles className="h-6 w-6" />
      </Link>
    </motion.div>
  );
}
