import { Field, FieldProps } from "@rjsf/utils";
import {
  Description,
  H3,
  Text,
  TextStyle,
} from "@via-ds/components/typography";
import styles from "./CustomFields.module.css";

type TitleFieldProps = Pick<FieldProps, "id" | "title" | "uiSchema">;

export const TitleField: React.FC<TitleFieldProps> = ({
  id,
  title,
  uiSchema,
}) => {
  const isSectionTitle = uiSchema?.["ui:sectionTitle"] ?? false;
  return isSectionTitle ? (
    <H3 className={styles.h3} id={id}>
      {title}
    </H3>
  ) : (
    <Text
      className={styles.subtitle}
      elementType="h6"
      id={id}
      textStyle={TextStyle.subtitle}
    >
      {title}
    </Text>
  );
};

export const DescriptionField: Field = ({ description, id }) =>
  description ? (
    <Description className={styles.description} id={id}>
      {description}
    </Description>
  ) : null;
