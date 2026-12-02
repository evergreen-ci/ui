import { Switch, SwitchProps } from "@via-ds/components/switch";
import styles from "./index.module.css";

interface Props {
  checked: boolean;
  description?: string;
  disabled?: boolean;
  id: string;
  label: string;
  onChange: NonNullable<SwitchProps["onChange"]>;
}

export const ToggleWithLabel: React.FC<Props> = ({
  checked,
  description,
  disabled,
  id,
  label,
  onChange,
}) => (
  <div className={styles.toggleContainer}>
    <Switch
      description={description}
      id={id}
      isDisabled={disabled}
      isSelected={checked}
      onChange={onChange}
      size="small"
    >
      {label}
    </Switch>
  </div>
);
