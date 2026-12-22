import { formatZeroIndexForDisplay } from "utils/numbers";
import styles from "./NodeList.module.css";
import { Node, NodeType } from "./nodeList/Node";

interface NodeListProps {
  list: NodeType[];
}
export const NodeList: React.FC<NodeListProps> = ({ list }) => (
  <div className={styles.nodeContainer}>
    {list.map((node, index) => (
      <Node
        key={formatZeroIndexForDisplay(index)}
        child={node.child}
        stepNumber={formatZeroIndexForDisplay(index)}
        title={node.title}
      />
    ))}
  </div>
);
