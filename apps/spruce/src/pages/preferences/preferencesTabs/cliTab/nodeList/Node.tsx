import { H4 } from "@via-ds/components/typography";
import styles from "./Node.module.css";

export type NodeType = {
  title: React.ReactNode;
  child?: React.JSX.Element;
};

interface NodeProps extends NodeType {
  stepNumber: number;
}
export const Node: React.FC<NodeProps> = ({ child, stepNumber, title }) => (
  <div className={styles.nodeContainer}>
    <div className={styles.nodeHeader}>
      <Step stepNumber={stepNumber} />
      <H4 className={styles.nodeTitle} elementType="h3">
        {title}
      </H4>
    </div>
    {child && <div className={styles.childContainer}>{child}</div>}
  </div>
);

interface StepProps {
  stepNumber: number;
}

const Step: React.FC<StepProps> = ({ stepNumber }) => (
  <div className={styles.circle}>
    <H4 className={styles.index} elementType="span">
      {stepNumber}
    </H4>
  </div>
);
