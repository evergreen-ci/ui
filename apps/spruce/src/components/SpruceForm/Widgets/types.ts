import { SerializedStyles } from "@emotion/react";
import { WidgetProps } from "@rjsf/utils";
import { SpruceFormProps } from "components/SpruceForm/types";

export interface SpruceWidgetProps extends WidgetProps {
  options: Partial<{
    "aria-controls": string[];
    ariaLabel: string;
    "data-testid": string;
    ariaLabelledBy: string;
    bold: boolean;
    customLabel: string;
    "data-testid-banner": string;
    description: string;
    descriptionNode: React.ReactElement;
    elementWrapperClassName: string;
    elementWrapperCSS: SerializedStyles;
    emptyValue: string | null;
    errors: string[];
    focusOnMount: boolean;
    hideError: boolean;
    inline: boolean;
    inputType: string;
    rows: number;
    showLabel?: boolean;
    sizeVariant: string;
    tooltipDescription: string;
    warnings: string[] | React.ReactElement[];
  }>;
}

export type EnumSpruceWidgetProps = {
  options: {
    enumDisabled: string[];
    enumOptions: Array<{
      schema?: SpruceFormProps["schema"];
      label: string;
      value: string;
    }>;
  };
} & SpruceWidgetProps;
