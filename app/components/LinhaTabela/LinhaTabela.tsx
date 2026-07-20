import { ReactNode, ComponentProps } from "react";
import { motion } from "framer-motion";

type MotionTrProps = ComponentProps<typeof motion.tr>;

interface LinhaTabelaProps extends MotionTrProps {
  children: ReactNode;
  className?: string;
}

function LinhaTabela({ children, className, ...motionProps }: LinhaTabelaProps) {

  return (
    <motion.tr {...motionProps} className={`odd:bg-white even:bg-gray-100 border-b border-gray-300 hover:bg-gray-200 h-12 ${className}`}>
      {children}
    </motion.tr>
  );
}

export default LinhaTabela;
